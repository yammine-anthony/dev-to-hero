// Applique les migrations en attente sur la base désignée par DATABASE_URL.
// Usage : npm run migrate

import { pool } from '../src/db/pool.js';
import { runMigrations } from '../src/db/migrator.js';

const client = await pool.connect();
try {
  const applied = await runMigrations(client);
  if (applied.length === 0) console.log('Base à jour, aucune migration à appliquer.');
  for (const file of applied) console.log(`Appliquée : ${file}`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
