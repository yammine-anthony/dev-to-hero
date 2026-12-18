// Construction de l'application Express, séparée du démarrage du serveur
// (server.js) pour pouvoir la tester sans ouvrir de port.

import express from 'express';
import { healthRouter } from './routes/health.routes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.use('/health', healthRouter);

  app.use((req, res) => {
    res.status(404).json({ error: 'Ressource introuvable' });
  });

  return app;
}
