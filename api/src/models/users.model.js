// Accès aux données des utilisateurs. Aucune règle métier ici :
// uniquement des requêtes SQL paramétrées.

import { pool } from '../db/pool.js';

// Colonnes renvoyées hors de la couche modèle : jamais le hash.
const PUBLIC_COLUMNS = 'id, email, pseudo, role, created_at';

export async function findByEmailWithHash(email) {
  const { rows } = await pool.query(
    `select ${PUBLIC_COLUMNS}, password_hash from users where lower(email) = lower($1)`,
    [email],
  );
  return rows[0] ?? null;
}

export async function findById(id) {
  const { rows } = await pool.query(`select ${PUBLIC_COLUMNS} from users where id = $1`, [id]);
  return rows[0] ?? null;
}

export async function create({ email, pseudo, passwordHash, role }) {
  const { rows } = await pool.query(
    `insert into users (email, pseudo, password_hash, role)
     values ($1, $2, $3, $4)
     returning ${PUBLIC_COLUMNS}`,
    [email, pseudo, passwordHash, role],
  );
  return rows[0];
}
