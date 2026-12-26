// Création d'un compte (il n'y a pas d'inscription publique).
//
// Usage :
//   docker compose exec api npm run create-user -- --email a@b.fr --pseudo antho --role ADMIN
// Le mot de passe est demandé au clavier, sans écho : il n'apparaît ni à
// l'écran, ni dans l'historique du terminal.

import { parseArgs } from 'node:util';
import readline from 'node:readline';
import { pool } from '../src/db/pool.js';
import { createUser, PASSWORD_MIN_LENGTH } from '../src/services/auth.service.js';

const ROLES = ['ADMIN', 'AUTEUR'];

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => {
      if (s.startsWith(question)) rl.output.write(s);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
  });
}

async function main() {
  const { values } = parseArgs({
    options: {
      email: { type: 'string' },
      pseudo: { type: 'string' },
      role: { type: 'string', default: 'AUTEUR' },
    },
  });

  if (!values.email || !values.pseudo || !ROLES.includes(values.role)) {
    throw new Error(`Usage : --email <e-mail> --pseudo <pseudo> [--role ${ROLES.join('|')}]`);
  }

  const password = await askHidden(`Mot de passe (${PASSWORD_MIN_LENGTH} caractères minimum) : `);
  const confirmation = await askHidden('Confirmation : ');
  if (password !== confirmation) throw new Error('Les deux saisies ne correspondent pas');

  const user = await createUser({ ...values, password });
  console.log(`Compte créé : #${user.id} ${user.pseudo} (${user.role})`);
}

main()
  .catch((err) => {
    // Violation d'unicité PostgreSQL : e-mail ou pseudo déjà pris.
    if (err.code === '23505') console.error('Cet e-mail ou ce pseudo est déjà utilisé.');
    else console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
