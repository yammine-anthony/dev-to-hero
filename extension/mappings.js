// ═══════════════════════════════════════════════════════════════════
//  Dev to Hero — Lecture des données (page-data.js)
// ═══════════════════════════════════════════════════════════════════
//
// page-data.js est généré à l'avance par les scripts Node : pour chaque page
// de MDN, la liste de ses sections et de leurs prérequis. Ce fichier sait :
// - calculer le niveau d'une section à partir de ses prérequis (computeLevel) ;
// - retrouver la page qui correspond à une adresse (findPage) ;
// - retrouver une section d'après son titre, même en français (lookupMapping).

// Le niveau dépend du prérequis obligatoire le plus difficile.
// Les numéros (ex. 33) et les noms (ex. « Promises ») sont acceptés ; un
// prérequis inconnu compte comme le plus simple (rang 1).
function computeLevel(mandatory) {
  if (!mandatory || mandatory.length === 0) return 'beginner';
  const ranks = mandatory.map((p) => {
    const prereq = findPrerequisite(decodePrereq(p));
    return prereq ? prereq.rank : 1;
  });
  const maxRank = Math.max(...ranks);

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
// Ramène une adresse MDN au format des clés de page-data.js : sans la langue,
// et avec l'ancien format des adresses CSS.
// « /fr/docs/Web/CSS/Reference/Properties/flex-direction » → « /docs/Web/CSS/flex-direction »
function normalizeMdnUrl(url) {
  return url
    .replace(/^\/[a-z]{2}(-[A-Z]{2})?\//, '/')
    .replace(/\/docs\/Web\/CSS\/Reference\/Properties\//i, '/docs/Web/CSS/')
    .replace(/\/docs\/Web\/CSS\/Reference\//i, '/docs/Web/CSS/')
    .replace(/\/docs\/Web\/CSS\/Guides\/([^/]+)/i, (match, name) => '/docs/Web/CSS/CSS_' + name.toLowerCase());
}

// Données de la page qui correspond à l'adresse, ou null.
// Si plusieurs pages correspondent (« Array » et « Array/map »), on garde la
// plus précise, c'est-à-dire la plus longue.
function findPage(url) {
  const normalized = normalizeMdnUrl(url);
  const lower = normalized.toLowerCase();
  let best = null;
  let bestLength = 0;

  for (const [path, data] of Object.entries(PAGE_MAPPINGS)) {
    const index = lower.indexOf(path.toLowerCase());
    if (index === -1) continue;
    // La clé doit s'arrêter sur une fin de segment : « Array » ne doit pas
    // correspondre à « ArrayBuffer ».
    const nextChar = normalized[index + path.length];
    const endsSegment = nextChar === undefined || nextChar === '/' || nextChar === '?' || nextChar === '#';
    if (endsSegment && path.length > bestLength) {
      best = data;
      bestLength = path.length;
    }
  }
  return best;
}

// Une section des données, avec des noms de prérequis lisibles et son niveau.
// « force » permet d'imposer un niveau à la main dans les données.
function sectionResult(section) {
  const m = section.prereqs.m.map(decodePrereq);
  const o = section.prereqs.o.map(decodePrereq);
  return { ...section, prereqs: { m, o }, level: section.force || computeLevel(m) };
}

// Données d'une section. Renvoie undefined si la page est inconnue.
// Ordre de recherche : titre exact, puis traduction du titre français, puis
// section « description », puis première section de la page.
function lookupMapping(url, sectionTitle) {
  const pageData = findPage(url);
  if (!pageData) return undefined;

  const sections = pageData.sections;
  const wanted = normalizeText(sectionTitle);
  const exactKey = Object.keys(sections).find((key) => normalizeText(key) === wanted);
  if (exactKey) return sectionResult(sections[exactKey]);

  if (url.includes('/fr/')) {
    const translatedKey = matchFrTitle(sectionTitle, Object.keys(sections));
    if (translatedKey) return sectionResult(sections[translatedKey]);
  }

  const fallbackKey = sections.description ? 'description' : Object.keys(sections)[0];
  if (fallbackKey) return sectionResult(sections[fallbackKey]);
  return null;
}
