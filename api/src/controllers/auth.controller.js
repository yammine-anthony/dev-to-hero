// Contrôleur : traduit HTTP ↔ service. Pas de règle métier ici.

import { env } from '../config/env.js';
import * as authService from '../services/auth.service.js';
import { AUTH_COOKIE } from '../middlewares/auth.middleware.js';
import { logger } from '../utils/logger.js';

// Le jeton voyage dans un cookie :
// - httpOnly : inaccessible au JavaScript, donc impossible à voler par XSS ;
// - secure   : envoyé uniquement en HTTPS (désactivé en local, sans HTTPS) ;
// - sameSite strict : jamais envoyé depuis un autre site (protection CSRF).
const cookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: 'strict',
  path: '/',
};

export async function login(req, res) {
  const { email, password } = req.body;
  try {
    const user = await authService.authenticate(email, password);
    res.cookie(AUTH_COOKIE, authService.signToken(user), {
      ...cookieOptions,
      maxAge: env.jwtTtlSeconds * 1000,
    });
    logger.info('auth.login.success', { userId: user.id });
    res.json({ user });
  } catch (err) {
    // On journalise l'échec sans l'e-mail complet ni le mot de passe.
    logger.warn('auth.login.failure', { ip: req.ip, emailDomain: email.split('@')[1] });
    throw err;
  }
}

export function logout(req, res) {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
  res.status(204).end();
}

export function me(req, res) {
  res.json({ user: req.user });
}
