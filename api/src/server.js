import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool } from './db/pool.js';

const server = createApp().listen(env.port, () => {
  console.log(`API Dev to Hero à l'écoute sur le port ${env.port} (${env.nodeEnv})`);
});

// Arrêt propre : l'hébergeur envoie SIGTERM avant de remplacer le conteneur.
function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
