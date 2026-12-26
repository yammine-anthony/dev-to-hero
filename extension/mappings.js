// ═══════════════════════════════════════════════════════════════════
//  Dev to Hero — Fonctions de mapping (NE PAS RÉGÉNÉRER)
//  Les données sont dans page-data.js
// ═══════════════════════════════════════════════════════════════════

// Décoder un tableau de prérequis (IDs ou noms, ou mélange)
function decodePrereqArr(arr) {
  if (!arr || arr.length === 0) return [];
  return arr.map(decodePrereq);
}

function computeLevel(mandatory) {
  if (!mandatory || mandatory.length === 0) return 'beginner';
  // Accepte IDs numériques ou noms strings (compatibilité transition)
  const decoded = decodePrereqArr(mandatory);
  const maxRank = Math.max(...decoded.map(prereqRank));

  // Rangs React (201-206) : 201-204 → intermédiaire | 205-206 → avancé
  if (maxRank >= 200) {
    if (maxRank >= 205) return 'advanced';
    return 'intermediate';
  }

  // Rangs CSS (101-105)
  if (maxRank >= 100) {
    if (maxRank >= 105) return 'advanced';
    if (maxRank >= 103) return 'intermediate';
    return 'beginner';
  }

  // Rangs JS (1-9)
  if (maxRank >= 7) return 'advanced';
  if (maxRank >= 4) return 'intermediate';
  return 'beginner';
}

