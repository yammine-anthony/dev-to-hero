// ═══════════════════════════════════════════════════════════════════
//  Dev to Hero — Liste unique des prérequis
// ═══════════════════════════════════════════════════════════════════
//
// Une ligne par prérequis, dans l'ordre d'apprentissage conseillé :
//   id      : numéro utilisé dans page-data.js (les données stockent ce
//             numéro au lieu du nom, pour alléger le fichier)
//   name    : nom affiché
//   rank    : difficulté. Le niveau d'une section dépend du prérequis
//             le plus difficile (voir computeLevel dans mappings.js)
//   mdn     : page MDN, sans la langue (ajoutée selon la page visitée)
//   jsinfo  : page javascript.info
//   devdocs : page DevDocs, ou adresse MDN complète si DevDocs n'a pas l'équivalent
//
// Chargé avant mappings.js, content.js et devdocs.js (voir manifest.json).

const PREREQUISITES = [

  // ── JavaScript : rang 1 (bases) à 9 (expert) ──
  { id: 1, name: 'Variables', rank: 1, mdn: '/docs/Learn_web_development/Core/Scripting/Variables', jsinfo: '/variables', devdocs: '/javascript/statements/var' },
  { id: 2, name: 'Primitive Types', rank: 1, mdn: '/docs/Web/JavaScript/Guide/Data_structures#primitive_values', devdocs: '/javascript/global_objects/string' },
  { id: 3, name: 'Operators', rank: 2, mdn: '/docs/Web/JavaScript/Guide/Expressions_and_operators', devdocs: '/javascript/operators/operator_precedence' },
  { id: 4, name: 'Conditions', rank: 2, mdn: '/docs/Learn_web_development/Core/Scripting/Conditionals', jsinfo: '/ifelse', devdocs: '/javascript/statements/if...else' },
  { id: 5, name: 'Arrays', rank: 2, mdn: '/docs/Learn_web_development/Core/Scripting/Arrays', jsinfo: '/array', devdocs: '/javascript/global_objects/array' },
  { id: 6, name: 'Basic Objects', rank: 2, mdn: '/docs/Web/JavaScript/Guide/Working_with_objects', jsinfo: '/object', devdocs: '/javascript/global_objects/object' },
  { id: 7, name: 'Number', rank: 2, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/Number', devdocs: '/javascript/global_objects/number' },
  { id: 8, name: 'Math', rank: 2, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/Math', devdocs: '/javascript/global_objects/math' },
  { id: 9, name: 'Template Literals', rank: 3, mdn: '/docs/Web/JavaScript/Reference/Template_literals', devdocs: '/javascript/template_literals' },
  { id: 10, name: 'Type Coercion', rank: 3, mdn: '/docs/Web/JavaScript/Guide/Data_structures#type_coercion', devdocs: '/javascript/global_objects/number' },
  { id: 11, name: 'Loops', rank: 3, mdn: '/docs/Learn_web_development/Core/Scripting/Loops', jsinfo: '/while-for', devdocs: '/javascript/statements/for' },
  { id: 12, name: 'Functions', rank: 3, mdn: '/docs/Learn_web_development/Core/Scripting/Functions', jsinfo: '/function-basics', devdocs: '/javascript/functions' },
  { id: 13, name: 'Date', rank: 3, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/Date', devdocs: '/javascript/global_objects/date' },
  { id: 14, name: 'String Methods', rank: 4, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/String', devdocs: '/javascript/global_objects/string' },
  { id: 15, name: 'Array Methods Basic', rank: 4, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/Array', devdocs: '/javascript/global_objects/array' },
  { id: 16, name: 'Spread / Rest', rank: 4, mdn: '/docs/Web/JavaScript/Reference/Operators/Spread_syntax', devdocs: '/javascript/operators/spread_syntax' },
  { id: 17, name: 'JSON', rank: 4, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/JSON', devdocs: '/javascript/global_objects/json' },
  { id: 18, name: 'BigInt', rank: 4, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/BigInt', devdocs: '/javascript/global_objects/bigint' },
  { id: 19, name: 'Map', rank: 4, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/Map', devdocs: '/javascript/global_objects/map' },
  { id: 20, name: 'Set', rank: 4, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/Set', devdocs: '/javascript/global_objects/set' },
  { id: 21, name: 'this', rank: 5, mdn: '/docs/Web/JavaScript/Reference/Operators/this', devdocs: '/javascript/operators/this' },
  { id: 22, name: 'Scope', rank: 5, mdn: '/docs/Web/JavaScript/Guide/Functions#function_scopes_and_closures', jsinfo: '/closure', devdocs: '/javascript/statements/let' },
  { id: 23, name: 'Destructuring', rank: 5, mdn: '/docs/Web/JavaScript/Reference/Operators/Destructuring', devdocs: '/javascript/operators/destructuring' },
  { id: 24, name: 'Error Handling', rank: 5, mdn: '/docs/Web/JavaScript/Guide/Control_flow_and_error_handling', devdocs: '/javascript/statements/try...catch' },
  { id: 25, name: 'DOM & Events', rank: 5, mdn: '/docs/Learn_web_development/Core/Scripting/DOM_scripting', devdocs: 'https://developer.mozilla.org/docs/Web/API/Document_Object_Model' },
  { id: 26, name: 'Intl', rank: 5, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/Intl', devdocs: '/javascript/global_objects/intl' },
  { id: 27, name: 'Callbacks', rank: 6, mdn: '/docs/Learn_web_development/Extensions/Async_JS/Introducing', jsinfo: '/callbacks', devdocs: '/javascript/global_objects/function' },
  { id: 28, name: 'Closures', rank: 6, mdn: '/docs/Web/JavaScript/Guide/Closures', jsinfo: '/closure', devdocs: 'https://developer.mozilla.org/docs/Web/JavaScript/Closures' },
  { id: 29, name: 'Higher Order Functions', rank: 6, mdn: '/docs/Web/JavaScript/Guide/Functions', devdocs: '/javascript/global_objects/function' },
  { id: 30, name: 'Array Methods Advanced', rank: 6, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/Array', devdocs: '/javascript/global_objects/array' },
  { id: 31, name: 'Modules', rank: 6, mdn: '/docs/Web/JavaScript/Guide/Modules', jsinfo: '/modules-intro', devdocs: '/javascript/statements/import' },
  { id: 32, name: 'Classes', rank: 6, mdn: '/docs/Web/JavaScript/Guide/Using_classes', jsinfo: '/classes', devdocs: '/javascript/classes' },
  { id: 33, name: 'Promises', rank: 6, mdn: '/docs/Web/JavaScript/Guide/Using_promises', jsinfo: '/promise-basics', devdocs: '/javascript/global_objects/promise' },
  { id: 34, name: 'async / await', rank: 6, mdn: '/docs/Web/JavaScript/Reference/Statements/async_function', jsinfo: '/async-await', devdocs: '/javascript/statements/async_function' },
  { id: 35, name: 'Prototypes', rank: 7, mdn: '/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain', jsinfo: '/prototype-inheritance', devdocs: '/javascript/global_objects/object/getprototypeof' },
  { id: 36, name: 'Regular Expressions', rank: 7, mdn: '/docs/Web/JavaScript/Guide/Regular_expressions', devdocs: '/javascript/regular_expressions' },
  { id: 37, name: 'Recursion', rank: 7, mdn: '/docs/Web/JavaScript/Guide/Functions#recursion', devdocs: '/javascript/functions' },
  { id: 38, name: 'Iterators', rank: 7, mdn: '/docs/Web/JavaScript/Guide/Iterators_and_generators', devdocs: '/javascript/global_objects/iterator' },
  { id: 39, name: 'Generators', rank: 8, mdn: '/docs/Web/JavaScript/Guide/Iterators_and_generators', jsinfo: '/generators', devdocs: '/javascript/global_objects/generator' },
  { id: 40, name: 'Symbols', rank: 8, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/Symbol', devdocs: '/javascript/global_objects/symbol' },
  { id: 41, name: 'Event Loop', rank: 8, mdn: '/docs/Web/JavaScript/Event_loop', devdocs: '/javascript/execution_model' },
  { id: 42, name: 'Proxy / Reflect', rank: 8, mdn: '/docs/Web/JavaScript/Guide/Meta_programming', devdocs: '/javascript/global_objects/proxy' },
  { id: 43, name: 'WeakMap / WeakSet', rank: 9, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/WeakMap', devdocs: '/javascript/global_objects/weakmap' },
  { id: 44, name: 'Memory Management', rank: 9, mdn: '/docs/Web/JavaScript/Guide/Memory_management', devdocs: 'https://developer.mozilla.org/docs/Web/JavaScript/Memory_management' },
  { id: 45, name: 'Advanced OOP', rank: 9, mdn: '/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain', devdocs: '/javascript/classes' },
  { id: 46, name: 'Atomics', rank: 9, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/Atomics', devdocs: '/javascript/global_objects/atomics' },
  { id: 47, name: 'ArrayBuffer', rank: 9, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer', devdocs: '/javascript/global_objects/arraybuffer' },
  { id: 48, name: 'SharedArrayBuffer', rank: 9, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer', devdocs: '/javascript/global_objects/sharedarraybuffer' },
  { id: 49, name: 'FinalizationRegistry', rank: 9, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry' },
  { id: 50, name: 'DisposableStack', rank: 9, mdn: '/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack' },

  // ── CSS : rang 101 à 105 ──
  { id: 51, name: 'Selectors', rank: 101, devdocs: '/css/css_selectors' },
  { id: 52, name: 'Box Model', rank: 101, devdocs: '/css/css_box_model' },
  { id: 53, name: 'Colors & Units', rank: 101, devdocs: '/css/css_colors' },
  { id: 54, name: 'Typography', rank: 101, devdocs: '/css/font' },
  { id: 55, name: 'Display', rank: 102, devdocs: '/css/display' },
  { id: 56, name: 'Positioning', rank: 102, devdocs: '/css/position' },
  { id: 57, name: 'Backgrounds', rank: 102, devdocs: '/css/background' },
  { id: 58, name: 'Borders', rank: 102, devdocs: '/css/border' },
  { id: 59, name: 'Flexbox', rank: 103, devdocs: '/css/css_flexible_box_layout' },
  { id: 60, name: 'Grid', rank: 103, devdocs: '/css/css_grid_layout' },
  { id: 61, name: 'Media Queries', rank: 103, devdocs: '/css/css_media_queries' },
  { id: 62, name: 'Custom Properties', rank: 103, devdocs: '/css/--*' },
  { id: 63, name: 'Transitions', rank: 104, devdocs: '/css/css_transitions' },
  { id: 64, name: 'Animations', rank: 104, devdocs: '/css/css_animations' },
  { id: 65, name: 'Transforms', rank: 104, devdocs: '/css/css_transforms' },
  { id: 66, name: 'Pseudo-classes & Pseudo-elements', rank: 104, devdocs: '/css/pseudo-classes' },
  { id: 67, name: 'CSS Functions', rank: 105, devdocs: '/css/css_values_and_units' },
  { id: 68, name: 'Cascade & Specificity', rank: 105, devdocs: '/css/css_cascade' },
  { id: 69, name: 'At-rules', rank: 105, devdocs: '/css/css_syntax/at-rule' },
  { id: 70, name: 'Filter & Blend Modes', rank: 105, devdocs: '/css/css_filter_effects' },

  // ── React (pages React de DevDocs) : rang 201 à 206 ──
  { id: 71, name: 'JSX', rank: 201, devdocs: '/react/learn/writing-markup-with-jsx' },
  { id: 72, name: 'Components', rank: 201, devdocs: '/react/learn/your-first-component' },
  { id: 73, name: 'Props', rank: 201, devdocs: '/react/learn/passing-props-to-a-component' },
  { id: 74, name: 'Events', rank: 201, devdocs: '/react/learn/responding-to-events' },
  { id: 75, name: 'State', rank: 202, devdocs: '/react/learn/state-a-components-memory' },
  { id: 76, name: 'Lists & Keys', rank: 202, devdocs: '/react/learn/rendering-lists' },
  { id: 77, name: 'Conditional Rendering', rank: 202, devdocs: '/react/learn/conditional-rendering' },
  { id: 78, name: 'Refs', rank: 202, devdocs: '/react/reference/react/useref' },
  { id: 79, name: 'Hooks', rank: 205, devdocs: '/react/reference/react/hooks' },
  { id: 80, name: 'Context', rank: 205, devdocs: '/react/reference/react/createcontext' },
  { id: 81, name: 'Reducers', rank: 205, devdocs: '/react/reference/react/usereducer' },
  { id: 82, name: 'Effects', rank: 205, devdocs: '/react/reference/react/useeffect' },
  { id: 83, name: 'Custom Hooks', rank: 206, devdocs: '/react/learn/reusing-logic-with-custom-hooks' },
  { id: 84, name: 'Performance', rank: 206, devdocs: '/react/reference/react/memo' },
  { id: 85, name: 'Suspense', rank: 206, devdocs: '/react/reference/react/suspense' },
  { id: 86, name: 'Portals', rank: 206, devdocs: '/react/reference/react-dom/createportal' },
  { id: 87, name: 'Transitions (React)', rank: 206, devdocs: '/react/reference/react/usetransition' },
];

// Retrouve un prérequis par son numéro (page-data.js) ou par son nom.
// Les majuscules ne comptent pas : « This » et « this » désignent le même.
function findPrerequisite(idOrName) {
  if (typeof idOrName === 'number') {
    return PREREQUISITES.find((p) => p.id === idOrName);
  }
  const name = String(idOrName).toLowerCase();
  return PREREQUISITES.find((p) => p.name.toLowerCase() === name);
}

// Nom d'un prérequis. page-data.js contient surtout des numéros, parfois des noms.
function decodePrereq(idOrName) {
  if (typeof idOrName !== 'number') return idOrName;
  const prereq = findPrerequisite(idOrName);
  return prereq ? prereq.name : String(idOrName);
}

// Rang d'un prérequis ; 99 s'il est inconnu, pour le ranger en fin de liste.
function prereqRank(name) {
  const prereq = findPrerequisite(name);
  return prereq ? prereq.rank : 99;
}

// Parcours d'apprentissage du JavaScript (rangs 1 à 9), dans l'ordre de la liste.
// Sert à proposer la lecture suivante.
const JS_LEARNING_PATH = PREREQUISITES.filter((p) => p.rank <= 9);

// Clé d'un prérequis dans le stockage du navigateur (progression de l'utilisateur).
// Ne pas modifier ce format : les progressions déjà enregistrées seraient perdues.
function prereqStorageKey(name) {
  return name.toLowerCase().replace(/\s+/g, '_');
}

// Ancien format de clé de DevDocs, sans la ponctuation (« spread__rest »).
// Encore lu, pour ne pas perdre ce que l'utilisateur avait coché sur DevDocs.
function legacyDevdocsKey(name) {
  return prereqStorageKey(name).replace(/[^a-z0-9_]/g, '');
}

// État d'un prérequis pour l'utilisateur : 0 non vu, 1 abordé, 2 maîtrisé.
// « mastered » est l'objet masteredPrereqs du stockage.
function readPrereqState(mastered, name) {
  let value = mastered[prereqStorageKey(name)];
  if (value === undefined) value = mastered[legacyDevdocsKey(name)];
  if (value === 2 || value === true) return 2; // true : ancien format, simple case cochée
  if (value === 1) return 1;
  return 0;
}
