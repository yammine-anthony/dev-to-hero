// ═══════════════════════════════════════════════════════════════════
//  MDN Level Indicator — Classificateur V2
//  Approche : chaîne de prérequis + signaux MDN + complexité du code
//  100% local, sans API, sans réseau
// ═══════════════════════════════════════════════════════════════════

const MDN_CLASSIFIER = (() => {

  // ── 1. CHAÎNE DE PRÉREQUIS ────────────────────────────────────────
  // Chaque concept a une profondeur (depth) dans la chaîne d'apprentissage.
  // depth 1-3 → débutant / depth 4-6 → intermédiaire / depth 7+ → avancé
  // La section hérite du niveau du concept le plus profond mentionné.

  const PREREQ_CHAIN = {
    // ══════════════════════════════════════════════
    //  🟢 DÉBUTANT — depth 1, 2, 3
    //  Aucun prérequis pour comprendre ces concepts
    // ══════════════════════════════════════════════

    // ── Termes français manquants — ajoutés pour parité EN/FR ──

    // Depth 1 FR
    'type':             { depth: 1 },
    'donnée':           { depth: 1 },
    'données':          { depth: 1 },
    'valeur':           { depth: 1 },
    'longueur':         { depth: 1 },
    'indice':           { depth: 1 },
    'caractère':        { depth: 1 },
    'basique':          { depth: 1 },
    'primitif':         { depth: 1 },
    'primitive':        { depth: 1 },
    'déclaration':      { depth: 1 },
    'affectation':      { depth: 1 },
    'nommage':          { depth: 1 },
    'syntaxe':          { depth: 1 },
    'interaction':      { depth: 1 },
    'alerte':           { depth: 1 },

    // Depth 2 FR
    'comparaison':      { depth: 2 },
    'condition':        { depth: 2 },
    'logique':          { depth: 2 },
    'coalescence':      { depth: 2 },
    'ternaire':         { depth: 2 },
    'nul':              { depth: 2 },
    'vide':             { depth: 2 },

    // Depth 3 FR
    'parcourir':        { depth: 3 },
    'vider':            { depth: 3 },
    'accès':            { depth: 3 },
    'copie':            { depth: 3 },
    'fusion':           { depth: 3 },
    'concaténer':       { depth: 3 },
    'concaténation':    { depth: 3 },
    'découper':         { depth: 3 },
    'division':         { depth: 3 },
    'taille':           { depth: 3 },
    'recherche':        { depth: 3 },
    'rechercher':       { depth: 3 },
    'chercher':         { depth: 3 },
    'trouver':          { depth: 3 },

    // Depth 4 FR
    'trier':            { depth: 4 },
    'convertir':        { depth: 4 },
    'conversion':       { depth: 4 },
    'retourner':        { depth: 4 },
    'renvoyer':         { depth: 4 },
    'appeler':          { depth: 4 },
    'appel':            { depth: 4 },
    'récursion':        { depth: 4 },
    'récursif':         { depth: 4 },
    'expression':       { depth: 4 },
    'déclaration de fonction': { depth: 4 },
    'expression de fonction':  { depth: 3 },
    'this':             { depth: 4 },
    'liaison':          { depth: 4 },
    'global':           { depth: 4 },

    // Depth 5 FR
    'filtrer':          { depth: 5 },
    'mapper':           { depth: 5 },
    'réduire':          { depth: 5 },
    'aplatir':          { depth: 5 },
    'minuterie':        { depth: 5 },
    'délai':            { depth: 5 },
    'gestionnaire':     { depth: 5 },
    'écouteur':         { depth: 5 },
    'manipulation':     { depth: 5 },
    'itérable':         { depth: 5 },

    // Depth 6 FR
    'classe':           { depth: 6 },
    'module':           { depth: 6 },
    'importer':         { depth: 6 },
    'exporter':         { depth: 6 },
    'reste':            { depth: 6 },
    'étaler':           { depth: 6 },
    'expression régulière': { depth: 6 },
    'regex':            { depth: 6 },
    'gestion des erreurs':  { depth: 6 },
    'gestion d\'erreurs':  { depth: 6 },
    'essayer':          { depth: 6 },
    'capturer':         { depth: 6 },
    'lever':            { depth: 6 },
    'délégation':       { depth: 6 },
    'propagation':      { depth: 6 },

    // Depth 7 FR
    'promesse':         { depth: 7 },
    'asynchrone':       { depth: 7 },
    'rappel':           { depth: 7 },
    'chaîne de prototypes': { depth: 7 },
    'héritage prototypal':  { depth: 7 },
    'récupération':     { depth: 7 },
    'requête':          { depth: 7 },

    // Depth 8 FR
    'symbole':          { depth: 8 },
    'accesseur':        { depth: 8 },
    'proxy':            { depth: 8 },
    'mandataire':       { depth: 8 },
    'réflexion':        { depth: 8 },
    'immuable':         { depth: 8 },
    'mise en cache':    { depth: 8 },

    // Versions normalisées NFD (sans accents) — pour matching après normalize()
    'destructuration':  { depth: 6 },
    'generateur':       { depth: 8 },
    'generateurs':      { depth: 8 },
    'iterable':         { depth: 5 },
    'cloture':          { depth: 7 },
    'heritage':         { depth: 7 },
    'recursion':        { depth: 4 },
    'recursif':         { depth: 4 },
    'promesse':         { depth: 7 },
    'asynchrone':       { depth: 7 },
    'evenement':        { depth: 5 },
    'ecouteur':         { depth: 5 },
    'portee':           { depth: 4 },
    'chainee':          { depth: 6 },
    'dereference':      { depth: 7 },
    'mandataire':       { depth: 8 },
    'symbole':          { depth: 8 },
    'delegation':       { depth: 6 },
    'propagation':      { depth: 6 },
    'copie':            { depth: 3 },
    'type':             { depth: 1 },
    'donnee':           { depth: 1 },
    'donnees':          { depth: 1 },
    'valeur':           { depth: 1 },
    'longueur':         { depth: 1 },
    'declaration':      { depth: 1 },
    'affectation':      { depth: 1 },
    'nommage':          { depth: 1 },
    'primitif':         { depth: 1 },
    'coalescence':      { depth: 2 },
    'comparaison':      { depth: 2 },
    'condition':        { depth: 2 },
    'logique':          { depth: 2 },
    'ternaire':         { depth: 2 },
    'rechercher':       { depth: 3 },
    'chercher':         { depth: 3 },
    'trouver':          { depth: 3 },
    'trier':            { depth: 4 },
    'convertir':        { depth: 4 },
    'conversion':       { depth: 4 },
    'retourner':        { depth: 4 },
    'expression':       { depth: 4 },
    'liaison':          { depth: 4 },
    'filtrer':          { depth: 5 },
    'mapper':           { depth: 5 },
    'minuterie':        { depth: 5 },
    'gestionnaire':     { depth: 5 },
    'manipulation':     { depth: 5 },
    'classe':           { depth: 6 },
    'module':           { depth: 6 },
    'importer':         { depth: 6 },
    'exporter':         { depth: 6 },
    'expression reguliere': { depth: 6 },
    'gestion des erreurs':  { depth: 6 },
    'gestion d erreurs':    { depth: 6 },
    'rappel':           { depth: 7 },
    'requete':          { depth: 7 },
    'recuperation':     { depth: 7 },
    'accesseur':        { depth: 8 },
    'immuable':         { depth: 8 },

    // Corrections FR suite aux tests inter-langues
    'fleche':           { depth: 4 },   // fonctions fléchées = arrow functions
    'fleches':          { depth: 4 },
    'imbriquee':        { depth: 4 },   // fonctions imbriquées = nested functions
    'imbriquees':       { depth: 4 },
    'imbrique':         { depth: 4 },
    'etiquette':        { depth: 1 },   // labels (break/continue)
    'etiquettes':       { depth: 1 },
    'ramasse':          { depth: 8 },   // ramasse-miettes = garbage collection
    'generatrice':      { depth: 8 },   // fonctions génératrices
    'generatrices':     { depth: 8 },
    'fonctionnement':   { depth: 3 },   // internals (pas depth 4)
    'fonctionnalite':   { depth: 3 },   // features navigateur
    'fonctionnalites':  { depth: 3 },
    'caracteristique':  { depth: 3 },   // core features
    'caracteristiques': { depth: 3 },
    'specificite':      { depth: 3 },

    // ── Depth 1 : variables et types de base ──
    // Mots génériques de titres qui indiquent du contenu pédagogique débutant
    'case':             { depth: 1 },
    'method':           { depth: 1 },
    'méthode':          { depth: 1 },
    'property':         { depth: 1 },
    'propriété':        { depth: 1 },
    'value':            { depth: 1 },
    'valeur':           { depth: 1 },
    'basic':            { depth: 1 },
    'basique':          { depth: 1 },
    'introduction':     { depth: 1 },
    'variable':         { depth: 1 },
    'const ':           { depth: 1 },
    'let ':             { depth: 1 },
    'var ':             { depth: 1 },
    'string':           { depth: 1 },
    'chaîne':           { depth: 1 },
    'number':           { depth: 1 },
    'nombre':           { depth: 1 },
    'boolean':          { depth: 1 },
    'booléen':          { depth: 1 },
    'null':             { depth: 1 },
    'undefined':        { depth: 1 },
    'console':          { depth: 1 },
    'alert':            { depth: 1 },
    'commentaire':      { depth: 1 },
    'comment':          { depth: 1 },
    'length':           { depth: 1 },
    'longueur':         { depth: 1 },
    'indexof':          { depth: 1 },
    'includes':         { depth: 1 },
    'indexof':          { depth: 1 },

    // ── Depth 2 : opérateurs et conditions ──
    'opérateur':        { depth: 2 },
    'operator':         { depth: 2 },
    'comparaison':      { depth: 2 },
    'comparison':       { depth: 2 },
    'comparaison de':   { depth: 2 },
    'comparer':         { depth: 2 },
    'égalité':          { depth: 2 },
    'equality':         { depth: 2 },
    'condition':        { depth: 2 },
    'if ':              { depth: 2 },
    'else ':            { depth: 2 },
    'switch':           { depth: 2 },
    'ternaire':         { depth: 2 },
    'ternary':          { depth: 2 },

    // ── Depth 3 : boucles, tableaux simples, objets simples ──
    'boucle':           { depth: 3 },
    'for ':             { depth: 3 },
    'while ':           { depth: 3 },
    'do while':         { depth: 3 },
    'array':            { depth: 3 },
    'tableau':          { depth: 3 },
    'object':           { depth: 3 },
    'objet':            { depth: 3 },
    'index':            { depth: 3 },
    'push':             { depth: 3 },
    'pop':              { depth: 3 },
    'shift':            { depth: 3 },
    'unshift':          { depth: 3 },
    'supprimer':        { depth: 3 },
    'ajouter':          { depth: 3 },
    'insérer':          { depth: 3 },
    'insert':           { depth: 3 },
    'remove':           { depth: 3 },
    'remplacer':        { depth: 3 },
    'replace':          { depth: 3 },
    'élément':          { depth: 3 },
    'element':          { depth: 3 },
    'entrée':           { depth: 3 },
    'itération':        { depth: 3 },
    'iteration':        { depth: 3 },
    'parcourir':        { depth: 3 },
    'modifier':         { depth: 3 },
    'vider':            { depth: 3 },
    'copier':           { depth: 3 },
    'copy':             { depth: 3 },
    'fusionner':        { depth: 3 },
    'merge':            { depth: 3 },
    'créer un tableau': { depth: 3 },
    'create an array':  { depth: 3 },
    'join':             { depth: 3 },
    'slice':            { depth: 3 },
    'splice':           { depth: 3 },
    'concat':           { depth: 3 },
    'split':            { depth: 3 },
    'tostring':         { depth: 3 },
    'parseint':         { depth: 3 },
    'parsefloat':       { depth: 3 },
    'math.':            { depth: 3 },

    // ══════════════════════════════════════════════
    //  🟡 INTERMÉDIAIRE — depth 4, 5, 6
    //  Nécessite de maîtriser plusieurs bases
    // ══════════════════════════════════════════════

    // ── Depth 4 : fonctions, portée, arrow functions ──
    'function':         { depth: 3 },
    'les fonctions':     { depth: 3 },
    'une fonction':      { depth: 3 },



    'arrow function':   { depth: 4 },
    'fonction fléchée': { depth: 4 },
    'paramètre':        { depth: 4 },
    'parameter':        { depth: 4 },
    'return ':          { depth: 4 },
    'portée':           { depth: 4 },
    'scope':            { depth: 4 },
    'utiliser':         { depth: 4 },
    'using':            { depth: 3 },
    'appeler':          { depth: 4 },
    'appel':            { depth: 4 },
    'retourner':        { depth: 4 },
    'renvoyer':         { depth: 4 },
    'trier':            { depth: 4 },
    'sort ':            { depth: 4 },
    'convertir':        { depth: 4 },
    'convert':          { depth: 4 },
    'transformer':      { depth: 3 },
    'accéder':          { depth: 4 },
    'access':           { depth: 3 },
    'valeur de':        { depth: 4 },
    'value of':         { depth: 4 },

    // ── Depth 5 : méthodes de tableau, DOM, JSON, try/catch ──
    'foreach':          { depth: 5 },
    'map(':             { depth: 5 },
    'filter':           { depth: 5 },
    'find(':            { depth: 5 },
    'findindex':        { depth: 5 },
    'some(':            { depth: 5 },
    'every(':           { depth: 5 },
    'sort(':            { depth: 5 },
    'flat(':            { depth: 5 },
    'filtrer':          { depth: 5 },
    'rechercher':       { depth: 3 },
    'trouver':          { depth: 5 },
    'chercher':         { depth: 3 },
    'mapper':           { depth: 5 },
    'réduire':          { depth: 5 },
    'aplatir':          { depth: 5 },
    'flatten':          { depth: 5 },
    'tableau creux':    { depth: 5 },
    'sparse array':     { depth: 5 },
    'array-like':       { depth: 5 },
    'sélecteur':        { depth: 5 },
    'selector':         { depth: 5 },
    'dom':              { depth: 5 },
    'document object':  { depth: 5 },
    'shopping list':    { depth: 5 },
    'queryselector':    { depth: 5 },
    'getelementby':     { depth: 5 },
    'innerhtml':        { depth: 5 },
    'addeventlistener': { depth: 5 },
    'événement':        { depth: 5 },
    'event':            { depth: 5 },
    'json':             { depth: 5 },
    'try ':             { depth: 5 },
    'catch ':           { depth: 5 },
    'throw ':           { depth: 5 },
    'settimeout':       { depth: 5 },
    'setinterval':      { depth: 5 },

    // ── Depth 6 : classes, modules, patterns intermédiaires ──
    'class ':           { depth: 6 },
    'new class':        { depth: 6 },
    'classe':           { depth: 6 },
    'extends':          { depth: 6 },
    'super(':           { depth: 6 },
    'inheritance':      { depth: 6 },
    'import ':          { depth: 6 },
    'export ':          { depth: 6 },
    'module':           { depth: 6 },
    'déstructuration':  { depth: 6 },
    'destructuring':    { depth: 6 },
    'paramètre par défaut': { depth: 6 },
    'default parameter': { depth: 6 },
    'rest ':            { depth: 6 },
    'spread':           { depth: 6 },
    'chaînage':         { depth: 6 },
    'chaining':         { depth: 6 },
    'enchaîner':        { depth: 6 },
    'comparateur':      { depth: 6 },
    'comparator':       { depth: 6 },
    'fonction de comparaison': { depth: 6 },
    'compare function': { depth: 6 },
    'gestion des erreurs': { depth: 6 },
    'error handling':   { depth: 6 },
    'regexp':           { depth: 6 },
    'regex':            { depth: 6 },
    'reduce':           { depth: 6 },
    'flatmap':          { depth: 6 },
    'manipuler':        { depth: 5 },
    'tableau typé':     { depth: 6 },
    'objet semblable':  { depth: 6 },

    // ══════════════════════════════════════════════
    //  🔴 AVANCÉ — depth 7, 8, 9
    //  Nécessite une vraie maîtrise de l'intermédiaire
    // ══════════════════════════════════════════════

    // Concepts String avancés
    'coercion':         { depth: 7 },
    'utf-16':           { depth: 7 },
    'unicode':          { depth: 7 },
    'encoding':         { depth: 7 },
    'thenable':         { depth: 7 },
    'concurrency':      { depth: 7 },
    // ── Depth 7 : callbacks, closures, promises, async ──
    'callback':         { depth: 7 },
    'closure':          { depth: 7 },
    'fermeture':        { depth: 7 },
    'promise':          { depth: 7 },
    'async ':           { depth: 7 },
    'await ':           { depth: 7 },
    'await':            { depth: 7 },
    '.then(':           { depth: 7 },
    'fetch(':           { depth: 7 },
    'fetch ':           { depth: 7 },
    'xhr':              { depth: 7 },
    'fetch api':        { depth: 7 },
    'bad response':     { depth: 5 },
    'ajax':             { depth: 7 },
    'network request':  { depth: 7 },
    'asynchrone':       { depth: 7 },
    'asynchronous':     { depth: 7 },
    'iterator':         { depth: 7 },
    'iterable':         { depth: 7 },
    'user-defined':     { depth: 7 },
    'itérateur':        { depth: 7 },
    'localstorage':     { depth: 7 },
    'référence':        { depth: 7 },
    'reference':        { depth: 7 },
    'mémoire':          { depth: 7 },
    'memory':           { depth: 7 },
    'mutation':         { depth: 7 },
    'héritage':         { depth: 7 },
    'chaîne de prototype': { depth: 7 },
    'prototype chain':  { depth: 7 },

    // ── Depth 8 : générateurs, symboles, patterns avancés ──
    'generator':        { depth: 8 },
    'générateur':       { depth: 8 },
    'yield ':           { depth: 8 },
    'symbol':           { depth: 8 },
    'weakmap':          { depth: 8 },
    'weakset':          { depth: 8 },
    'weakref':          { depth: 8 },
    'defineproperty':   { depth: 8 },
    'getter':           { depth: 8 },
    'setter':           { depth: 8 },
    'memoization':      { depth: 8 },
    'mémoïsation':      { depth: 8 },
    'currying':         { depth: 8 },
    'immutab':          { depth: 8 },
    'stabilité':        { depth: 8 },
    'stability':        { depth: 8 },
    'algorithme':       { depth: 8 },
    'algorithm':        { depth: 8 },
    'complexité':       { depth: 8 },
    'complexity':       { depth: 8 },

    // ── Depth 9 : métaprogrammation, bas niveau ──
    'emulating':        { depth: 8 },
    'managing cache':   { depth: 8 },
    'caching':          { depth: 8 },
    'proxy':            { depth: 9 },
    'reflect':          { depth: 9 },
    'sharedarraybuffer': { depth: 9 },
    'atomics':          { depth: 9 },
    'worker':           { depth: 9 },
    'service worker':   { depth: 9 },
    'webassembly':      { depth: 9 },
    'wasm':             { depth: 9 },
    'arraybuffer':      { depth: 9 },
    'dataview':         { depth: 9 },
    'typed array':      { depth: 9 },
    'garbage':          { depth: 9 },
    'metaprogramming':  { depth: 9 },
    'métaprogrammation': { depth: 9 },

    // ── Python ────────────────────────────────────────────────────
    'print(':          { depth: 1 },
    'input(':          { depth: 1 },
    'list':            { depth: 3 },
    'dict':            { depth: 3 },
    'tuple':           { depth: 3 },
    'set(':            { depth: 3 },
    'range(':          { depth: 3 },
    'len(':            { depth: 3 },
    'lambda':          { depth: 5 },
    'list comprehension': { depth: 5 },
    'compréhension':   { depth: 5 },
    'decorator':       { depth: 7 },
    'décorateur':      { depth: 7 },
    '__init__':        { depth: 6 },
    'self':            { depth: 6 },
    'exception':       { depth: 6 },
    'generator':       { depth: 8 },
    'yield':           { depth: 8 },
    'asyncio':         { depth: 8 },
    'coroutine':       { depth: 8 },
    'metaclass':       { depth: 9 },
    'descriptor':      { depth: 9 },

    // ── TypeScript ────────────────────────────────────────────────
    'type ':           { depth: 4 },
    'interface':       { depth: 4 },
    'enum':            { depth: 4 },
    'generic':         { depth: 6 },
    'générique':       { depth: 6 },
    'union type':      { depth: 5 },
    'intersection':    { depth: 6 },
    'type guard':      { depth: 7 },
    'conditional type': { depth: 8 },
    'mapped type':     { depth: 8 },
    'template literal type': { depth: 8 },
    'infer':           { depth: 9 },
    'namespace':       { depth: 7 },
    'decorator':       { depth: 7 },

    // ── SQL ───────────────────────────────────────────────────────
    'select':          { depth: 1 },
    'from ':           { depth: 1 },
    'where':           { depth: 2 },
    'insert':          { depth: 2 },
    'update':          { depth: 2 },
    'delete':          { depth: 2 },
    'join':            { depth: 4 },
    'inner join':      { depth: 4 },
    'left join':       { depth: 5 },
    'group by':        { depth: 4 },
    'having':          { depth: 5 },
    'subquery':        { depth: 6 },
    'sous-requête':    { depth: 6 },
    'index':           { depth: 6 },
    'transaction':     { depth: 7 },
    'trigger':         { depth: 7 },
    'stored procedure': { depth: 7 },
    'window function': { depth: 8 },
    'recursive':       { depth: 9 },
  };

  // ── 2. SIGNAUX URL MDN ────────────────────────────────────────────
  // L'URL de la page donne une baseline fiable sur le sujet traité.
  // Elle peut élever le niveau minimum d'une section, jamais l'abaisser.

  const URL_SIGNALS = {
    advanced: [
      // ── DevDocs JS — pages avancées ──
      '/javascript/global_objects/promise',
      '/javascript/statements/async_function',
      '/javascript/operators/async_function',
      '/javascript/statements/async_function*',
      '/javascript/operators/async_function*',
      '/javascript/statements/for-await',
      '/javascript/operators/await',
      '/javascript/operators/yield',
      '/javascript/global_objects/generator',
      '/javascript/global_objects/generatorfunction',
      '/javascript/global_objects/asyncgenerator',
      '/javascript/global_objects/asyncgeneratorfunction',
      '/javascript/global_objects/asyncfunction',
      '/javascript/global_objects/proxy',
      '/javascript/global_objects/reflect',
      '/javascript/global_objects/symbol',
      '/javascript/global_objects/weakmap',
      '/javascript/global_objects/weakset',
      '/javascript/global_objects/weakref',
      '/javascript/global_objects/finalizationregistry',
      '/javascript/global_objects/sharedarraybuffer',
      '/javascript/global_objects/atomics',
      '/javascript/global_objects/arraybuffer',
      '/javascript/global_objects/typedarray',
      '/javascript/global_objects/dataview',
      '/javascript/global_objects/iterator',
      '/javascript/global_objects/asynciterator',
      '/javascript/global_objects/asyncdisposablestack',
      '/javascript/global_objects/disposablestack',
      '/javascript/iteration_protocols',
      '/javascript/execution_model',
      // Pages conceptuellement avancées
      '/Closures',
      '/Inheritance_and_the_prototype_chain',
      '/Statements/async_function',
      '/Global_Objects/Proxy',
      '/Global_Objects/Generator',
      '/Global_Objects/Symbol',
      '/Global_Objects/WeakMap',
      '/Global_Objects/WeakSet',
      '/Guide/Iterators_and_generators',
      '/Global_Objects/Promise',
      '/Global_Objects/AsyncFunction',
      '/Global_Objects/AsyncGenerator',
      '/Proxy', '/Reflect', '/Symbol', '/WeakMap', '/WeakSet', '/WeakRef',
      '/SharedArrayBuffer', '/Atomics', '/Generator', '/GeneratorFunction',
      '/AsyncGenerator', '/AsyncFunction', '/TypedArray', '/ArrayBuffer',
      '/DataView', '/FinalizationRegistry', '/Intl', '/WebAssembly', '/Iterator',
    ],
    // Pages d'apprentissage MDN — jamais de sections 🔴
    learn: [
      '/Learn_web_development/',
      '/Learn/',
    ],
    // Pages Glossary MDN — niveau intermédiaire par défaut
    glossary: [
      '/Glossary/',
    ],
    intermediate: [
      // ── DevDocs JS — pages intermédiaires ──
      '/javascript/global_objects/',
      '/javascript/statements/',
      '/javascript/operators/',
      '/javascript/classes/',
      '/javascript/functions/',
      '/javascript/regular_expressions',
      '/javascript/errors',
      '/javascript/strict_mode',
      '/javascript/template_literals',
      '/javascript/lexical_grammar',
      '/javascript/trailing_commas',
      '/javascript/javascript_technologies_overview',
      // Pages de référence JS — niveau min intermédiaire
      '/Reference/Global_Objects/',
      '/Reference/Statements/',
      '/Reference/Operators/',
      '/Reference/Classes',
      '/Reference/Operators',
      '/Reference/Errors',
      '/Reference/Regular_expressions',
      '/Guide/',
      // Async / Prototypes
      '/Promise', '/async_function', '/Modules', '/Classes',
      // Méthodes Array intermédiaires et avancées
      '/Array/splice', '/Array/sort', '/Array/reduce', '/Array/reduceRight',
      '/Array/flatMap', '/Array/flat', '/Array/findIndex', '/Array/findLast',
      '/Array/findLastIndex', '/Array/copyWithin', '/Array/entries',
      '/Array/every', '/Array/some', '/Array/fill', '/Array/keys',
      '/Array/values', '/Array/toSorted', '/Array/toSpliced', '/Array/toReversed',
      '/Array/with', '/Array/at', '/Array/forEach', '/Array/map',
      '/Array/filter', '/Array/find',
      // String méthodes intermédiaires
      '/String/replace', '/String/replaceAll', '/String/matchAll',
      '/String/normalize', '/String/padStart', '/String/padEnd',
      // Autres
      '/Map/', '/Set/', '/Error', '/RegExp',
      '/Object/assign', '/Object/create', '/Object/defineProperty',
      '/Object/entries', '/Object/fromEntries', '/Object/keys', '/Object/values',
    ],
  };

  // ── 3. TITRES STRUCTURELS → TOUJOURS DÉBUTANT ────────────────────

  const STRUCTURAL_TITLES = [
    // Sections de contenu standard
    'syntaxe', 'syntax', 'paramètres', 'parameters',
    'arguments', 'valeur de retour', 'return value', 'exemples', 'examples',
    'exemple', 'example', 'essayer', 'try it', 'voir aussi', 'see also',
    'introduction', 'aperçu', 'overview', 'utilisation', 'usage',
    'types', 'propriétés', 'properties', 'méthodes', 'methods',
    'notes', 'remarques', 'remarque', 'note',
    // En-têtes structurels MDN/DevDocs — organisateurs de page, pas du contenu
    'constructor',
    'static methods', 'instance methods', 'prototype methods',
    'static properties', 'instance properties', 'prototype properties',
    // Sections MDN non pédagogiques → jamais de badge
    'specifications', 'specification',
    'compatibilite', 'compatibility', 'compatibilite des navigateurs',
    'browser compatibility', 'compat', 'compatibilite du navigateur',
    'voir aussi', 'see also', 'related topics', 'sujets connexes',
    'help improve', 'aidez a ameliorer', 'ameliorer la page',
    'aidez a ameliorer mdn', 'help improve mdn',
    'found a problem', 'signaler un probleme', 'report a problem',
    'was this page helpful', 'cette page vous a-t-elle ete utile',
    'cette page vous', 'was this page',
    'in this article', 'dans cet article', 'sur cette page',
    'navigation', 'sidebar', 'breadcrumb', 'table of contents', 'sommaire',
    'further reading', 'lectures complementaires',
    'external links', 'liens externes',
    'summary', 'résumé',
    'learning challenges', 'exercices pratiques',
    'fixing capitalization', 'filtering greeting',
    'making new strings', 'making new string',
    // Mots-clés génériques d'exercices
    'test your skills', 'testez vos compétences',
    'active learning', 'apprentissage actif',
    'challenge', 'défi',
    'exercise', 'exercice',
    'try it', 'essayez',
    'practice', 'pratique',
    'playable code', 'code jouable',
    'your turn', 'à vous',
    'hands-on', 'en pratique',
    // Versions normalisées (sans accents) des titres structurels FR
    'parametres', 'parameters',
    'valeur de retour', 'return value',
    'exemples', 'examples', 'exemple', 'example',
    'apercu', 'overview',
    'proprietes', 'properties',
    'methodes', 'methods',
    'remarques', 'remarque',
    'compatibilite', 'specificite',
    'specificites', 'specificite',
    // W3Schools — sections non pédagogiques
    'exercise', 'exercises', 'quiz', 'quizzes',
    'video', 'video:', 'try it yourself', 'try it',
    'w3schools spaces', 'color picker', 'code game',
    'become a plus user', 'for teachers', 'kickstart',
    'how to section', 'web templates', 'top tutorials',
    'top references', 'top examples', 'get certified',
    'log in', 'sign up', 'code editor',
    // javascript.info — sections non pédagogiques
    'watch for javascript.info updates',
    'table of contents', 'buy', 'share', 'search',
    'part 1', 'part 2', 'part 3',
    'the javascript language', 'browser: document, events, interfaces',
    'additional articles', 'browser: document',
  ];

  // ── 4. ANALYSE DE LA COMPLEXITÉ DU CODE ──────────────────────────
  // Examine les blocs <pre><code> de la section pour détecter des
  // patterns qui signalent un niveau élevé de complexité.

  function analyzeCodeComplexity(headingEl) {
    if (!headingEl) return 0;

    const codeBlocks = [];
    let el = headingEl.nextElementSibling;
    while (el && !['H2', 'H3'].includes(el.tagName)) {
      el.querySelectorAll('pre code, pre').forEach(b => codeBlocks.push(b));
      el = el.nextElementSibling;
    }
    if (codeBlocks.length === 0) return 0;

    let maxScore = 0;

    codeBlocks.forEach(block => {
      const code = block.textContent || '';
      let score = 0;

      // Profondeur d'imbrication (via indentation)
      const lines = code.split('\n');
      let maxIndent = 0;
      lines.forEach(line => {
        const m = line.match(/^(\s+)/);
        if (m) maxIndent = Math.max(maxIndent, Math.floor(m[1].length / 2));
      });
      score += maxIndent * 2;

      // Patterns signalant de la complexité
      if (/new Promise/.test(code))                                  score += 10;
      if (/async\s+(function|\(|\w+\s*=>)/.test(code))               score += 8;
      if (/\.then\s*\(/.test(code))                                  score += 6;
      if (/function[^}]+function/.test(code))                        score += 8; // fonctions imbriquées
      if ((code.match(/=>/g) || []).length > 1)                      score += 5; // plusieurs arrows
      if (/Proxy|Reflect|Symbol\(/.test(code))                       score += 12;
      if (/yield |function\s*\*/.test(code))                         score += 10;
      if (/\.reduce\s*\(/.test(code))                                score += 6;
      if (/Object\.(assign|create|keys|defineProperty)/.test(code))  score += 5;

      maxScore = Math.max(maxScore, score);
    });

    return maxScore;
  }

  // ── FONCTION DE NORMALISATION (accessible partout) ──────────────
  // Retire les accents pour comparaison FR/EN robuste
  function normalize(s) {
    return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  // Pré-normaliser la liste des titres structurels une seule fois
  const STRUCTURAL_NORMALIZED = STRUCTURAL_TITLES.map(t => normalize(t));

  // ── FONCTION PRINCIPALE DE CLASSIFICATION ─────────────────────────

  function classify(title, content, headingEl, isFrench = false) {
    const titleLower   = normalize(title);
    const contentLower = normalize(content);
    const combined     = titleLower + ' ' + contentLower;
    const url          = (typeof window !== 'undefined' ? window.location.pathname : '');

    // ── Règle A : titre structurel → pas de badge du tout ──
    if (STRUCTURAL_NORMALIZED.some(tn =>
      titleLower === tn ||
      titleLower.startsWith(tn + ' ') ||
      (tn.includes(' ') && titleLower.includes(tn))
    )) {
      return { level: null, reason: 'Titre structurel — pas de badge' };
    }

    // ── Règle B : baseline selon l'URL de la page ──
    let urlBaseline = 0; // 0 neutre | 1 intermédiaire | 2 avancé
    let isLearnUrl2 = false;

    // Pages /Learn/ → jamais de 🔴, plafond à intermédiaire
    for (const seg of URL_SIGNALS.learn) {
      if (url.includes(seg)) { isLearnUrl2 = true; break; }
    }

    for (const seg of URL_SIGNALS.advanced) {
      if (url.includes(seg)) { urlBaseline = 2; break; }
    }
    if (urlBaseline === 0) {
      for (const seg of URL_SIGNALS.intermediate) {
        if (url.includes(seg)) { urlBaseline = 1; break; }
      }
    }

    // ── Règle C : badge "Experimental" ou "Non-standard" dans la section ──
    if (headingEl) {
      let el = headingEl.nextElementSibling;
      let checked = 0;
      while (el && !['H2', 'H3'].includes(el.tagName) && checked < 3) {
        if (/experimental|non.standard/i.test(el.textContent)) {
          return { level: 'advanced', reason: 'Fonctionnalité expérimentale ou non-standard' };
        }
        el = el.nextElementSibling;
        checked++;
      }
    }

    // ── Règle D : profondeur dans la chaîne de prérequis ──
    // Sur les pages /Learn/, on ne scanne que le TITRE
    // Le contenu contient du vocabulaire courant (return, parameter...)
    // qui pousserait artificiellement le niveau vers l'intermédiaire
    const isLearnUrl = url.includes('/Learn') || url.includes('/learn');
    const scanTarget = isLearnUrl ? titleLower : combined;
    let maxDepth = 0;
    for (const [concept, data] of Object.entries(PREREQ_CHAIN)) {
      if (scanTarget.includes(concept.toLowerCase())) {
        if (data.depth > maxDepth) maxDepth = data.depth;
      }
    }

    // ── Règle E : complexité des blocs de code ──
    // Sur les pages /Learn/, le bonus code est désactivé —
    // les exemples pédagogiques ne reflètent pas la difficulté de la section
    const codeScore = isLearnUrl ? 0 : analyzeCodeComplexity(headingEl);
    let depthBonus = 0;
    if      (codeScore >= 24) depthBonus = 2;
    else if (codeScore >= 14) depthBonus = 1;

    // Plafonner la profondeur selon le signal URL
    let effectiveDepth = maxDepth + depthBonus;
    // Pages intermédiaires → jamais de 🔴
    if (urlBaseline === 1 && effectiveDepth > 6) effectiveDepth = 6;
    // Pages /Learn/ → plafond à intermédiaire (depth 6 max)
    // et débutant si depth naturelle <= 3
    if ((isLearnUrl || isLearnUrl2) && effectiveDepth > 6) effectiveDepth = 6;

    // ── Décision ──
    let level;
    if      (effectiveDepth >= 7) level = 'advanced';
    else if (effectiveDepth >= 4) level = 'intermediate';
    else                          level = 'beginner';



    // L'URL baseline peut élever, jamais abaisser
    if (urlBaseline === 2 && level === 'beginner')     level = 'intermediate';
    if (urlBaseline === 2 && level === 'intermediate') level = 'advanced';
    if (urlBaseline === 1 && level === 'beginner')     level = 'intermediate';

    // ── Prérequis pédagogiques ────────────────────────────────────────
    // Chaque niveau de profondeur a des prérequis OBLIGATOIRES (gras)
    // et des prérequis OPTIONNELS (normaux) qui enrichissent la compréhension.
    // Structure bilingue FR / EN.

    // ── Prérequis basés sur les concepts RÉELLEMENT détectés ──
    // Chaque concept clé déclenche ses propres prérequis spécifiques.
    // Plus précis que la PREREQ_MAP par niveau.

    const CONCEPT_TRIGGERS = {
      // Métaprogrammation → prérequis avancés
      'proxy':          { fr: { m: ['Générateurs', 'Symboles'],      o: ['WeakMap / WeakSet'] },       en: { m: ['Generators', 'Symbols'],         o: ['WeakMap / WeakSet'] } },
      'reflect':        { fr: { m: ['Générateurs', 'Symboles'],      o: [] },                          en: { m: ['Generators', 'Symbols'],         o: [] } },
      'generator':      { fr: { m: ['Promises', 'async / await'],    o: ['Closures'] },                en: { m: ['Promises', 'async / await'],     o: ['Closures'] } },
      'générateur':     { fr: { m: ['Promises', 'async / await'],    o: ['Closures'] },                en: { m: ['Promises', 'async / await'],     o: ['Closures'] } },
      'symbol':         { fr: { m: ['Prototypes'],                   o: ['POO avancée'] },             en: { m: ['Prototypes'],                    o: ['Advanced OOP'] } },
      'weakmap':        { fr: { m: ['Prototypes', 'Closures'],       o: [] },                          en: { m: ['Prototypes', 'Closures'],        o: [] } },
      // Async
      'promise':        { fr: { m: ['Callbacks', 'Fonctions'],       o: ['Closures'] },                en: { m: ['Callbacks', 'Functions'],        o: ['Closures'] } },
      'async ':         { fr: { m: ['Promises'],                     o: ['Callbacks'] },               en: { m: ['Promises'],                     o: ['Callbacks'] } },
      'await ':         { fr: { m: ['Promises'],                     o: [] },                          en: { m: ['Promises'],                     o: [] } },
      '.then(':         { fr: { m: ['Callbacks', 'Fonctions'],       o: [] },                          en: { m: ['Callbacks', 'Functions'],        o: [] } },
      'fetch(':         { fr: { m: ['Promises', 'async / await'],    o: [] },                          en: { m: ['Promises', 'async / await'],    o: [] } },
      // Prototypes & POO
      'prototype':      { fr: { m: ['Fonctions'],                    o: ['POO avancée'] },             en: { m: ['Functions'],                     o: ['Advanced OOP'] } },
      'class ':         { fr: { m: ['Fonctions', 'Objets simples'],  o: ['Closures'] },                en: { m: ['Functions', 'Basic objects'],    o: ['Closures'] } },
      'classe':         { fr: { m: ['Fonctions', 'Objets simples'],  o: ['Closures'] },                en: { m: ['Functions', 'Basic objects'],    o: ['Closures'] } },
      'extends':        { fr: { m: ['Classes'],                      o: [] },                          en: { m: ['Classes'],                       o: [] } },
      // Callbacks explicites
      'callback':       { fr: { m: ['Fonctions'],                    o: ['Closures'] },                en: { m: ['Functions'],                     o: ['Closures'] } },
      'closure':        { fr: { m: ['Fonctions', 'Portée (scope)'],  o: [] },                          en: { m: ['Functions', 'Scope'],            o: [] } },
      'fermeture':      { fr: { m: ['Fonctions', 'Portée (scope)'],  o: [] },                          en: { m: ['Functions', 'Scope'],            o: [] } },
      // Méthodes fonctionnelles
      'reduce':         { fr: { m: ['Fonctions', 'Tableaux'],        o: ['Callbacks'] },               en: { m: ['Functions', 'Arrays'],           o: ['Callbacks'] } },
      'flatmap':        { fr: { m: ['Fonctions', 'Tableaux'],        o: ['Callbacks'] },               en: { m: ['Functions', 'Arrays'],           o: ['Callbacks'] } },
      'foreach':        { fr: { m: ['Fonctions', 'Tableaux'],        o: [] },                          en: { m: ['Functions', 'Arrays'],           o: [] } },
      'map(':           { fr: { m: ['Fonctions', 'Tableaux'],        o: [] },                          en: { m: ['Functions', 'Arrays'],           o: [] } },
      'filter':         { fr: { m: ['Fonctions', 'Tableaux'],        o: [] },                          en: { m: ['Functions', 'Arrays'],           o: [] } },
      // Modules & erreurs
      'import ':        { fr: { m: ['Fonctions'],                    o: [] },                          en: { m: ['Functions'],                     o: [] } },
      'export ':        { fr: { m: ['Fonctions'],                    o: [] },                          en: { m: ['Functions'],                     o: [] } },
      'try ':           { fr: { m: ['Fonctions'],                    o: [] },                          en: { m: ['Functions'],                     o: [] } },
      'catch ':         { fr: { m: ['Fonctions'],                    o: [] },                          en: { m: ['Functions'],                     o: [] } },
      // DOM
      'addeventlistener': { fr: { m: ['Fonctions', 'DOM et événements'], o: ['Callbacks'] },           en: { m: ['Functions', 'DOM & events'],     o: ['Callbacks'] } },
      'queryselector':  { fr: { m: ['Fonctions'],                    o: ['DOM et événements'] },       en: { m: ['Functions'],                     o: ['DOM & events'] } },
      // Itération et structures de données
      'map ':           { fr: { m: ['Tableaux', 'Fonctions'],        o: [] },                          en: { m: ['Arrays', 'Functions'],           o: [] } },
      'set ':           { fr: { m: ['Tableaux', 'Fonctions'],        o: [] },                          en: { m: ['Arrays', 'Functions'],           o: [] } },
      'nodelist':       { fr: { m: ['Fonctions', 'DOM et événements'], o: [] },                        en: { m: ['Functions', 'DOM & events'],     o: [] } },
      'iterating over': { fr: { m: ['Tableaux', 'Boucles'],          o: [] },                          en: { m: ['Arrays', 'Loops'],               o: [] } },
      'early exit':     { fr: { m: ['Boucles'],                      o: [] },                          en: { m: ['Loops'],                         o: [] } },
      'early exiting':  { fr: { m: ['Boucles'],                      o: [] },                          en: { m: ['Loops'],                         o: [] } },

      'for...of':       { fr: { m: ['Boucles', 'Tableaux'],          o: [] },                          en: { m: ['Loops', 'Arrays'],               o: [] } },
      'for...in':       { fr: { m: ['Boucles', 'Objets simples'],    o: [] },                          en: { m: ['Loops', 'Basic objects'],        o: [] } },
      'cleanup':        { fr: { m: ['Fonctions'],                    o: [] },                          en: { m: ['Functions'],                     o: [] } },
      'resource':       { fr: { m: ['Fonctions'],                    o: [] },                          en: { m: ['Functions'],                     o: [] } },
      'rest propert':   { fr: { m: ['Tableaux', 'Objets simples'],   o: [] },                          en: { m: ['Arrays', 'Basic objects'],       o: [] } },
      'rest element':   { fr: { m: ['Tableaux'],                     o: [] },                          en: { m: ['Arrays'],                        o: [] } },
      'arguments object': { fr: { m: ['Fonctions'],                  o: [] },                          en: { m: ['Functions'],                     o: [] } },
      'user-defined':   { fr: { m: ['Fonctions', 'Itérateurs'],      o: [] },                          en: { m: ['Functions', 'Iterators'],        o: [] } },
      // Méthodes basiques → prérequis légers
      'sort(':          { fr: { m: ['Tableaux'],                     o: ['Fonctions'] },               en: { m: ['Arrays'],                        o: ['Functions'] } },
      'splice':         { fr: { m: ['Tableaux'],                     o: [] },                          en: { m: ['Arrays'],                        o: [] } },
      'slice':          { fr: { m: ['Tableaux'],                     o: [] },                          en: { m: ['Arrays'],                        o: [] } },
      'push':           { fr: { m: ['Tableaux'],                     o: [] },                          en: { m: ['Arrays'],                        o: [] } },
      'pop(':           { fr: { m: ['Tableaux'],                     o: [] },                          en: { m: ['Arrays'],                        o: [] } },
      'unshift':        { fr: { m: ['Tableaux'],                     o: [] },                          en: { m: ['Arrays'],                        o: [] } },
      'shift(':         { fr: { m: ['Tableaux'],                     o: [] },                          en: { m: ['Arrays'],                        o: [] } },
      'join(':          { fr: { m: ['Tableaux'],                     o: [] },                          en: { m: ['Arrays'],                        o: [] } },
      'concat':         { fr: { m: ['Tableaux'],                     o: [] },                          en: { m: ['Arrays'],                        o: [] } },
      'array-like':     { fr: { m: ['Tableaux', 'Fonctions'],        o: ['Objets simples'] },          en: { m: ['Arrays', 'Functions'],           o: ['Basic objects'] } },
      'array destructuring': { fr: { m: ['Tableaux'],               o: [] },                          en: { m: ['Arrays'],                        o: [] } },
      'object destructuring': { fr: { m: ['Objets simples'],        o: [] },                          en: { m: ['Basic objects'],                 o: [] } },
      'binding and':    { fr: { m: ['Variables'],                    o: [] },                          en: { m: ['Variables'],                     o: [] } },
      'default value':  { fr: { m: ['Variables'],                    o: [] },                          en: { m: ['Variables'],                     o: [] } },
      'swapping':       { fr: { m: ['Variables'],                    o: [] },                          en: { m: ['Variables'],                     o: [] } },
      'function':       { fr: { m: ['Variables'],                    o: ['Portée (scope)'] },          en: { m: ['Variables'],                     o: ['Scope'] } },
      'fonction':       { fr: { m: ['Variables'],                    o: ['Portée (scope)'] },          en: { m: ['Variables'],                     o: ['Scope'] } },
      'array':          { fr: { m: ['Variables', 'Boucles'],         o: [] },                          en: { m: ['Variables', 'Loops'],            o: [] } },
      'tableau':        { fr: { m: ['Variables', 'Boucles'],         o: [] },                          en: { m: ['Variables', 'Loops'],            o: [] } },
      'object':         { fr: { m: ['Variables'],                    o: [] },                          en: { m: ['Variables'],                     o: [] } },
      'objet':          { fr: { m: ['Variables'],                    o: [] },                          en: { m: ['Variables'],                     o: [] } },
    };

    // Collecter les prérequis à partir des concepts détectés
    let prerequisite = null;
    if (true) { // Toujours calculer les prérequis dès qu'un niveau est attribué
      const mandatorySet = new Set();
      const optionalSet  = new Set();
      let foundTrigger   = false;

      for (const [concept, triggers] of Object.entries(CONCEPT_TRIGGERS)) {
        if (scanTarget.includes(concept.toLowerCase())) {
          foundTrigger = true;
          const lang = isFrench ? triggers.fr : triggers.en;
          lang.m.forEach(p => mandatorySet.add(p));
          lang.o.forEach(p => optionalSet.add(p));
        }
      }

      // Retirer de optionals ce qui est déjà dans mandatory
      mandatorySet.forEach(p => optionalSet.delete(p));

      // Retirer 'Variables' de mandatory si d'autres prérequis plus avancés sont présents
      // Variables est implicite dès qu'on sait faire des fonctions ou travailler avec des tableaux
      const advancedPrereqs = ['Functions', 'Arrays', 'Callbacks', 'Promises', 'Classes',
        'Closures', 'DOM & events', 'Loops', 'Fonctions', 'Tableaux', 'Callbacks',
        'Promesses', 'Classes', 'Fermetures', 'DOM et événements', 'Boucles'];
      const hasAdvanced = [...mandatorySet].some(p => advancedPrereqs.includes(p));
      if (hasAdvanced) {
        mandatorySet.delete('Variables');
        mandatorySet.delete('Variable');
      }

      if (foundTrigger && (mandatorySet.size > 0 || optionalSet.size > 0)) {
        prerequisite = {
          mandatory: [...mandatorySet].slice(0, 4),
          optional:  [...optionalSet].slice(0, 3),
        };
      } else if (level !== 'beginner' || effectiveDepth >= 1) {
        // Fallback minimal — toujours au moins Variables
        prerequisite = { mandatory: ['Variables'], optional: [] };
      }
    }

    return {
      level,
      reason:      `depth:${maxDepth}+${depthBonus} | url:${urlBaseline} | code:${codeScore}`,
      prerequisite,
    };
  }

  return { classify };
})();
