// Tests de mappings.js : c'est lui qui donne le niveau et les prérequis de
// chaque section. Les données viennent de page-data.js, généré à l'avance.
// Ces fichiers sont des scripts de navigateur (constantes globales) : on
// les exécute dans un bac à sable Node (module vm).
// Lancement : node --test "extension/test/*.test.mjs"

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import vm from 'node:vm';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(
  `${read('page-data.js')}\n${read('prerequisites.js')}\n${read('utils.js')}\n${read('mappings.js')}\n` +
    'globalThis.lib = { PAGE_MAPPINGS, lookupMapping, computeLevel, decodePrereq };',
  sandbox,
);
const { PAGE_MAPPINGS, lookupMapping, computeLevel, decodePrereq } = sandbox.lib;

// Les objets créés dans le bac à sable viennent d'un autre « monde » JavaScript :
// on les recopie en JSON avant de les comparer.
const plain = (value) => JSON.parse(JSON.stringify(value));

describe('computeLevel : le niveau dépend du prérequis le plus difficile', () => {
  test('aucun prérequis → débutant', () => {
    assert.equal(computeLevel([]), 'beginner');
  });

  test('rangs JavaScript : 1-3 débutant, 4-6 intermédiaire, 7 et plus avancé', () => {
    assert.equal(computeLevel(['Variables']), 'beginner');
    assert.equal(computeLevel(['Promises']), 'intermediate');
    assert.equal(computeLevel(['Variables', 'Proxy / Reflect']), 'advanced');
  });

  test('les identifiants numériques de page-data.js sont acceptés', () => {
    assert.equal(decodePrereq(33), 'Promises');
    assert.equal(computeLevel([33]), computeLevel(['Promises']));
  });
});

describe("lookupMapping : retrouver la page, puis la section", () => {
  test('section connue : niveau et prérequis, avec des noms lisibles', () => {
    const result = plain(lookupMapping('/en-US/docs/Web/JavaScript/Guide/Using_promises', 'Chaining'));
    assert.deepEqual(result.prereqs, { m: ['Callbacks', 'Functions'], o: [] });
    assert.equal(result.level, 'intermediate');
  });

  test('le préfixe de langue est ignoré (/fr/ ou /en-US/)', () => {
    const en = lookupMapping('/en-US/docs/Web/JavaScript/Guide/Using_promises', 'Chaining');
    const fr = lookupMapping('/fr/docs/Web/JavaScript/Guide/Using_promises', 'Chaining');
    assert.deepEqual(plain(fr), plain(en));
  });

  test('la casse et les espaces du titre sont ignorés', () => {
    const result = lookupMapping('/en-US/docs/Web/JavaScript/Guide/Using_promises', '  CHAINING ');
    assert.deepEqual(plain(result.prereqs.m), ['Callbacks', 'Functions']);
  });

  test("c'est la page la plus précise qui gagne (Array/map plutôt que Array)", () => {
    const url = '/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map';
    const mapPage = PAGE_MAPPINGS['/docs/Web/JavaScript/Reference/Global_Objects/Array/map'];
    const firstSection = Object.keys(mapPage.sections)[0];
    const expected = plain(mapPage.sections[firstSection].prereqs.m.map(decodePrereq));
    assert.deepEqual(plain(lookupMapping(url, firstSection).prereqs.m), expected);
  });

  test('les anciennes URL CSS de MDN sont ramenées au format des données', () => {
    const result = lookupMapping('/en-US/docs/Web/CSS/Reference/Properties/flex-direction', 'Syntax');
    assert.ok(result, 'la page flex-direction doit être trouvée');
    assert.ok(plain(result.prereqs.m).includes('Flexbox'));
  });

  test('un titre français est rapproché du titre anglais des données', () => {
    const result = lookupMapping('/fr/docs/Web/JavaScript/Guide/Using_promises', 'Chaînage des promesses');
    assert.ok(result);
    assert.equal(result.level, 'intermediate');
  });

  test('page absente des données → undefined (aucun badge)', () => {
    assert.equal(lookupMapping('/en-US/docs/Web/HTTP', 'Overview'), undefined);
  });

  test("section inconnue d'une page connue → repli sur une section de la page", () => {
    const result = lookupMapping('/en-US/docs/Web/JavaScript/Guide/Using_promises', 'Titre inexistant');
    assert.ok(result);
    assert.ok(['beginner', 'intermediate', 'advanced'].includes(result.level));
  });
});

describe('cohérence des données générées', () => {
  test('chaque section a un niveau calculable et des prérequis connus', () => {
    const unknown = new Set();
    for (const page of Object.values(PAGE_MAPPINGS)) {
      for (const section of Object.values(page.sections)) {
        for (const p of [...section.prereqs.m, ...section.prereqs.o]) {
          const name = decodePrereq(p);
          if (typeof p === 'number' && name === String(p)) unknown.add(p);
        }
        assert.ok(['beginner', 'intermediate', 'advanced'].includes(section.force || computeLevel(section.prereqs.m)));
      }
    }
    assert.deepEqual([...unknown], [], 'identifiants de prérequis sans nom');
  });
});
