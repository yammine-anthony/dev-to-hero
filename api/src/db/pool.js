// Pool de connexions PostgreSQL partagé par toute l'application.
// Les modèles passent toujours leurs valeurs en paramètres ($1, $2…),
// jamais par concaténation : c'est ce qui empêche l'injection SQL.

import pg from 'pg';
import { env } from '../config/env.js';

export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
  max: 10,
});
