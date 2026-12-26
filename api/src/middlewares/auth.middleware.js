// Contrôle d'accès : qui es-tu (requireAuth), et en as-tu le droit (requireRole).

import { AppError } from '../errors/AppError.js';
import * as authService from '../services/auth.service.js';
import * as usersModel from '../models/users.model.js';

export const AUTH_COOKIE = 'dth_session';

export async function requireAuth(req, res, next) {
  // req.cookies est rempli par cookie-parser (voir app.js).
  const token = req.cookies[AUTH_COOKIE];
  if (!token) throw AppError.unauthorized();

  const userId = authService.verifyToken(token);

  // On relit l'utilisateur en base à chaque requête : un compte supprimé
  // ou dont le rôle a changé perd ses droits immédiatement, sans attendre
  // l'expiration du jeton. Coût : une requête indexée par appel.
  const user = await usersModel.findById(userId);
  if (!user) throw AppError.unauthorized('Session invalide ou expirée');

  req.user = user;
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw AppError.forbidden();
    }
    next();
  };
}
