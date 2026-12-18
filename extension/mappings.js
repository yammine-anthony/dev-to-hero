// ═══════════════════════════════════════════════════════════════════
//  Dev to Hero — Fonctions de mapping (NE PAS RÉGÉNÉRER)
//  Les données sont dans page-data.js
// ═══════════════════════════════════════════════════════════════════

// ── Table de compression : ID numérique → nom de prérequis ─────────
// page-data.js stocke des IDs (ex: 29) au lieu des noms complets
// ("Higher Order Functions") pour réduire le poids du fichier.
const PREREQ_IDS = {
  1:  'Variables',
  2:  'Primitive Types',
  3:  'Operators',
  4:  'Conditions',
  5:  'Arrays',
  6:  'Basic Objects',
  7:  'Number',
  8:  'Math',
  9:  'Template Literals',
  10: 'Type Coercion',
  11: 'Loops',
  12: 'Functions',
  13: 'Date',
  14: 'String Methods',
  15: 'Array Methods Basic',
  16: 'Spread / Rest',
  17: 'JSON',
  18: 'BigInt',
  19: 'Map',
  20: 'Set',
  21: 'this',
  22: 'Scope',
  23: 'Destructuring',
  24: 'Error Handling',
  25: 'DOM & Events',
  26: 'Intl',
  27: 'Callbacks',
  28: 'Closures',
  29: 'Higher Order Functions',
  30: 'Array Methods Advanced',
  31: 'Modules',
  32: 'Classes',
  33: 'Promises',
  34: 'async / await',
  35: 'Prototypes',
  36: 'Regular Expressions',
  37: 'Recursion',
  38: 'Iterators',
  39: 'Generators',
  40: 'Symbols',
  41: 'Event Loop',
  42: 'Proxy / Reflect',
  43: 'WeakMap / WeakSet',
  44: 'Memory Management',
  45: 'Advanced OOP',
  46: 'Atomics',
  47: 'ArrayBuffer',
  48: 'SharedArrayBuffer',
  49: 'FinalizationRegistry',
  50: 'DisposableStack',

  // ── CSS (51-70) ──────────────────────────────────────────────
  // ── React (71-87) ────────────────────────────────────────────
  71: 'JSX',
  72: 'Components',
  73: 'Props',
  74: 'Events',
  75: 'State',
  76: 'Lists & Keys',
  77: 'Conditional Rendering',
  78: 'Refs',
  79: 'Hooks',
  80: 'Context',
  81: 'Reducers',
  82: 'Effects',
  83: 'Custom Hooks',
  84: 'Performance',
  85: 'Suspense',
  86: 'Portals',
  87: 'Transitions (React)',      // distinct de CSS 'Transitions' (ID 63)

  // ── CSS (51-70) ──────────────────────────────────────────────
  51: 'Selectors',
  52: 'Box Model',
  53: 'Colors & Units',
  54: 'Typography',
  55: 'Display',
  56: 'Positioning',
  57: 'Backgrounds',
  58: 'Borders',
  59: 'Flexbox',
  60: 'Grid',
  61: 'Media Queries',
  62: 'Custom Properties',
  63: 'Transitions',
  64: 'Animations',
  65: 'Transforms',
  66: 'Pseudo-classes & Pseudo-elements',
  67: 'CSS Functions',
  68: 'Cascade & Specificity',
  69: 'At-rules',
  70: 'Filter & Blend Modes',
};

// Table inverse : nom → ID (pour le script Python de fetch)
const PREREQ_NAMES = Object.fromEntries(
  Object.entries(PREREQ_IDS).map(([k, v]) => [v, parseInt(k)])
);

// Décoder un prérequis : ID numérique → nom | nom string → inchangé
function decodePrereq(p) {
  return typeof p === 'number' ? (PREREQ_IDS[p] || String(p)) : p;
}

// Décoder un tableau de prérequis (IDs ou noms, ou mélange)
function decodePrereqArr(arr) {
  if (!arr || arr.length === 0) return [];
  return arr.map(decodePrereq);
}

