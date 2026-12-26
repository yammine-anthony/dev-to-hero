// Outils communs aux tests d'intégration : base de test remise à zéro,
// comptes de test, sessions connectées et capture des journaux.

import { mock } from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migrator.js';
import { loginRateLimit } from '../../src/middlewares/security.middleware.js';
import { createUser } from '../../src/services/auth.service.js';

export { pool };
export const app = createApp();
export const PASSWORD = 'motdepasse-solide-42';

// Garde-fou : les tests suppriment tout le schéma. On refuse de tourner
// sur une base dont le nom ne se termine pas par _test (dev ou production).
export function assertTestDatabase() {
  const name = new URL(process.env.DATABASE_URL).pathname.slice(1);
  if (!name.endsWith('_test')) {
    throw new Error(`Refus de vider la base « ${name} » : son nom doit finir par _test`);
  }
}

// Repart d'une base vide, puis applique toutes les migrations.
export async function resetDatabase() {
  assertTestDatabase();
  const client = await pool.connect();
  try {
    await client.query('drop schema public cascade');
    await client.query('create schema public');
    await runMigrations(client);
  } finally {
    client.release();
  }
}

export async function seedUsers() {
  const [admin, auteur, autreAuteur] = await Promise.all([
    createUser({ email: 'admin@test.fr', pseudo: 'admin', password: PASSWORD, role: 'ADMIN' }),
    createUser({ email: 'auteur@test.fr', pseudo: 'auteur', password: PASSWORD, role: 'AUTEUR' }),
    createUser({ email: 'autre@test.fr', pseudo: 'autre', password: PASSWORD, role: 'AUTEUR' }),
  ]);
  return { admin, auteur, autreAuteur };
}

// Renvoie un client HTTP qui garde le cookie de session entre les requêtes.
export async function loginAs(email, password = PASSWORD) {
  const agent = request.agent(app);
  const res = await agent.post('/auth/login').send({ email, password });
  if (res.status !== 200) throw new Error(`Connexion de ${email} impossible : ${res.status}`);
  return agent;
}

export const anonymous = () => request(app);

// Le limiteur garde ses compteurs en mémoire : on le remet à zéro entre deux
// tests pour qu'un test ne subisse pas les échecs de connexion d'un autre.
export function resetRateLimit() {
  for (const ip of ['::ffff:127.0.0.1', '127.0.0.1', '::1']) loginRateLimit.resetKey(ip);
}

// Remplace console.log et console.error pendant un test : les journaux JSON
// ne polluent plus la sortie et le test peut vérifier ce qui a été écrit.
export function captureLogs() {
  const lines = [];
  const keep = (line) => {
    try {
      lines.push(JSON.parse(line));
    } catch {
      lines.push({ raw: line });
    }
  };
  mock.method(console, 'log', keep);
  mock.method(console, 'error', keep);
  return {
    events: (name) => lines.filter((l) => l.event === name),
    all: lines,
    restore: () => mock.restoreAll(),
  };
}
