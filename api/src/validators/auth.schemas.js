// Formats attendus en entrée. Le contrôleur ne fait jamais confiance au client.

import { z } from 'zod';

// Schéma strict, comme ceux des articles : un champ inattendu (ex. : role) est refusé.
export const loginSchema = z.strictObject({
  email: z.email('E-mail invalide').max(254),
  // Pas de règle de longueur minimale ici : on ne donne aucun indice sur
  // le mot de passe attendu. La borne haute évite d'envoyer à bcrypt
  // des chaînes énormes (bcrypt ne lit de toute façon que 72 octets).
  password: z.string().min(1, 'Mot de passe requis').max(200),
});
