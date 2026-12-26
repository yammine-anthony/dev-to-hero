// Exécute plusieurs requêtes comme un tout : soit tout est écrit, soit rien.
// Exemple : créer un article ET ses rattachements aux catégories.

import { pool } from './pool.js';

export async function withTransaction(work) {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const result = await work(client);
    await client.query('commit');
    return result;
  } catch (err) {
    await client.query('rollback');
    throw err;
  } finally {
    client.release();
  }
}