const PREREQ_RANKS = {
  // ── Rang 1 — Débutant fondamental ────────────────────────────
  'Primitive Types':          1,
  'Variables':                1,

  // ── Rang 2 — Débutant core ───────────────────────────────────
  'Operators':                2,
  'Conditions':               2,
  'Arrays':                   2,
  'Basic Objects':            2,
  'Number':                   2,
  'Math':                     2,

  // ── Rang 3 — Débutant pratique ───────────────────────────────
  'Template Literals':        3,
  'Type Coercion':            3,
  'Loops':                    3,
  'Functions':                3,
  'Date':                     3,

  // ── Rang 4 — Intermédiaire bas ───────────────────────────────
  'String Methods':           4,
  'Array Methods Basic':      4,
  'Spread / Rest':            4,
  'JSON':                     4,
  'BigInt':                   4,
  'Map':                      4,
  'Set':                      4,

  // ── Rang 5 — Intermédiaire milieu ────────────────────────────
  'this':                     5,
  'Scope':                    5,
  'Destructuring':            5,
  'Error Handling':           5,
  'DOM & Events':             5,
  'Intl':                     5,

  // ── Rang 6 — Intermédiaire haut ──────────────────────────────
  'Callbacks':                6,
  'Closures':                 6,
  'Higher Order Functions':   6,
  'Array Methods Advanced':   6,
  'Modules':                  6,
  'Classes':                  6,
  'Promises':                 6,
  'async / await':            6,

  // ── Rang 7 — Avancé bas ──────────────────────────────────────
  'Prototypes':               7,
  'Regular Expressions':      7,
  'Recursion':                7,
  'Iterators':                7,

  // ── Rang 8 — Avancé milieu ───────────────────────────────────
  'Generators':               8,
  'Symbols':                  8,
  'Event Loop':               8,
  'Proxy / Reflect':          8,

  // ── Rang 9 — Avancé haut ─────────────────────────────────────
  'WeakMap / WeakSet':        9,
  'Memory Management':        9,
  'Advanced OOP':             9,
  'Atomics':                  9,
  'ArrayBuffer':              9,
  'DisposableStack':          9,
  'SharedArrayBuffer':        9,
  'FinalizationRegistry':     9,

  // ══════════════════════════════════════════════════════════════
  //  CSS — 5 rangs (2 débutant / 2 intermédiaire / 1 avancé)
  // ══════════════════════════════════════════════════════════════

  // ── Rang 1 CSS — Débutant fondamental ────────────────────────
  'Selectors':                        101,
  'Box Model':                        101,
  'Colors & Units':                   101,
  'Typography':                       101,

  // ── Rang 2 CSS — Débutant pratique ───────────────────────────
  'Display':                          102,
  'Positioning':                      102,
  'Backgrounds':                      102,
  'Borders':                          102,

  // ── Rang 3 CSS — Intermédiaire ───────────────────────────────
  'Flexbox':                          103,
  'Grid':                             103,
  'Media Queries':                    103,
  'Custom Properties':                103,

  // ── Rang 4 CSS — Intermédiaire avancé ────────────────────────
  'Transitions':                      104,
  'Animations':                       104,
  'Transforms':                       104,
  'Pseudo-classes & Pseudo-elements': 104,

  // ── Rang 5 CSS — Avancé ──────────────────────────────────────
  'CSS Functions':                    105,
  'Cascade & Specificity':            105,
  'At-rules':                         105,
  'Filter & Blend Modes':             105,

  // ══════════════════════════════════════════════════════════════
  //  React — 6 rangs (réutilise JS rangs 1-2, puis 201-206)
  //  Niveau : JS rangs 1-2 → 🟢 | rangs 201-204 → 🟡 | rangs 205-206 → 🔴
  // ══════════════════════════════════════════════════════════════

  // ── Rang 3 React — Débutant React (🟡 dans contexte React) ───
  'JSX':                          201,
  'Components':                   201,
  'Props':                        201,
  'Events':                       201,

  // ── Rang 4 React — Intermédiaire React ───────────────────────
  'State':                        202,
  'Lists & Keys':                 202,
  'Conditional Rendering':        202,
  'Refs':                         202,

  // ── Rang 5 React — Avancé bas ────────────────────────────────
  'Hooks':                        205,
  'Context':                      205,
  'Reducers':                     205,
  'Effects':                      205,

  // ── Rang 6 React — Avancé haut ───────────────────────────────
  'Custom Hooks':                 206,
  'Performance':                  206,
  'Suspense':                     206,
  'Portals':                      206,
  'Transitions (React)':          206,
};

function computeLevel(mandatory) {
  if (!mandatory || mandatory.length === 0) return 'beginner';
  // Accepte IDs numériques ou noms strings (compatibilité transition)
  const decoded = decodePrereqArr(mandatory);
  const maxRank = Math.max(...decoded.map(p => PREREQ_RANKS[p] || 1));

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

function _normalizeTitle(s) {
  return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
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
  const frNorm = _normalizeTitle(frTitle);
  const frWords = frNorm.split(' ').filter(w => w.length > 2);
  if (frWords.length === 0) return null;

  let bestKey = null;
  let bestScore = 0;

  for (const enKey of enKeys) {
    const enWords = new Set(_normalizeTitle(enKey).split(' '));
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

const DTH_DEBUG = false;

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
    if (DTH_DEBUG) console.log(`[DTH] Page inconnue : ${url}`);
    return undefined;
  }

  const titleNorm = _normalizeTitle(sectionTitle);

  if (DTH_DEBUG) {
    const isMatch = Object.keys(pageData.sections).map(_normalizeTitle).includes(titleNorm);
    console.log(`%c[DTH] ${isMatch ? '✓ MATCH' : '✗ NO MATCH'} | reçu: "${titleNorm}"`,
      isMatch ? 'color:green;font-weight:bold' : 'color:red');
    if (!isMatch) {
      const close = Object.keys(pageData.sections).map(k => _normalizeTitle(k))
        .filter(n => n.includes(titleNorm) || titleNorm.includes(n) || Math.abs(n.length - titleNorm.length) <= 5);
      console.log('     Clés proches :', close.length ? close.join(', ') :
        Object.keys(pageData.sections).map(_normalizeTitle).join(' | '));
    }
  }

  for (const [key, mapping] of Object.entries(pageData.sections)) {
    if (_normalizeTitle(key) === titleNorm) {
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
      if (DTH_DEBUG) console.log(`[DTH] 🇫🇷 FR match : "${sectionTitle}" → "${matchedKey}"`);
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

function isPageMapped(url) {
  const urlLower = url.toLowerCase();
  return Object.keys(PAGE_MAPPINGS).some(p => urlLower.includes(p.toLowerCase()));
}
