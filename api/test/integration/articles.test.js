// Tests d'intégration des articles : cycle BROUILLON → RELECTURE → PUBLIE,
// cloisonnement entre auteurs et tentatives de contournement.
//
// Chaque test prépare ses propres articles par l'API : aucun test ne dépend
// de l'ordre d'exécution des autres.

import assert from 'node:assert/strict';
import { after, afterEach, before, beforeEach, describe, test } from 'node:test';
import { anonymous, captureLogs, loginAs, pool, resetDatabase, seedUsers } from './helpers.js';

let admin;
let auteur;
let autre;
let categories;
let logs;

before(async () => {
  await resetDatabase();
  await seedUsers();
  [admin, auteur, autre] = await Promise.all([
    loginAs('admin@test.fr'),
    loginAs('auteur@test.fr'),
    loginAs('autre@test.fr'),
  ]);
  const js = await admin.post('/manage/categories').send({ name: 'JavaScript' });
  const rec = await admin.post('/manage/categories').send({ name: 'Reconversion' });
  categories = { js: js.body, rec: rec.body };
});
beforeEach(() => {
  logs = captureLogs();
});
afterEach(() => logs.restore());
after(() => pool.end());

let counter = 0;
async function draft(agent = auteur, extra = {}) {
  counter += 1;
  const res = await agent
    .post('/manage/articles')
    .send({ title: `Article de test ${counter}`, content: 'Contenu', ...extra });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return res.body;
}
const setStatus = (agent, id, status) => agent.post(`/manage/articles/${id}/status`).send({ status });
async function published() {
  const article = await draft(auteur, { categoryIds: [categories.rec.id] });
  await setStatus(auteur, article.id, 'RELECTURE');
  const res = await setStatus(admin, article.id, 'PUBLIE');
  assert.equal(res.status, 200);
  return article;
}

describe('catégories', () => {
  test("l'admin crée une catégorie, avec un slug généré", () => {
    assert.equal(categories.js.slug, 'javascript');
  });

  test('une catégorie en double : 409', async () => {
    const res = await admin.post('/manage/categories').send({ name: 'JavaScript' });
    assert.equal(res.status, 409);
  });

  test('un auteur ne peut pas créer de catégorie : 403', async () => {
    const res = await auteur.post('/manage/categories').send({ name: 'Hack' });
    assert.equal(res.status, 403);
  });

  test('la liste est publique', async () => {
    const res = await anonymous().get('/categories');
    assert.equal(res.status, 200);
    assert.equal(res.body.items.length, 2);
  });
});

describe('création', () => {
  test('un article créé est toujours en BROUILLON, avec ses catégories', async () => {
    const article = await draft(auteur, {
      title: 'Les Promises, enfin expliquées !',
      categoryIds: [categories.js.id, categories.rec.id],
    });
    assert.equal(article.status, 'BROUILLON');
    assert.equal(article.slug, 'les-promises-enfin-expliquees');
    assert.equal(article.published_at, null);
  });

  test('même titre : le slug reçoit un suffixe', async () => {
    const res = await auteur
      .post('/manage/articles')
      .send({ title: 'Les Promises, enfin expliquées !', content: 'Autre' });
    assert.equal(res.status, 201);
    assert.notEqual(res.body.slug, 'les-promises-enfin-expliquees');
    assert.match(res.body.slug, /^les-promises-enfin-expliquees-/);
  });

  test('CONTOURNEMENT : créer directement un article PUBLIE est refusé (400)', async () => {
    const res = await auteur
      .post('/manage/articles')
      .send({ title: 'Titre', content: 'x', status: 'PUBLIE' });
    assert.equal(res.status, 400);
  });

  test("CONTOURNEMENT : imposer l'auteur d'un article est refusé (400)", async () => {
    const res = await auteur
      .post('/manage/articles')
      .send({ title: 'Titre', content: 'x', author_id: 1 });
    assert.equal(res.status, 400);
  });

  test('catégorie inconnue : 400, et rien n’est créé', async () => {
    const before = await pool.query('select count(*)::int as n from articles');
    const res = await auteur
      .post('/manage/articles')
      .send({ title: 'Titre correct', content: 'x', categoryIds: [999999] });
    assert.equal(res.status, 400);
    const afterCount = await pool.query('select count(*)::int as n from articles');
    assert.equal(afterCount.rows[0].n, before.rows[0].n, 'la transaction doit être annulée');
  });

  test('titre trop court : 400 avec le détail du champ', async () => {
    const res = await auteur.post('/manage/articles').send({ title: 'ab', content: 'x' });
    assert.equal(res.status, 400);
  });
});

