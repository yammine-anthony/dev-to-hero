// Protections transversales.

import { rateLimit } from 'express-rate-limit';
import { AppError } from '../errors/AppError.js';
import { logger } from '../utils/logger.js';

// Force brute sur la connexion : 5 échecs par IP toutes les 15 minutes.
// Les connexions réussies ne sont pas comptées : seul l'attaquant est freiné.
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('auth.login.rate_limited', { ip: req.ip });
    res.status(429).json({ error: 'Trop de tentatives, réessayez dans 15 minutes' });
  },
});

// Protection CSRF complémentaire au cookie SameSite=Strict : une requête qui
// modifie des données doit être en JSON. Un formulaire HTML d'un autre site
// ne peut pas envoyer de JSON, et un fetch d'un autre site déclenche une
// requête préalable CORS que l'API refuse.
export function requireJsonForWrites(req, res, next) {
  const writes = ['POST', 'PUT', 'PATCH', 'DELETE'];
  // Une requête sans corps (ex. : déconnexion) n'a rien à vérifier. Attention :
  // fetch() dans le navigateur envoie « Content-Length: 0 », qu'Express compte
  // comme un corps. On regarde donc la taille annoncée, pas seulement l'en-tête.
  const hasBody =
    req.headers['transfer-encoding'] !== undefined || Number(req.headers['content-length']) > 0;
  if (writes.includes(req.method) && hasBody && !req.is('application/json')) {
    throw new AppError(415, 'Le corps de la requête doit être en JSON');
  }
  next();
}
