// Tests unitaires de la matrice des droits (src/policies/articles.policy.js).
// Les règles sont des fonctions pures : aucun accès réseau ni base de données.
// Chaque ligne du tableau ci-dessous reprend une case de la matrice documentée
// en tête du fichier de règles.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  canChangeStatus,
  canDelete,
  canEdit,
  canView,
} from '../../src/policies/articles.policy.js';

const admin = { id: 1, role: 'ADMIN' };
const auteur = { id: 2, role: 'AUTEUR' };
const autreAuteur = { id: 3, role: 'AUTEUR' };

const STATUSES = ['BROUILLON', 'RELECTURE', 'PUBLIE'];
const articleOf = (author, status) => ({ id: 10, author_id: author.id, status });

describe('canView', () => {
  test("l'auteur voit son article, quel que soit son état", () => {
    for (const status of STATUSES) assert.equal(canView(auteur, articleOf(auteur, status)), true);
  });

  test("un auteur ne voit pas l'article d'un autre", () => {
    for (const status of STATUSES) assert.equal(canView(autreAuteur, articleOf(auteur, status)), false);
  });

  test("l'admin voit tous les articles", () => {
    for (const status of STATUSES) assert.equal(canView(admin, articleOf(auteur, status)), true);
  });
});

describe('canEdit et canDelete', () => {
  const cases = [
    // [utilisateur, état, attendu]
    [auteur, 'BROUILLON', true],
    [auteur, 'RELECTURE', false],
    [auteur, 'PUBLIE', false],
    [autreAuteur, 'BROUILLON', false],
    [autreAuteur, 'RELECTURE', false],
    [autreAuteur, 'PUBLIE', false],
    [admin, 'BROUILLON', true],
    [admin, 'RELECTURE', true],
    [admin, 'PUBLIE', true],
  ];

  for (const [user, status, expected] of cases) {
    const who = user === auteur ? 'auteur (son article)' : user === admin ? 'admin' : 'autre auteur';
    test(`${who}, article en ${status} → ${expected ? 'autorisé' : 'refusé'}`, () => {
      const article = articleOf(auteur, status);
      assert.equal(canEdit(user, article), expected);
      assert.equal(canDelete(user, article), expected);
    });
  }
});

describe('canChangeStatus : toutes les transitions', () => {
  // Transitions autorisées. Toute combinaison absente de cette liste doit être refusée.
  const allowed = {
    'auteur (son article)': ['BROUILLON→RELECTURE', 'RELECTURE→BROUILLON'],
    'autre auteur': [],
    admin: [
      'BROUILLON→RELECTURE',
      'BROUILLON→PUBLIE',
      'RELECTURE→BROUILLON',
      'RELECTURE→PUBLIE',
      'PUBLIE→BROUILLON',
    ],
  };
  const users = { 'auteur (son article)': auteur, 'autre auteur': autreAuteur, admin };

  for (const [who, user] of Object.entries(users)) {
    for (const from of STATUSES) {
      for (const to of STATUSES) {
        const transition = `${from}→${to}`;
        const expected = allowed[who].includes(transition);
        test(`${who} : ${transition} → ${expected ? 'autorisé' : 'refusé'}`, () => {
          assert.equal(canChangeStatus(user, articleOf(auteur, from), to), expected);
        });
      }
    }
  }

  test('un auteur ne peut JAMAIS publier, même son propre article', () => {
    for (const from of STATUSES) {
      assert.equal(canChangeStatus(auteur, articleOf(auteur, from), 'PUBLIE'), false);
    }
  });

  test('un rôle inconnu n’a aucun droit', () => {
    const intrus = { id: 2, role: 'LECTEUR' };
    for (const from of STATUSES) {
      for (const to of STATUSES) {
        assert.equal(canChangeStatus(intrus, articleOf(intrus, from), to), false);
      }
    }
  });
});