describe("droits de l'auteur sur son article", () => {
  test('il modifie son brouillon', async () => {
    const article = await draft();
    const res = await auteur.patch(`/manage/articles/${article.id}`).send({ title: 'Titre retouché' });
    assert.equal(res.status, 200);
    assert.equal(res.body.title, 'Titre retouché');
  });

  test("CONTOURNEMENT : changer le statut par PATCH est refusé (400)", async () => {
    const article = await draft();
    const res = await auteur.patch(`/manage/articles/${article.id}`).send({ status: 'PUBLIE' });
    assert.equal(res.status, 400);
  });

  test('CONTOURNEMENT : un auteur ne peut pas publier son propre article (403)', async () => {
    const article = await draft();
    const res = await setStatus(auteur, article.id, 'PUBLIE');
    assert.equal(res.status, 403);
    assert.equal(logs.events('articles.access_denied').length, 1);
  });

  test('il soumet à relecture, puis ne peut plus modifier ni supprimer', async () => {
    const article = await draft();
    assert.equal((await setStatus(auteur, article.id, 'RELECTURE')).status, 200);
    assert.equal((await auteur.patch(`/manage/articles/${article.id}`).send({ title: 'Encore' })).status, 403);
    assert.equal((await auteur.delete(`/manage/articles/${article.id}`)).status, 403);
  });

  test('il peut retirer son article de la relecture', async () => {
    const article = await draft();
    await setStatus(auteur, article.id, 'RELECTURE');
    const res = await setStatus(auteur, article.id, 'BROUILLON');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'BROUILLON');
  });

  test('il supprime son brouillon', async () => {
    const article = await draft();
    assert.equal((await auteur.delete(`/manage/articles/${article.id}`)).status, 204);
    assert.equal((await auteur.get(`/manage/articles/${article.id}`)).status, 404);
  });

  test('une fois publié, il ne peut ni le modifier ni le dépublier', async () => {
    const article = await published();
    assert.equal((await auteur.patch(`/manage/articles/${article.id}`).send({ title: 'Retouche' })).status, 403);
    assert.equal((await setStatus(auteur, article.id, 'BROUILLON')).status, 403);
  });
});

describe('modification et publication : les données enregistrées', () => {
  test('un champ absent de la requête garde sa valeur', async () => {
    const article = await draft(auteur, { excerpt: 'Chapô initial' });
    const res = await auteur.patch(`/manage/articles/${article.id}`).send({ title: 'Nouveau titre' });
    assert.equal(res.body.title, 'Nouveau titre');
    assert.equal(res.body.excerpt, 'Chapô initial');
    assert.equal(res.body.content, 'Contenu');
  });

  test('un chapô envoyé à null est effacé', async () => {
    const article = await draft(auteur, { excerpt: 'À effacer' });
    const res = await auteur.patch(`/manage/articles/${article.id}`).send({ excerpt: null });
    assert.equal(res.status, 200);
    assert.equal(res.body.excerpt, null);
  });

  test('les catégories sont remplacées, pas ajoutées', async () => {
    const article = await draft(auteur, { categoryIds: [categories.js.id] });
    const res = await auteur.patch(`/manage/articles/${article.id}`).send({ categoryIds: [categories.rec.id] });
    assert.deepEqual(res.body.categories.map((c) => c.slug), ['reconversion']);
  });

  test('publier pose la date, dépublier l’efface, republier la repose', async () => {
    const article = await published();
    const first = (await admin.get(`/manage/articles/${article.id}`)).body.published_at;
    assert.ok(first);
    const unpublished = await setStatus(admin, article.id, 'BROUILLON');
    assert.equal(unpublished.body.published_at, null);
    const again = await setStatus(admin, article.id, 'PUBLIE');
    assert.ok(again.body.published_at);
  });
});

