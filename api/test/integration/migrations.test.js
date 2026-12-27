// Le schéma SQL est la dernière ligne de défense : ces tests vérifient que la
// base refuse elle-même les données incohérentes, même si l'API avait un bug.

import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { runMigrations } from '../../src/db/migrator.js';
import { pool, resetDatabase } from './helpers.js';

const insertUser = (email, pseudo = email.split('@')[0]) =>
  pool.query(
    `insert into users (email, pseudo, password_hash, role) values ($1, $2, 'x', 'AUTEUR') returning id`,
    [email, pseudo],
  );

before(resetDatabase);
after(() => pool.end());

describe('script de migration', () => {
  test('relancer les migrations ne refait rien', async () => {
    const client = await pool.connect();
    try {
      assert.deepEqual(await runMigrations(client), []);
    } finally {
      client.release();
    }
  });

  test('une migration en échec est annulée en entier et non tracée', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dth-migrations-'));
    await writeFile(
      path.join(dir, '900_cassee.sql'),
      'create table table_a_moitie (id int); select * from table_qui_n_existe_pas;',
    );
    const client = await pool.connect();
    try {
      await assert.rejects(runMigrations(client, dir), /Échec de 900_cassee\.sql/);
      const table = await client.query(`select to_regclass('table_a_moitie') as t`);
      assert.equal(table.rows[0].t, null, 'la première instruction doit avoir été annulée');
      const traced = await client.query(`select 1 from schema_migrations where name = '900_cassee.sql'`);
      assert.equal(traced.rowCount, 0);
    } finally {
      client.release();
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe('contraintes du schéma', () => {
  test("un e-mail déjà utilisé est refusé, même avec d'autres majuscules", async () => {
    await insertUser('Unique@test.fr', 'unique1');
    await assert.rejects(insertUser('unique@TEST.fr', 'unique2'), { code: '23505' });
  });

  test('un e-mail mal formé est refusé', async () => {
    await assert.rejects(insertUser('pas-un-email', 'pseudo-x'), { code: '23514' });
  });

  test('un article PUBLIE doit avoir une date de publication, et inversement', async () => {
    const { rows } = await insertUser('coherence@test.fr');
    const insert = (status, publishedAt) =>
      pool.query(
        `insert into articles (author_id, title, slug, content, status, published_at)
         values ($1, 'Titre', $2, 'x', $3, $4)`,
        [rows[0].id, `slug-${status.toLowerCase()}-${publishedAt ? 'date' : 'sans'}`, status, publishedAt],
      );
    await assert.rejects(insert('PUBLIE', null), { code: '23514' });
    await assert.rejects(insert('BROUILLON', new Date()), { code: '23514' });
    await insert('PUBLIE', new Date());
  });

  test('un slug mal formé est refusé', async () => {
    const { rows } = await insertUser('slug@test.fr');
    await assert.rejects(
      pool.query(
        `insert into articles (author_id, title, slug, content) values ($1, 'Titre', 'Pas Un Slug', 'x')`,
        [rows[0].id],
      ),
      { code: '23514' },
    );
  });

  test("on ne peut pas supprimer un auteur qui a des articles", async () => {
    const { rows } = await insertUser('restrict@test.fr');
    await pool.query(
      `insert into articles (author_id, title, slug, content) values ($1, 'Titre', 'restrict', 'x')`,
      [rows[0].id],
    );
    // 23001 = restrict_violation : depuis PostgreSQL 18, une clé étrangère
    // "on delete restrict" renvoie ce code (avant : 23503, foreign_key_violation).
    await assert.rejects(pool.query('delete from users where id = $1', [rows[0].id]), { code: '23001' });
  });

  test('un statut hors de la liste est refusé', async () => {
    const { rows } = await insertUser('statut@test.fr');
    await assert.rejects(
      pool.query(
        `insert into articles (author_id, title, slug, content, status) values ($1, 'Titre', 'statut', 'x', 'ARCHIVE')`,
        [rows[0].id],
      ),
      { code: '22P02' },
    );
  });
});
