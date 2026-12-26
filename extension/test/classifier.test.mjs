// Tests du classifieur de l'extension (classifier.js).
// Le fichier est un script de navigateur : il déclare une constante globale
// MDN_CLASSIFIER et lit window.location. On l'exécute donc dans un bac à sable
// Node (module vm) qui fournit un faux « window » avec l'URL voulue.
// Lancement : node --test "extension/test/*.test.mjs"

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../classifier.js', import.meta.url), 'utf8');

function classifierOn(pathname, extra = {}) {
  const sandbox = { window: { location: { pathname } }, ...extra };
  vm.createContext(sandbox);
  vm.runInContext(`${source};globalThis.classifier = MDN_CLASSIFIER;`, sandbox);
  return sandbox.classifier;
}

const LEVELS = ['beginner', 'intermediate', 'advanced'];
const HARD_TITLE = 'Générateurs et itérateurs asynchrones';
const HARD_CONTENT = 'Proxy, Reflect, Symbol.iterator, yield, generators, WeakMap, closures, prototypes';

describe('règle A : les titres de structure ne reçoivent pas de badge', () => {
  const classifier = classifierOn('/fr/docs/Web/JavaScript/Guide/Introduction');

  for (const title of ['Voir aussi', 'See also', 'Syntaxe', 'Examples', 'Valeur de retour']) {
    test(`« ${title} » → aucun badge`, () => {
      assert.equal(classifier.classify(title, '', null, true).level, null);
    });
  }

  test('la comparaison ignore les accents et la casse', () => {
    assert.equal(classifier.classify('PARAMÈTRES', '', null, true).level, null);
    assert.equal(classifier.classify('parametres', '', null, true).level, null);
  });
});

describe("règle B : l'URL de la page oriente le niveau", () => {
  test('une page du parcours Learn ne reçoit jamais le niveau avancé', () => {
    const classifier = classifierOn('/en-US/docs/Learn_web_development/Core/Scripting');
    assert.notEqual(classifier.classify(HARD_TITLE, HARD_CONTENT, null, false).level, 'advanced');
  });

  test('une page de référence avancée (Proxy) donne le niveau avancé', () => {
    const classifier = classifierOn('/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy');
    assert.equal(classifier.classify(HARD_TITLE, HARD_CONTENT, null, false).level, 'advanced');
  });

  test('une notion de base sur une page Learn reste débutante', () => {
    const classifier = classifierOn('/en-US/docs/Learn_web_development/Core/Scripting');
    const result = classifier.classify('Les variables', 'déclarer une variable avec let', null, true);
    assert.equal(result.level, 'beginner');
  });
});

describe('format du résultat', () => {
  test('un niveau connu, une explication et des prérequis', () => {
    const classifier = classifierOn('/fr/docs/Web/JavaScript/Guide/Using_promises');
    const result = classifier.classify('Promise.all() et async/await', 'yield Proxy Reflect', null, false);
    assert.ok(LEVELS.includes(result.level));
    assert.equal(typeof result.reason, 'string');
    assert.ok(Array.isArray(result.prerequisite.mandatory));
    assert.ok(result.prerequisite.mandatory.length > 0);
  });

  test('le classifieur ne fait aucun appel réseau', () => {
    // Espions : si le classifieur tentait un appel réseau, ils seraient appelés.
    const calls = [];
    const spy = (name) => () => calls.push(name);
    const classifier = classifierOn('/fr/docs/Web/JavaScript/Guide/Using_promises', {
      fetch: spy('fetch'),
      XMLHttpRequest: spy('XMLHttpRequest'),
      WebSocket: spy('WebSocket'),
    });
    classifier.classify('fetch() et les promesses', 'fetch(url).then(r => r.json())', null, true);
    assert.deepEqual(calls, []);
  });
});
