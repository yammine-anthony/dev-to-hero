// Pool de connexions PostgreSQL partagé par toute l'application.
// Les modèles passent toujours leurs valeurs en paramètres ($1, $2…),
// jamais par concaténation : c'est ce qui empêche l'injection SQL.

import pg from 'pg';
import { env } from '../config/env.js';

// Par défaut, pg renvoie les bigint (int8) sous forme de chaîne, car un
// bigint peut dépasser la précision d'un nombre JavaScript. Nos identifiants
// resteront très en dessous de 2^53 : on les convertit en nombres.
pg.types.setTypeParser(pg.types.builtins.INT8, (value) => Number(value));

export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
  max: 10,
});
