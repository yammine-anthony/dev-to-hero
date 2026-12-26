// Lecture et vérification de la configuration au démarrage.
// L'application refuse de démarrer si une variable obligatoire manque :
// mieux vaut un échec immédiat qu'un comportement imprévisible en production.

const required = ['DATABASE_URL', 'JWT_SECRET', 'CORS_ORIGIN'];

const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Variables d'environnement manquantes : ${missing.join(', ')}`);
}

// Un secret court se casse par force brute : HS256 demande au moins 256 bits.
if (process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET doit contenir au moins 32 caractères');
}

const nodeEnv = process.env.NODE_ENV ?? 'development';

export const env = Object.freeze({
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  // Durée de validité du jeton, en secondes (2 h par défaut).
  jwtTtlSeconds: Number(process.env.JWT_TTL_SECONDS ?? 7200),
  // Seule origine autorisée à appeler l'API avec des cookies (le site).
  corsOrigin: process.env.CORS_ORIGIN,
  // Derrière le proxy de l'hébergeur, l'IP réelle du client est dans X-Forwarded-For.
  trustProxy: process.env.TRUST_PROXY === 'true',
});
