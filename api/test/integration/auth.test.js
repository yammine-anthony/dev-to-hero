// Tests d'intégration de l'authentification : vraie application Express,
// vraie base PostgreSQL, requêtes HTTP envoyées par Supertest.

import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { after, afterEach, before, beforeEach, describe, test } from 'node:test';
import { AUTH_COOKIE } from '../../src/middlewares/auth.middleware.js';
import { createUser } from '../../src/services/auth.service.js';
import {
  anonymous,
  captureLogs,
  loginAs,
  PASSWORD,
  pool,
  resetDatabase,
  resetRateLimit,
  seedUsers,
} from './helpers.js';

let users;
let logs;

before(async () => {
  await resetDatabase();
  users = await seedUsers();
});
beforeEach(() => {
  resetRateLimit();
  logs = captureLogs();
});
afterEach(() => logs.restore());
after(() => pool.end());

const forgedCookie = (token) => `${AUTH_COOKIE}=${token}`;

describe('POST /auth/login', () => {
  test('identifiants valides : 200, cookie de session protégé, pas de hash renvoyé', async () => {
    const res = await anonymous()
      .post('/auth/login')
      .send({ email: 'auteur@test.fr', password: PASSWORD });

    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, 'auteur@test.fr');
    assert.equal('password_hash' in res.body.user, false);

    const cookie = res.headers['set-cookie'][0];
    assert.match(cookie, new RegExp(`^${AUTH_COOKIE}=`));
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Strict/);
  });

  test("l'e-mail est reconnu quelle que soit la casse", async () => {
    const res = await anonymous()
      .post('/auth/login')
      .send({ email: 'AUTEUR@Test.fr', password: PASSWORD });
    assert.equal(res.status, 200);
  });

  test('e-mail inconnu et mauvais mot de passe : même réponse 401', async () => {
    const unknown = await anonymous()
      .post('/auth/login')
      .send({ email: 'personne@test.fr', password: PASSWORD });
    const wrong = await anonymous()
      .post('/auth/login')
      .send({ email: 'auteur@test.fr', password: 'mauvais-mot-de-passe' });

    assert.equal(unknown.status, 401);
    assert.equal(wrong.status, 401);
    // Aucune différence ne doit permettre de savoir si le compte existe.
    assert.deepEqual(unknown.body, wrong.body);
  });

  test("l'échec est journalisé sans l'e-mail complet ni le mot de passe", async () => {
    await anonymous()
      .post('/auth/login')
      .send({ email: 'auteur@test.fr', password: 'mauvais-mot-de-passe' });

    const [event] = logs.events('auth.login.failure');
    assert.ok(event, 'un événement auth.login.failure doit être écrit');
    assert.equal(event.emailDomain, 'test.fr');
    const written = JSON.stringify(logs.all);
    assert.equal(written.includes('auteur@test.fr'), false);
    assert.equal(written.includes('mauvais-mot-de-passe'), false);
  });

  test('e-mail mal formé : 400', async () => {
    const res = await anonymous().post('/auth/login').send({ email: 'pas-un-email', password: 'x' });
    assert.equal(res.status, 400);
  });

  test('champ inattendu : 400 (schéma strict)', async () => {
    const res = await anonymous()
      .post('/auth/login')
      .send({ email: 'auteur@test.fr', password: PASSWORD, role: 'ADMIN' });
    assert.equal(res.status, 400);
  });

  test('JSON invalide : 400', async () => {
    const res = await anonymous()
      .post('/auth/login')
      .set('content-type', 'application/json')
      .send('{"email": ');
    assert.equal(res.status, 400);
  });

  test("corps de formulaire HTML : 415 (protection CSRF)", async () => {
    const res = await anonymous()
      .post('/auth/login')
      .type('form')
      .send({ email: 'auteur@test.fr', password: PASSWORD });
    assert.equal(res.status, 415);
  });

  test('après 5 échecs, la 6e tentative est bloquée (429), même avec le bon mot de passe', async () => {
    for (let i = 0; i < 5; i += 1) {
      const res = await anonymous()
        .post('/auth/login')
        .send({ email: 'auteur@test.fr', password: `essai-${i}` });
      assert.equal(res.status, 401);
    }
    const blocked = await anonymous()
      .post('/auth/login')
      .send({ email: 'auteur@test.fr', password: PASSWORD });
    assert.equal(blocked.status, 429);
    assert.equal(logs.events('auth.login.rate_limited').length, 1);
  });
});