// ── Dictionnaire FR→EN pour le matching des titres de sections ─────
// Utilisé par matchFrTitle() pour faire correspondre les titres FR de MDN
// aux clés EN stockées dans page-data.js
const FR_EN_DICT = {
  // Verbes
  'utiliser': 'using', 'appeler': 'calling', 'creer': 'creating',
  'definir': 'defining', 'obtenir': 'getting', 'retourner': 'returning',
  'renvoyer': 'returning', 'executer': 'running', 'gerer': 'handling',
  'trier': 'sorting', 'fusionner': 'merging', 'filtrer': 'filtering',
  'reduire': 'reducing', 'parcourir': 'iterating', 'comparer': 'comparing',
  'convertir': 'converting', 'concatener': 'concatenating', 'ajouter': 'adding',
  'supprimer': 'removing', 'verifier': 'checking', 'chercher': 'searching',
  'trouver': 'finding', 'passer': 'passing', 'acceder': 'accessing',
  'importer': 'importing', 'exporter': 'exporting', 'declarer': 'declaring',
  'extraire': 'extracting', 'remplacer': 'replacing', 'specifier': 'specifying',
  'afficher': 'displaying', 'envoyer': 'sending', 'mettre': 'setting',
  'changer': 'changing', 'combiner': 'combining', 'regrouper': 'grouping',
  'nommer': 'naming', 'enchainer': 'chaining', 'boucler': 'looping',
  'iterer': 'iterating', 'heriter': 'inheriting', 'etendre': 'extending',
  'implementer': 'implementing', 'eviter': 'avoiding', 'empecher': 'preventing',
  'destructurer': 'destructuring', 'analyser': 'parsing', 'copier': 'copying',
  'scinder': 'splitting', 'decouper': 'slicing', 'joindre': 'joining',
  'inverser': 'switching', 'remplir': 'filling', 'appliquer': 'applying',
  'lier': 'binding', 'valider': 'validating', 'fonctionner': 'works',
  'fonctionne': 'works', 'comprendre': 'understanding',
  'fonctionnement': 'works', 'additionner': 'sum',
  'cloturer': 'closing', 'indiquer': 'specifying',
  'partager': 'sharing', 'manipuler': 'manipulating',
  // Noms
  'fonctions': 'functions', 'fonction': 'function',
  'proprietes': 'properties', 'attributs': 'attributes',
  'elements': 'elements', 'resultat': 'result', 'valeurs': 'values',
  'parametres': 'parameters', 'parametre': 'parameter',
  'methodes': 'methods', 'types': 'types',
  'chaines': 'strings', 'chaine': 'string',
  'nombres': 'numbers', 'promesses': 'promises',
  'erreurs': 'errors', 'tableaux': 'arrays', 'tableau': 'array',
  'objets': 'objects', 'classes': 'classes', 'variables': 'variables',
  'operateurs': 'operators', 'instructions': 'statements',
  'boucles': 'loops', 'fermetures': 'closures',
  'portee': 'scope', 'heritage': 'inheritance',
  'remplacement': 'replacement', 'sequence': 'sequence',
  'valeur': 'value', 'retour': 'return',
  'initial': 'initial', 'initiale': 'initial',
  'creux': 'sparse', 'imbrique': 'nested', 'imbriques': 'nested',
  'sequentiel': 'sequential', 'sequentiels': 'sequential',
  'asynchrone': 'asynchronous', 'synchrone': 'synchronous',
  'rappel': 'callback', 'rappels': 'callbacks',
  'difference': 'difference', 'differences': 'differences',
  'comparaison': 'comparison', 'conversion': 'conversion',
  'egalite': 'equality', 'recursion': 'recursion', 'iteration': 'iteration',
  'expression': 'expression', 'expressions': 'expressions',
  'litteraux': 'literals', 'syntaxe': 'syntax',
  'description': 'description', 'exemples': 'examples',
  'modules': 'modules', 'resume': 'summary',
  'apercu': 'overview', 'introduction': 'introduction',
  'exceptions': 'exceptions', 'comportement': 'behavior',
  'particulier': 'case', 'particuliers': 'cases',
  'chainage': 'piping', 'ressemblant': 'like',
  'generateurs': 'generators', 'generateur': 'generator',
  'iterateurs': 'iterators', 'iterateur': 'iterator',
  'caracteres': 'characters', 'caractere': 'character',
  'correspondance': 'matching', 'equivalent': 'equivalent',
  'mots': 'words', 'mot': 'word',
  'natifs': 'built', 'natif': 'built',
  'autres': 'other', 'autre': 'other',
  'fahrenheit': 'fahrenheit', 'celsius': 'celsius',
  'degre': 'degree', 'generique': 'generic',
  'reguliere': 'regular', 'regulier': 'regular',
  'echec': 'fail', 'rapide': 'fast',
  // Prépositions/conjonctions
  'sans': 'without', 'avec': 'with', 'quand': 'when',
  'depuis': 'from', 'entre': 'between', 'dans': 'into',
  'vers': 'to', 'comme': 'as',
  // Adjectifs
  'global': 'global', 'statique': 'static',
  'personnalise': 'custom', 'personnalises': 'custom',
  'anonyme': 'anonymous', 'optionnel': 'optional',
  'logique': 'logical', 'conditionnel': 'conditional',
  'numerique': 'numeric', 'primitif': 'primitive',
  'inline': 'inline', 'typee': 'typed', 'type': 'typed',
  // Mots courts techniques (identiques FR/EN, < 4 lettres, hors fallback)
  'map': 'map', 'set': 'set', 'get': 'get',
  'cle': 'key', 'cles': 'keys',
  'tag': 'tag', 'tags': 'tags',
  'bit': 'bit', 'bits': 'bits',
};

