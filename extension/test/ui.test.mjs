// Tests des fonctions de ui.js qui ne touchent pas à la page.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import vm from 'node:vm';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(
  `${read('prerequisites.js')}\n${read('strings.js')}\n${read('ui.js')}\n` +
    'globalThis.lib = { pickNextReading, starCount, levelLabel, STRINGS };',
  sandbox,
);
const { pickNextReading, starCount, levelLabel, STRINGS } = sandbox.lib;

const path = ['Variables', 'Operators', 'Loops', 'Spread / Rest', 'Promises']
  .map((name) => ({ name, url: `/docs/${name}` }));

describe('pickNextReading : la prochaine notion à lire', () => {
  test('rien de maîtrisé → la première étape', () => {
    assert.equal(pickNextReading(path, {}, '/ailleurs').name, 'Variables');
  });

  test('après la notion maîtrisée la plus avancée', () => {
    const mastered = { variables: 2, loops: 2 };
    assert.equal(pickNextReading(path, mastered, '/ailleurs').name, 'Spread / Rest');
  });

  test('« abordé » (1) ne compte pas comme maîtrisé', () => {
    assert.equal(pickNextReading(path, { variables: 1 }, '/ailleurs').name, 'Variables');
  });

  test("l'ancien format de clé de DevDocs est reconnu", () => {
    const mastered = { variables: 2, operators: 2, loops: 2, spread__rest: 2 };
    assert.equal(pickNextReading(path, mastered, '/ailleurs').name, 'Promises');
  });

  test('la page en cours de lecture est sautée', () => {
    assert.equal(pickNextReading(path, {}, '/docs/Variables').name, 'Operators');
  });

  test('tout est maîtrisé → aucune suggestion', () => {
    const all = { variables: 2, operators: 2, loops: 2, 'spread_/_rest': 2, promises: 2 };
    assert.equal(pickNextReading(path, all, '/ailleurs'), null);
  });
});

test('étoiles : 2 prérequis obligatoires → 1, 3 et plus → 2', () => {
  assert.deepEqual([0, 1, 2, 3, 5].map(starCount), [0, 0, 1, 2, 2]);
});

test('libellés de niveau dans la langue de la page', () => {
  assert.equal(levelLabel('advanced', STRINGS.fr).text, '🔴 Avancé');
  assert.equal(levelLabel('beginner', STRINGS.en).text, '🟢 Beginner');
  assert.equal(levelLabel('unevaluated', STRINGS.en).text, '? Not yet covered');
});
