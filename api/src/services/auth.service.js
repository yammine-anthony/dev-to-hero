// Règles métier de l'authentification.

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';
import * as usersModel from '../models/users.model.js';

// Coût bcrypt : 2^12 itérations, environ 0,2 s par hachage.
// Assez lent pour décourager la force brute, assez rapide pour une connexion.
const BCRYPT_COST = 12;
export const PASSWORD_MIN_LENGTH = 12;

// Hash d'un mot de passe que personne ne connaît. Il sert quand l'e-mail
// n'existe pas : on fait quand même une comparaison bcrypt, pour que le temps
// de réponse ne révèle pas si un compte existe (énumération des comptes).
const DUMMY_HASH = bcrypt.hashSync('compte-inexistant-valeur-de-temporisation', BCRYPT_COST);

// Même message dans les deux cas d'échec : on ne dit jamais lequel des deux est faux.
const INVALID_CREDENTIALS = 'E-mail ou mot de passe incorrect';

export async function hashPassword(password) {
  if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
    throw AppError.badRequest(
      `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères`,
    );
  }
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function authenticate(email, password) {
  const user = await usersModel.findByEmailWithHash(email);
  const hash = user ? user.password_hash : DUMMY_HASH;
  const passwordOk = await bcrypt.compare(password, hash);

  if (!user || !passwordOk) {
    throw AppError.unauthorized(INVALID_CREDENTIALS);
  }

  const { password_hash: _hash, ...publicUser } = user;
  return publicUser;
}

export function signToken(user) {
  return jwt.sign({ role: user.role }, env.jwtSecret, {
    subject: String(user.id),
    expiresIn: env.jwtTtlSeconds,
    algorithm: 'HS256',
  });
}

// Renvoie l'identifiant de l'utilisateur si le jeton est valide, sinon lève 401.
export function verifyToken(token) {
  try {
    // L'algorithme est imposé : un jeton signé autrement (ou « none ») est refusé.
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    return Number(payload.sub);
  } catch {
    throw AppError.unauthorized('Session invalide ou expirée');
  }
}

export async function createUser({ email, pseudo, password, role }) {
  const passwordHash = await hashPassword(password);
  return usersModel.create({ email, pseudo, passwordHash, role });
}
