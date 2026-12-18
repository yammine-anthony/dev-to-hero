// Applique, dans l'ordre, les fichiers migrations/*.sql pas encore appliqués.
// Chaque migration tourne dans une transaction : elle passe en entier ou pas du tout.
// Les migrations appliquées sont tracées dans la table schema_migrations.

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../src/db/pool.js';

const migrationsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query(`
      create table if not exists schema_migrations (
        name       text primary key,
        applied_at timestamptz not null default now()
      )`);

    const { rows } = await client.query('select name from schema_migrations');
    const applied = new Set(rows.map((r) => r.name));

    const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();
    const pending = files.filter((f) => !applied.has(f));

    if (pending.length === 0) {
      console.log('Base à jour, aucune migration à appliquer.');
      return;
    }

    for (const file of pending) {
      const sql = await readFile(path.join(migrationsDir, file), 'utf8');
      try {
        await client.query('begin');
        await client.query(sql);
        await client.query('insert into schema_migrations (name) values ($1)', [file]);
        await client.query('commit');
        console.log(`Appliquée : ${file}`);
      } catch (err) {
        await client.query('rollback');
        throw new Error(`Échec de ${file} : ${err.message}`);
      }
    }
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
