// Journalisation structurée : une ligne JSON par événement, lisible par
// les outils de logs de l'hébergeur. Ne jamais y écrire de mot de passe,
// de jeton ou de hash.

function write(level, event, details = {}) {
  const line = JSON.stringify({ time: new Date().toISOString(), level, event, ...details });
  if (level === 'error' || level === 'warn') console.error(line);
  else console.log(line);
}

export const logger = {
  info: (event, details) => write('info', event, details),
  warn: (event, details) => write('warn', event, details),
  error: (event, details) => write('error', event, details),
};
