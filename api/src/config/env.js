// Lecture et vérification de la configuration au démarrage.
// L'application refuse de démarrer si une variable obligatoire manque :
// mieux vaut un échec immédiat qu'un comportement imprévisible en production.

const required = ['DATABASE_URL'];

const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Variables d'environnement manquantes : ${missing.join(', ')}`);
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL,
});
