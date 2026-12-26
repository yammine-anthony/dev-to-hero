// Application des migrations SQL versionnées (migrations/*.sql), dans l'ordre
// alphabétique des fichiers. Chaque migration tourne dans une transaction :
// elle passe en entier ou pas du tout. Les migrations appliquées sont tracées
// dans la table schema_migrations : relancer ne refait rien.
//
// La fonction reçoit un client déjà connecté et ne ferme rien : le script
// scripts/migrate.js et les tests l'appellent chacun avec leur propre connexion.

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MIGRATIONS_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'migrations',
);

// Renvoie la liste des fichiers appliqués lors de cet appel (vide si la base est à jour).
export async function runMigrations(client, dir = MIGRATIONS_DIR) {
  await client.query(`
    create table if not exists schema_migrations (
      name       text primary key,
      applied_at timestamptz not null default now()
    )`);

  const { rows } = await client.query('select name from schema_migrations');
  const applied = new Set(rows.map((r) => r.name));

  const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
  const pending = files.filter((f) => !applied.has(f));

  for (const file of pending) {
    const sql = await readFile(path.join(dir, file), 'utf8');
    try {
      await client.query('begin');
      await client.query(sql);
      await client.query('insert into schema_migrations (name) values ($1)', [file]);
      await client.query('commit');
    } catch (err) {
      await client.query('rollback');
      throw new Error(`Échec de ${file} : ${err.message}`, { cause: err });
    }
  }

  return pending;
}
