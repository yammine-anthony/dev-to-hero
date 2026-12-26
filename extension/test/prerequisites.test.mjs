// Tests de la liste unique des prérequis (prerequisites.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import vm from 'node:vm';

const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(
  `${readFileSync(new URL('../prerequisites.js', import.meta.url), 'utf8')}
  globalThis.lib = { PREREQUISITES, findPrerequisite, decodePrereq, prereqRank, prereqStorageKey, JS_LEARNING_PATH };`,
  sandbox,
);
const { PREREQUISITES, findPrerequisite, decodePrereq, prereqRank, prereqStorageKey, JS_LEARNING_PATH } = sandbox.lib;

describe('la liste', () => {
  test('identifiants et noms uniques', () => {
    const ids = PREREQUISITES.map((p) => p.id);
    const names = PREREQUISITES.map((p) => p.name.toLowerCase());
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(new Set(names).size, names.length);
  });

  test('les rangs JavaScript ne redescendent jamais (ordre d’apprentissage)', () => {
    for (let i = 1; i < JS_LEARNING_PATH.length; i += 1) {
      assert.ok(JS_LEARNING_PATH[i].rank >= JS_LEARNING_PATH[i - 1].rank, JS_LEARNING_PATH[i].name);
    }
  });

  test('chaque étape du parcours JavaScript a un lien MDN', () => {
    for (const p of JS_LEARNING_PATH) assert.ok(p.mdn, p.name);
  });
});

describe('recherche', () => {
  test('par numéro ou par nom, sans tenir compte des majuscules', () => {
    assert.equal(findPrerequisite(33).name, 'Promises');
    assert.equal(findPrerequisite('promises').id, 33);
    assert.equal(findPrerequisite('This').name, 'this');
  });

  test('decodePrereq : numéro → nom, nom inchangé', () => {
    assert.equal(decodePrereq(1), 'Variables');
    assert.equal(decodePrereq('Closures'), 'Closures');
  });

  test('rang inconnu → 99 (rangé en fin de liste)', () => {
    assert.equal(prereqRank('Variables'), 1);
    assert.equal(prereqRank('Inconnu'), 99);
  });
});

test('format des clés de progression inchangé (données déjà enregistrées)', () => {
  assert.equal(prereqStorageKey('Spread / Rest'), 'spread_/_rest');
  assert.equal(prereqStorageKey('async / await'), 'async_/_await');
  assert.equal(prereqStorageKey('Variables'), 'variables');
});
