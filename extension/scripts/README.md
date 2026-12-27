# Scripts de génération des données de niveau

Les niveaux affichés par l'extension ne sont pas calculés dans le navigateur. Ils sont lus dans
`extension/page-data.js`, un fichier de données préparé à l'avance. Ce dossier conserve les
scripts Node et Python qui ont servi à le construire, entre avril et mai 2026.

Ces scripts ne sont pas inclus dans le paquet publié sur les stores.

## Ce que contient `page-data.js`

Pour chaque page, la liste de ses sections, et pour chaque section ses prérequis obligatoires
(`m`) et facultatifs (`o`), désignés par leur numéro dans `extension/prerequisites.js` :

```js
'/docs/Web/JavaScript/Guide/Using_promises': {
  sections: {
    'chaining': { prereqs: { m: [27, 12], o: [] } },   // 27 = Callbacks, 12 = Functions
  },
},
```

Le niveau (débutant, intermédiaire, avancé) n'est pas stocké : l'extension le déduit du rang
le plus élevé parmi les prérequis obligatoires (`computeLevel` dans `extension/mappings.js`).

Au 27/12/2026, le fichier contient 2 468 pages : 2 236 pages MDN (JavaScript, CSS, HTML),
150 chapitres de javascript.info et 82 pages React (lues via DevDocs).

## La chaîne de génération

| Date | Étape | Script |
|---|---|---|
| 14/04/2026 | Premières pages dont les prérequis ont été vérifiés à la main | (fichier de corrections) |
| 15/04/2026 | Liste des pages JavaScript de MDN pas encore couvertes | `check-coverage.js` |
| 16/04/2026 | Lecture des sources Markdown de MDN, extraction des titres h2 et h3, attribution des prérequis par mots-clés | `generate-mappings.js` |
| 16/04/2026 | Fusion avec les corrections manuelles, qui restent prioritaires | `merge-mappings.js` |
| 12/05/2026 | Noms des prérequis remplacés par leur numéro, pour alléger le fichier | `migrate_to_ids.py` |
| 12/05 – 29/05/2026 | Ajout des pages CSS, HTML, React et javascript.info (prérequis n° 51 et suivants) | aucun script conservé |

### `generate-mappings.js`

Lit les sources de MDN dans un clone local du dépôt `mdn/content`, extrait les titres de
sections et attribue les prérequis en trois passes : les mots-clés du titre d'abord, puis ceux
du texte, puis ceux des exemples de code. Certaines pages ont un niveau imposé
(`PAGE_LEVEL_OVERRIDE`), par exemple les expressions régulières, toujours avancées.
Une section sans aucun mot-clé reconnu n'a pas de badge.

### `merge-mappings.js`

Fusionne le fichier généré avec les sections vérifiées à la main : une section vérifiée
remplace toujours la section générée correspondante.

### `check-coverage.js`

Compare toutes les pages JavaScript du clone de MDN avec celles de `page-data.js` et écrit la
liste des pages manquantes.

### `migrate_to_ids.py`

Remplace dans `page-data.js` chaque nom de prérequis par son numéro (`'Variables'` → `1`),
après une copie de sauvegarde. La table s'arrête au n° 50 : les prérequis CSS, HTML et React
ont été ajoutés plus tard, directement en numéros.

## Limite connue

Ces scripts ne reproduisent pas le `page-data.js` actuel. Relancés tels quels, ils produisent
environ 1 750 sections, contre 11 368 dans le fichier livré : l'outil utilisé en mai pour
ajouter CSS, HTML, React et javascript.info n'a pas été conservé.

Les scripts sont gardés dans leur état d'origine. Ils supposent l'ancienne organisation des
dossiers (`content/` pour le clone de MDN, `dev-to-hero/` pour l'extension) et ne se lancent
pas depuis ce dépôt sans adapter les chemins.

Piste d'amélioration : une seule chaîne reproductible, versionnée avec ses données d'entrée,
qui régénère `page-data.js` à l'identique et signale toute section dont le niveau change.
