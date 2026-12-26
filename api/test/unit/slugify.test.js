import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../../src/utils/slugify.js';

test('retire accents, ponctuation et majuscules', () => {
  assert.equal(slugify('Les Promises, enfin expliquées !'), 'les-promises-enfin-expliquees');
});

test('ne laisse pas de tiret au début ni à la fin', () => {
  assert.equal(slugify('  --- Été 2027 ---  '), 'ete-2027');
});

test('coupe à 80 caractères sans tiret final', () => {
  const slug = slugify(`${'a'.repeat(79)} suite`);
  assert.ok(slug.length <= 80);
  assert.doesNotMatch(slug, /-$/);
});

test('un titre sans lettre ni chiffre donne « article »', () => {
  assert.equal(slugify('!!! ???'), 'article');
});

test('le résultat respecte toujours la contrainte SQL du slug', () => {
  const pattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  for (const title of ['À propos de l’œuvre', 'C++ & C#', '1er janvier', '日本語', 'a--b']) {
    assert.match(slugify(title), pattern, title);
  }
});
