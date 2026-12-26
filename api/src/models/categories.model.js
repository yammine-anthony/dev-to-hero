// Accès aux données des catégories.

import { pool } from '../db/pool.js';

export async function listAll() {
  const { rows } = await pool.query('select id, name, slug from categories order by name');
  return rows;
}

// Combien des identifiants fournis existent réellement.
export async function countExisting(ids, db = pool) {
  const { rows } = await db.query(
    'select count(*) as n from categories where id = any($1::bigint[])',
    [ids],
  );
  return rows[0].n;
}

export async function insert({ name, slug }) {
  const { rows } = await pool.query(
    'insert into categories (name, slug) values ($1, $2) returning id, name, slug',
    [name, slug],
  );
  return rows[0];
}
