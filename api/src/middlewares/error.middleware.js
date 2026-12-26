// Gestion centralisée des erreurs. Express 5 transmet ici les erreurs
// levées dans les middlewares et contrôleurs, y compris asynchrones.

import { ZodError } from 'zod';
import { AppError } from '../errors/AppError.js';
import { logger } from '../utils/logger.js';

// Express reconnaît un gestionnaire d’erreurs à ses 4 paramètres : next doit rester.
export function errorHandler(err, req, res, next) {
  // Données invalides : on dit au client quoi corriger.
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Données invalides',
      details: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
  }

  // JSON mal formé envoyé par le client.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formé' });
  }

  // Violation d'une contrainte d'unicité PostgreSQL (ex. : catégorie en double).
  // Dernier rempart : le service vérifie d'abord, la base garantit.
  if (err.code === '23505') {
    return res.status(409).json({ error: 'Cette valeur est déjà utilisée' });
  }

  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message });
  }

  // Tout le reste est un bug : détail dans les logs, message générique au client.
  logger.error('unhandled_error', { method: req.method, path: req.path, message: err.message, stack: err.stack });
  res.status(500).json({ error: 'Erreur interne du serveur' });
}
