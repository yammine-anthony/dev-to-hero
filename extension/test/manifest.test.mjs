// Garde-fou sur les permissions de l'extension (principe du moindre privilège).
// Une permission ou un site ajouté au manifeste fait échouer ce test : il faut
// alors le justifier et mettre à jour la liste ci-dessous, en revue de code.

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, test } from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));

const manifests = {
  chrome: read('manifest.json'),
  firefox: read('firefox/manifest.json'),
};

// Les seuls sites où l'extension a le droit de s'exécuter.
const COVERED_SITES = [
  'https://developer.mozilla.org/*',
  'https://*.javascript.info/*',
  'https://devdocs.io/*',
];
// storage : préférences et progression, stockées dans le navigateur uniquement.
const ALLOWED_PERMISSIONS = ['storage'];

for (const [browser, manifest] of Object.entries(manifests)) {
  describe(`manifeste ${browser}`, () => {
    test('permissions limitées au strict nécessaire', () => {
      assert.deepEqual([...manifest.permissions].sort(), [...ALLOWED_PERMISSIONS].sort());
    });

    test('accès limité aux sites couverts', () => {
      assert.deepEqual([...manifest.host_permissions].sort(), [...COVERED_SITES].sort());
    });

    test('les scripts ne sont injectés que sur les sites couverts', () => {
      const matches = manifest.content_scripts.flatMap((c) => c.matches);
      for (const match of matches) assert.ok(COVERED_SITES.includes(match), match);
    });

    test('aucun accès large (<all_urls>, http://, *://)', () => {
      const all = JSON.stringify([manifest.host_permissions, manifest.content_scripts]);
      assert.doesNotMatch(all, /<all_urls>|"http:\/\/|\*:\/\//);
    });

    test('chaque fichier référencé existe', () => {
      const files = [
        ...manifest.content_scripts.flatMap((c) => [...(c.js ?? []), ...(c.css ?? [])]),
        ...Object.values(manifest.icons),
      ];
      // Le popup Firefox est dans firefox/ ; le reste est partagé à la racine.
      const popup = browser === 'firefox' ? `firefox/${manifest.action.default_popup}` : manifest.action.default_popup;
      for (const file of [...files, popup]) assert.ok(existsSync(new URL(file, root)), file);
    });
  });
}

test('Chrome et Firefox ont la même version et les mêmes droits', () => {
  const { chrome, firefox } = manifests;
  assert.equal(chrome.version, firefox.version);
  assert.deepEqual(chrome.permissions, firefox.permissions);
  assert.deepEqual(chrome.host_permissions, firefox.host_permissions);
});

test('le popup reconnaît exactement les sites couverts', () => {
  const popup = readFileSync(new URL('popup.js', root), 'utf8');
  const list = popup.match(/const SUPPORTED_SITES = \[([^\]]*)\]/)[1];
  const sites = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
  assert.deepEqual(sites, ['developer.mozilla.org', 'javascript.info', 'devdocs.io'].sort());
});

test('Firefox déclare ne collecter aucune donnée', () => {
  // Tout reste dans chrome.storage.local : rien n'est envoyé hors du navigateur.
  const { data_collection_permissions } = manifests.firefox.browser_specific_settings.gecko;
  assert.deepEqual(data_collection_permissions, { required: ['none'] });
});