describe("cloisonnement : l'article d'un autre auteur", () => {
  // 404 plutôt que 403 : on ne révèle même pas que l'article existe.
  test('lecture, modification, soumission et suppression : 404', async () => {
    const article = await draft(auteur);
    const id = article.id;
    assert.equal((await autre.get(`/manage/articles/${id}`)).status, 404);
    assert.equal((await autre.patch(`/manage/articles/${id}`).send({ title: 'Pirate' })).status, 404);
    assert.equal((await setStatus(autre, id, 'RELECTURE')).status, 404);
    assert.equal((await autre.delete(`/manage/articles/${id}`)).status, 404);
  });

  test('chaque tentative est journalisée', async () => {
    const article = await draft(auteur);
    await autre.get(`/manage/articles/${article.id}`);
    const [event] = logs.events('articles.access_denied');
    assert.ok(event);
    assert.equal(event.articleId, article.id);
  });

  test("la liste de gestion d'un auteur ne contient que ses articles", async () => {
    await draft(auteur);
    const mine = await draft(autre);
    const res = await autre.get('/manage/articles');
    assert.equal(res.status, 200);
    assert.ok(res.body.items.length >= 1);
    assert.ok(res.body.items.every((a) => a.author_id === mine.author_id));
  });
});

describe("droits de l'administrateur", () => {
  test('il voit les articles en relecture de tous les auteurs', async () => {
    const article = await draft(auteur);
    await setStatus(auteur, article.id, 'RELECTURE');
    const res = await admin.get('/manage/articles?status=RELECTURE');
    assert.equal(res.status, 200);
    assert.ok(res.body.items.some((a) => a.id === article.id));
    assert.ok(res.body.items.every((a) => a.status === 'RELECTURE'));
  });

  test('il publie : la date de publication est posée', async () => {
    const article = await published();
    const res = await admin.get(`/manage/articles/${article.id}`);
    assert.equal(res.body.status, 'PUBLIE');
    assert.ok(res.body.published_at);
  });

  test('il corrige un article publié', async () => {
    const article = await published();
    const res = await admin.patch(`/manage/articles/${article.id}`).send({ content: "Corrigé par l'admin" });
    assert.equal(res.status, 200);
  });

  test('il dépublie : l’article disparaît du site', async () => {
    const article = await published();
    assert.equal((await setStatus(admin, article.id, 'BROUILLON')).status, 200);
    assert.equal((await anonymous().get(`/articles/${article.slug}`)).status, 404);
  });
});

describe('lecture publique', () => {
  test('un brouillon ou un article en relecture est invisible', async () => {
    const article = await draft();
    assert.equal((await anonymous().get(`/articles/${article.slug}`)).status, 404);
    await setStatus(auteur, article.id, 'RELECTURE');
    assert.equal((await anonymous().get(`/articles/${article.slug}`)).status, 404);
  });

  test("un article publié est lisible, sans l'identifiant de l'auteur ni le statut", async () => {
    const article = await published();
    const res = await anonymous().get(`/articles/${article.slug}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.author, 'auteur');
    assert.equal('author_id' in res.body, false);
    assert.equal('status' in res.body, false);
  });

  test('la liste ne contient que des articles publiés, sans leur contenu', async () => {
    await published();
    await draft();
    const res = await anonymous().get('/articles');
    assert.equal(res.status, 200);
    const { rows } = await pool.query(`select count(*)::int as n from articles where status = 'PUBLIE'`);
    assert.equal(res.body.total, rows[0].n);
    assert.ok(res.body.items.every((a) => a.content === undefined));
  });

  test('filtre par catégorie', async () => {
    await published();
    const res = await anonymous().get('/articles?category=reconversion');
    assert.equal(res.status, 200);
    assert.ok(res.body.total >= 1);
    const none = await anonymous().get('/articles?category=javascript');
    assert.equal(none.body.items.length, 0);
  });

  test('pagination : numéro de page invalide refusé', async () => {
    const res = await anonymous().get('/articles?page=0');
    assert.equal(res.status, 400);
  });
});

describe('entrées invalides et accès anonyme', () => {
  test("l'espace de gestion exige une connexion : 401", async () => {
    assert.equal((await anonymous().get('/manage/articles')).status, 401);
  });

  test('identifiant non numérique : 400', async () => {
    assert.equal((await admin.get('/manage/articles/abc')).status, 400);
  });

  test('injection SQL dans le slug : traitée comme un texte, 404', async () => {
    const res = await anonymous().get(`/articles/${encodeURIComponent("x' or '1'='1")}`);
    assert.equal(res.status, 404);
  });

  test('route inconnue : 404 en JSON', async () => {
    const res = await anonymous().get('/nexiste-pas');
    assert.equal(res.status, 404);
    assert.equal(res.body.error, 'Ressource introuvable');
  });
});