// Matching FR→EN : trouve la clé EN la plus proche d'un titre FR
// Retourne la meilleure clé EN, ou null si score insuffisant
function matchFrTitle(frTitle, enKeys) {
  const frNorm = normalizeText(frTitle);
  const frWords = frNorm.split(' ').filter(w => w.length > 2);
  if (frWords.length === 0) return null;

  let bestKey = null;
  let bestScore = 0;

  for (const enKey of enKeys) {
    const enWords = new Set(normalizeText(enKey).split(' '));
    let score = 0;
    for (const fw of frWords) {
      const enEquiv = FR_EN_DICT[fw];
      if (enEquiv && enWords.has(enEquiv)) {
        score += 2; // match via dictionnaire = fort
      } else if ([...enWords].some(ew => fw.length >= 4 && ew.length >= 4 && fw.slice(0, 4) === ew.slice(0, 4))) {
        score += 1; // fallback 4 lettres = faible (termes techniques)
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestKey = enKey;
    }
  }

  return bestScore >= 1 ? bestKey : null;
}

// PAGE_MAPPINGS est défini dans page-data.js (chargé avant ce fichier)
function lookupMapping(url, sectionTitle) {
  let pageData = null;
  // Normaliser l'URL MDN : retirer préfixe langue + /Reference/Properties/ pour CSS
  // ex: /en-US/docs/Web/CSS/Reference/Properties/flex-direction → /docs/Web/CSS/flex-direction
  const urlNorm = url
    .replace(/^\/[a-z]{2}(-[A-Z]{2})?\//, '/')
    .replace(/\/docs\/Web\/CSS\/Reference\/Properties\//i, '/docs/Web/CSS/')
    .replace(/\/docs\/Web\/CSS\/Reference\//i, '/docs/Web/CSS/')
    // Guides CSS : /docs/Web/CSS/Guides/flexible_box_layout → /docs/Web/CSS/CSS_flexible_box_layout
    .replace(/\/docs\/Web\/CSS\/Guides\/([^/]+)/i, (_, name) =>
      '/docs/Web/CSS/CSS_' + name.toLowerCase()
    );
  const urlLower = urlNorm.toLowerCase();

  let bestMatch = null;
  let bestMatchLength = 0;
  for (const [path, data] of Object.entries(PAGE_MAPPINGS)) {
    const pathLower = path.toLowerCase();
    const idx = urlLower.indexOf(pathLower);
    if (idx !== -1) {
      const nextChar = urlNorm[idx + path.length];
      if (nextChar === undefined || nextChar === '/' || nextChar === '?' || nextChar === '#') {
        if (path.length > bestMatchLength) {
          bestMatch = data;
          bestMatchLength = path.length;
        }
      }
    }
  }
  pageData = bestMatch;

  if (!pageData) {
    return undefined;
  }

  const titleNorm = normalizeText(sectionTitle);

  for (const [key, mapping] of Object.entries(pageData.sections)) {
    if (normalizeText(key) === titleNorm) {
      // Décoder les IDs → noms pour que content.js reçoive toujours des strings
      const decodedM = decodePrereqArr(mapping.prereqs.m);
      const decodedO = decodePrereqArr(mapping.prereqs.o);
      const level = mapping.force || computeLevel(decodedM);
      return { ...mapping, prereqs: { m: decodedM, o: decodedO }, level };
    }
  }

  // Matching FR→EN : si l'URL est une page MDN française et qu'aucune section
  // n'a matché directement, tenter une correspondance via dictionnaire
  if (url.includes('/fr/')) {
    const enKeys = Object.keys(pageData.sections);
    const matchedKey = matchFrTitle(sectionTitle, enKeys);
    if (matchedKey && pageData.sections[matchedKey]) {
      const m = pageData.sections[matchedKey];
      const decodedM = decodePrereqArr(m.prereqs.m);
      const decodedO = decodePrereqArr(m.prereqs.o);
      const level = m.force || computeLevel(decodedM);
      return { ...m, prereqs: { m: decodedM, o: decodedO }, level };
    }
  }

  // Fallback CSS/HTML : si aucune section ne matche, utiliser 'description'
  // ou à défaut la première section disponible
  const fallbackKey = pageData.sections['description']
    ? 'description'
    : Object.keys(pageData.sections)[0];

  if (fallbackKey) {
    const fallbackMapping = pageData.sections[fallbackKey];
    const decodedM = decodePrereqArr(fallbackMapping.prereqs.m);
    const decodedO = decodePrereqArr(fallbackMapping.prereqs.o);
    const level = fallbackMapping.force || computeLevel(decodedM);
    return { ...fallbackMapping, prereqs: { m: decodedM, o: decodedO }, level };
  }

  return null;
}
