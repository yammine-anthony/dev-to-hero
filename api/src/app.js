// Construction de l'application Express, séparée du démarrage du serveur
// (server.js) pour pouvoir la tester sans ouvrir de port.

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { requireJsonForWrites } from './middlewares/security.middleware.js';
import { authRouter } from './routes/auth.routes.js';
import { healthRouter } from './routes/health.routes.js';

export function createApp() {
  const app = express();

  if (env.trustProxy) app.set('trust proxy', 1);

  // En-têtes de sécurité HTTP (HSTS, X-Content-Type-Options, CSP…).
  app.use(helmet());
  // Seul le site peut appeler l'API en envoyant le cookie de session.
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(requireJsonForWrites);

  app.use('/health', healthRouter);
  app.use('/auth', authRouter);

  app.use((req, res) => {
    res.status(404).json({ error: 'Ressource introuvable' });
  });

  app.use(errorHandler);

  return app;
}
