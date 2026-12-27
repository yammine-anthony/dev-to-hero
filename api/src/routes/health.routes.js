// Route de supervision : l'hébergeur l'appelle pour savoir si l'API
// répond ET si elle joint la base de données.

import { Router } from 'express';
import { pool } from '../db/pool.js';

export const healthRouter = Router();

healthRouter.get('/', async (req, res) => {
  try {
    await pool.query('select 1');
    res.json({ status: 'ok', database: 'ok' });
  } catch (err) {
    console.error('health: base injoignable :', err.code, err.message);
    res.status(503).json({ status: 'degraded', database: 'unreachable' });
  }
});