describe('GET /auth/me et session', () => {
  test('sans cookie : 401', async () => {
    const res = await anonymous().get('/auth/me');
    assert.equal(res.status, 401);
  });

  test('connecté : renvoie le compte courant', async () => {
    const agent = await loginAs('admin@test.fr');
    const res = await agent.get('/auth/me');
    assert.equal(res.status, 200);
    assert.equal(res.body.user.role, 'ADMIN');
  });

  test('jeton signé avec un autre secret (rôle ADMIN forgé) : 401', async () => {
    const token = jwt.sign({ role: 'ADMIN' }, 'un-autre-secret-de-plus-de-32-caracteres', {
      subject: String(users.auteur.id),
    });
    const res = await anonymous().get('/auth/me').set('cookie', forgedCookie(token));
    assert.equal(res.status, 401);
  });

  test('jeton non signé (alg « none ») : 401', async () => {
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: String(users.admin.id), role: 'ADMIN' })).toString('base64url');
    const res = await anonymous().get('/auth/me').set('cookie', forgedCookie(`${header}.${payload}.`));
    assert.equal(res.status, 401);
  });

  test('jeton expiré : 401', async () => {
    const token = jwt.sign(
      { role: 'AUTEUR', exp: Math.floor(Date.now() / 1000) - 60 },
      process.env.JWT_SECRET,
      { subject: String(users.auteur.id) },
    );
    const res = await anonymous().get('/auth/me').set('cookie', forgedCookie(token));
    assert.equal(res.status, 401);
  });

  test('le rôle est relu en base : changer le rôle prend effet sans reconnexion', async () => {
    const victime = await createUser({
      email: 'promu@test.fr', pseudo: 'promu', password: PASSWORD, role: 'ADMIN',
    });
    const agent = await loginAs('promu@test.fr');
    await pool.query(`update users set role = 'AUTEUR' where id = $1`, [victime.id]);

    const res = await agent.post('/manage/categories').send({ name: 'Interdite' });
    assert.equal(res.status, 403);
  });

  test('un compte supprimé perd immédiatement sa session', async () => {
    const temp = await createUser({
      email: 'temporaire@test.fr', pseudo: 'temporaire', password: PASSWORD, role: 'AUTEUR',
    });
    const agent = await loginAs('temporaire@test.fr');
    await pool.query('delete from users where id = $1', [temp.id]);

    const res = await agent.get('/auth/me');
    assert.equal(res.status, 401);
  });

  test('déconnexion : 204, puis la session ne fonctionne plus', async () => {
    const agent = await loginAs('auteur@test.fr');
    const out = await agent.post('/auth/logout');
    assert.equal(out.status, 204);
    const res = await agent.get('/auth/me');
    assert.equal(res.status, 401);
  });
});

describe('création de compte et stockage du mot de passe', () => {
  test('un mot de passe de moins de 12 caractères est refusé', async () => {
    await assert.rejects(
      createUser({ email: 'court@test.fr', pseudo: 'court', password: 'trop-court', role: 'AUTEUR' }),
      { status: 400 },
    );
  });

  test('le mot de passe est stocké haché avec bcrypt, coût 12', async () => {
    const { rows } = await pool.query('select password_hash from users where id = $1', [users.auteur.id]);
    assert.match(rows[0].password_hash, /^\$2[aby]\$12\$/);
    assert.notEqual(rows[0].password_hash, PASSWORD);
  });
});

describe('en-têtes de sécurité', () => {
  test('helmet pose les en-têtes HTTP de sécurité', async () => {
    const res = await anonymous().get('/health');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.ok(res.headers['content-security-policy']);
    assert.ok(res.headers['strict-transport-security']);
    assert.equal(res.headers['x-powered-by'], undefined);
  });

  test("CORS : le site est autorisé, un autre site non", async () => {
    const site = await anonymous().options('/auth/me').set('origin', process.env.CORS_ORIGIN);
    assert.equal(site.headers['access-control-allow-origin'], process.env.CORS_ORIGIN);
    assert.equal(site.headers['access-control-allow-credentials'], 'true');

    // L'API annonce toujours la seule origine autorisée ; le navigateur compare
    // avec l'origine du site appelant et bloque la réponse si elles diffèrent.
    const evil = await anonymous().options('/auth/me').set('origin', 'https://site-malveillant.example');
    assert.notEqual(evil.headers['access-control-allow-origin'], 'https://site-malveillant.example');
    assert.notEqual(evil.headers['access-control-allow-origin'], '*');
  });
});
