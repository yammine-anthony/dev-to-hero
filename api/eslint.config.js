// Analyse statique du code de l'API (ESLint 9, configuration « flat »).
// Règles recommandées de JavaScript, plus quelques règles qui attrapent des
// erreurs fréquentes. Lancement : npm run lint

import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'coverage/'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      globals: globals.node,
    },
    rules: {
      // Une variable préfixée par _ est volontairement ignorée (ex. : _hash).
      'no-unused-vars': ['error', { argsIgnorePattern: '^_|^(req|res|next)$', varsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-console': 'off',
    },
  },
];
