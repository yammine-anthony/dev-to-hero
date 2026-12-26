// Tests des fonctions communes (utils.js), exécuté dans un bac à sable Node.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(
  `${readFileSync(new URL('../utils.js', import.meta.url), 'utf8')}\nglobalThis.lib = { escapeHtml };`,
  sandbox,
);
const { escapeHtml } = sandbox.lib;

test('escapeHtml neutralise une balise injectée dans un titre', () => {
  assert.equal(
    escapeHtml('<img src=x onerror="alert(1)">'),
    '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;',
  );
});

test("escapeHtml échappe & en premier (pas de double échappement)", () => {
  assert.equal(escapeHtml('a & b < c'), 'a &amp; b &lt; c');
  assert.equal(escapeHtml("l'objet"), 'l&#39;objet');
});

test('un texte ordinaire est inchangé', () => {
  assert.equal(escapeHtml('Utiliser les promesses'), 'Utiliser les promesses');
});
