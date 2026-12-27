#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════
//  Dev to Hero — Générateur de mappings MDN
//  Utilisation : node generate-mappings.js
//
//  Ce script :
//  1. Fetch les sources Markdown de toutes les pages JS MDN via GitHub API
//  2. Extrait les vrais titres h2/h3
//  3. Assigne les prérequis via des règles de détection par mots-clés
//  4. Génère le nouveau contenu de mappings.js
// ═══════════════════════════════════════════════════════════════════

const fs    = require('fs');
const path  = require('path');

// ── Niveau minimum forcé par page ────────────────────────────────
// Certains concepts sont intrinsèquement avancés quelle que soit
// la section — on force les prérequis minimum pour toute la page.
const PAGE_LEVEL_OVERRIDE = {
  // Format : { m: [...mandatory], o: [...optional], force: 'advanced'|'intermediate' }
  // 'force' écrase le niveau calculé par computeLevel()

  // 🔴 Avancé forcé
  'regexp':              { m: ['Functions', 'Closures'], o: [], force: 'advanced' },
  'regular_expressions': { m: ['Functions', 'Closures'], o: [], force: 'advanced' },
  'proxy':               { m: ['Prototypes', 'Closures'], o: [], force: 'advanced' },
  'reflect':             { m: ['Prototypes', 'Closures'], o: [], force: 'advanced' },
  'generator':           { m: ['Iterators', 'Generators'], o: [], force: 'advanced' },
  'generatorfunction':   { m: ['Iterators', 'Generators'], o: [], force: 'advanced' },
  'iterator':            { m: ['Iterators'], o: ['Generators'], force: 'advanced' },
  'weakmap':             { m: ['Prototypes', 'Closures'], o: [], force: 'advanced' },
  'weakset':             { m: ['Prototypes', 'Closures'], o: [], force: 'advanced' },
  'weakref':             { m: ['Prototypes', 'Closures'], o: [], force: 'advanced' },
  'sharedarraybuffer':   { m: ['Prototypes', 'Generators'], o: [], force: 'advanced' },
  'atomics':             { m: ['Prototypes', 'Generators'], o: [], force: 'advanced' },
  'symbol':              { m: ['Prototypes'], o: ['Advanced OOP'], force: 'advanced' },
  'finalizationregistry':{ m: ['Prototypes', 'Closures'], o: [], force: 'advanced' },
  // 🟡 Intermédiaire forcé
  'promise':             { m: ['Callbacks', 'Functions'], o: ['Closures'], force: 'intermediate' },
  'async_function':      { m: ['Promises', 'async / await'], o: [], force: 'intermediate' },
  'map':                 { m: ['Basic Objects', 'Functions'], o: [], force: 'intermediate' },
  'set':                 { m: ['Basic Objects', 'Functions'], o: [], force: 'intermediate' },
  'date':                { m: ['Basic Objects', 'Functions'], o: [], force: 'intermediate' },
  'error':               { m: ['Error Handling'], o: ['Functions'], force: 'intermediate' },
  'evalerror':           { m: ['Error Handling'], o: [], force: 'intermediate' },
  'rangeerror':          { m: ['Error Handling'], o: [], force: 'intermediate' },
  'referenceerror':      { m: ['Error Handling'], o: [], force: 'intermediate' },
  'syntaxerror':         { m: ['Error Handling'], o: [], force: 'intermediate' },
  'typeerror':           { m: ['Error Handling'], o: [], force: 'intermediate' },
  'urierror':            { m: ['Error Handling'], o: [], force: 'intermediate' },
  'closures':            { m: ['Functions', 'Scope'], o: [], force: 'intermediate' },
  'classes':             { m: ['Functions', 'Basic Objects'], o: ['Prototypes'], force: 'intermediate' },
};

// ── Liste des pages à couvrir ──────────────────────────────────────
const PAGES = [
  // Statements
  'web/javascript/reference/statements/var',
  'web/javascript/reference/statements/let',
  'web/javascript/reference/statements/const',
  'web/javascript/reference/statements/if...else',
  'web/javascript/reference/statements/switch',
  'web/javascript/reference/statements/for',
  'web/javascript/reference/statements/while',
  'web/javascript/reference/statements/do...while',
  'web/javascript/reference/statements/for...of',
  'web/javascript/reference/statements/for...in',
  'web/javascript/reference/statements/try...catch',
  'web/javascript/reference/statements/throw',
  'web/javascript/reference/statements/break',
  'web/javascript/reference/statements/continue',
  'web/javascript/reference/statements/return',
  'web/javascript/reference/statements/function',
  'web/javascript/reference/statements/class',
  'web/javascript/reference/statements/import',
  'web/javascript/reference/statements/export',
  'web/javascript/reference/statements/async_function',
  'web/javascript/reference/statements/function_star_',
  'web/javascript/reference/statements/for-await...of',
  'web/javascript/reference/statements/debugger',
  'web/javascript/reference/statements/label',
  // Operators
  'web/javascript/reference/operators/typeof',
  'web/javascript/reference/operators/instanceof',
  'web/javascript/reference/operators/in',
  'web/javascript/reference/operators/delete',
  'web/javascript/reference/operators/void',
  'web/javascript/reference/operators/conditional_operator',
  'web/javascript/reference/operators/nullish_coalescing',
  'web/javascript/reference/operators/optional_chaining',
  'web/javascript/reference/operators/spread_syntax',
  'web/javascript/reference/operators/destructuring',
  'web/javascript/reference/operators/assignment',
  // arithmetic_operators — pas de page dédiée sur MDN (opérateurs séparés)
  // comparison_operators — pas de page dédiée sur MDN
  'web/javascript/reference/operators/logical_and',
  'web/javascript/reference/operators/logical_or',
  'web/javascript/reference/operators/logical_not',
  'web/javascript/reference/operators/object_initializer',
  'web/javascript/reference/operators/function',
  // Functions
  'web/javascript/reference/functions/arrow_functions',
  'web/javascript/reference/functions/default_parameters',
  'web/javascript/reference/functions/rest_parameters',
  'web/javascript/reference/functions/arguments',
  'web/javascript/reference/functions/get',
  'web/javascript/reference/functions/set',
  // Array methods
  'web/javascript/reference/global_objects/array',
  'web/javascript/reference/global_objects/array/push',
  'web/javascript/reference/global_objects/array/pop',
  'web/javascript/reference/global_objects/array/shift',
  'web/javascript/reference/global_objects/array/unshift',
  'web/javascript/reference/global_objects/array/indexof',
  'web/javascript/reference/global_objects/array/includes',
  'web/javascript/reference/global_objects/array/join',
  'web/javascript/reference/global_objects/array/concat',
  'web/javascript/reference/global_objects/array/slice',
  'web/javascript/reference/global_objects/array/splice',
  'web/javascript/reference/global_objects/array/reverse',
  'web/javascript/reference/global_objects/array/length',
  'web/javascript/reference/global_objects/array/isarray',
  'web/javascript/reference/global_objects/array/from',
  'web/javascript/reference/global_objects/array/tostring',
  'web/javascript/reference/global_objects/array/foreach',
  'web/javascript/reference/global_objects/array/map',
  'web/javascript/reference/global_objects/array/filter',
  'web/javascript/reference/global_objects/array/find',
  'web/javascript/reference/global_objects/array/findindex',
  'web/javascript/reference/global_objects/array/some',
  'web/javascript/reference/global_objects/array/every',
  'web/javascript/reference/global_objects/array/sort',
  'web/javascript/reference/global_objects/array/reduce',
  'web/javascript/reference/global_objects/array/flat',
  'web/javascript/reference/global_objects/array/flatmap',
  'web/javascript/reference/global_objects/array/keys',
  'web/javascript/reference/global_objects/array/values',
  'web/javascript/reference/global_objects/array/entries',
  'web/javascript/reference/global_objects/array/at',
  'web/javascript/reference/global_objects/array/fill',
  'web/javascript/reference/global_objects/array/copywithin',
  'web/javascript/reference/global_objects/array/lastindexof',
  'web/javascript/reference/global_objects/array/of',
  // String methods
  'web/javascript/reference/global_objects/string',
  'web/javascript/reference/global_objects/string/length',
  'web/javascript/reference/global_objects/string/indexof',
  'web/javascript/reference/global_objects/string/includes',
  'web/javascript/reference/global_objects/string/slice',
  'web/javascript/reference/global_objects/string/substring',
  'web/javascript/reference/global_objects/string/touppercase',
  'web/javascript/reference/global_objects/string/tolowercase',
  'web/javascript/reference/global_objects/string/trim',
  'web/javascript/reference/global_objects/string/split',
  'web/javascript/reference/global_objects/string/replace',
  'web/javascript/reference/global_objects/string/replaceall',
  'web/javascript/reference/global_objects/string/startswith',
  'web/javascript/reference/global_objects/string/endswith',
  'web/javascript/reference/global_objects/string/charat',
  'web/javascript/reference/global_objects/string/repeat',
  'web/javascript/reference/global_objects/string/padstart',
  'web/javascript/reference/global_objects/string/padend',
  'web/javascript/reference/global_objects/string/at',
  'web/javascript/reference/global_objects/string/match',
  'web/javascript/reference/global_objects/string/matchall',
  'web/javascript/reference/global_objects/string/search',
  'web/javascript/reference/global_objects/string/concat',
  'web/javascript/reference/global_objects/string/charcodeat',
  'web/javascript/reference/global_objects/string/fromcharcode',
  // Object methods
  'web/javascript/reference/global_objects/object',
  'web/javascript/reference/global_objects/object/keys',
  'web/javascript/reference/global_objects/object/values',
  'web/javascript/reference/global_objects/object/entries',
  'web/javascript/reference/global_objects/object/assign',
  'web/javascript/reference/global_objects/object/create',
  'web/javascript/reference/global_objects/object/freeze',
  'web/javascript/reference/global_objects/object/hasown',
  'web/javascript/reference/global_objects/object/fromentries',
  'web/javascript/reference/operators/object_initializer',
  // Number
  'web/javascript/reference/global_objects/number',
  'web/javascript/reference/global_objects/number/isinteger',
  'web/javascript/reference/global_objects/number/isnan',
  'web/javascript/reference/global_objects/number/parsefloat',
  'web/javascript/reference/global_objects/number/parseint',
  'web/javascript/reference/global_objects/number/tofixed',
  'web/javascript/reference/global_objects/parsefloat',
  'web/javascript/reference/global_objects/parseint',
  'web/javascript/reference/global_objects/isnan',
  'web/javascript/reference/global_objects/isfinite',
  // Boolean
  'web/javascript/reference/global_objects/boolean',
  // Math
  'web/javascript/reference/global_objects/math',
  'web/javascript/reference/global_objects/math/abs',
  'web/javascript/reference/global_objects/math/ceil',
  'web/javascript/reference/global_objects/math/floor',
  'web/javascript/reference/global_objects/math/round',
  'web/javascript/reference/global_objects/math/max',
  'web/javascript/reference/global_objects/math/min',
  'web/javascript/reference/global_objects/math/random',
  'web/javascript/reference/global_objects/math/sqrt',
  'web/javascript/reference/global_objects/math/pow',
  // JSON
  'web/javascript/reference/global_objects/json',
  'web/javascript/reference/global_objects/json/parse',
  'web/javascript/reference/global_objects/json/stringify',
  // Error
  'web/javascript/reference/global_objects/error',
  // Async
  'web/javascript/reference/global_objects/promise',
  'web/javascript/reference/global_objects/promise/then',
  'web/javascript/reference/global_objects/promise/catch',
  'web/javascript/reference/global_objects/promise/finally',
  'web/javascript/reference/global_objects/promise/all',
  'web/javascript/reference/global_objects/promise/allsettled',
  'web/javascript/reference/global_objects/promise/race',
  'web/javascript/reference/global_objects/promise/any',
  // Map & Set
  'web/javascript/reference/global_objects/map',
  'web/javascript/reference/global_objects/set',
  // Classes
  'web/javascript/reference/classes',
  // Closures & Scope
  'web/javascript/guide/closures',
  // Misc
  'web/api/console',
  'web/api/window/settimeout',
  'web/api/window/setinterval',
  'web/javascript/reference/global_objects/symbol',
  // ── Pages manquantes identifiées par check-coverage.js ──
  // Statements manquants
  'web/javascript/reference/statements/async_function_star_',
  'web/javascript/reference/statements/await_using',
  'web/javascript/reference/statements/block',
  'web/javascript/reference/statements/empty',
  'web/javascript/reference/statements/expression_statement',
  'web/javascript/reference/statements/using',
  'web/javascript/reference/statements/with',
  'web/javascript/reference/statements/strict_mode',
  // Operators manquants
  'web/javascript/reference/operators/addition',
  'web/javascript/reference/operators/subtraction',
  'web/javascript/reference/operators/multiplication',
  'web/javascript/reference/operators/division',
  'web/javascript/reference/operators/remainder',
  'web/javascript/reference/operators/exponentiation',
  'web/javascript/reference/operators/increment',
  'web/javascript/reference/operators/decrement',
  'web/javascript/reference/operators/unary_negation',
  'web/javascript/reference/operators/unary_plus',
  'web/javascript/reference/operators/equality',
  'web/javascript/reference/operators/inequality',
  'web/javascript/reference/operators/strict_equality',
  'web/javascript/reference/operators/strict_inequality',
  'web/javascript/reference/operators/greater_than',
  'web/javascript/reference/operators/greater_than_or_equal',
  'web/javascript/reference/operators/less_than',
  'web/javascript/reference/operators/less_than_or_equal',
  'web/javascript/reference/operators/logical_and_assignment',
  'web/javascript/reference/operators/logical_or_assignment',
  'web/javascript/reference/operators/nullish_coalescing_assignment',
  'web/javascript/reference/operators/bitwise_and',
  'web/javascript/reference/operators/bitwise_or',
  'web/javascript/reference/operators/bitwise_not',
  'web/javascript/reference/operators/bitwise_xor',
  'web/javascript/reference/operators/left_shift',
  'web/javascript/reference/operators/right_shift',
  'web/javascript/reference/operators/unsigned_right_shift',
  'web/javascript/reference/operators/addition_assignment',
  'web/javascript/reference/operators/subtraction_assignment',
  'web/javascript/reference/operators/multiplication_assignment',
  'web/javascript/reference/operators/division_assignment',
  'web/javascript/reference/operators/remainder_assignment',
  'web/javascript/reference/operators/exponentiation_assignment',
  'web/javascript/reference/operators/left_shift_assignment',
  'web/javascript/reference/operators/right_shift_assignment',
  'web/javascript/reference/operators/unsigned_right_shift_assignment',
  'web/javascript/reference/operators/bitwise_and_assignment',
  'web/javascript/reference/operators/bitwise_or_assignment',
  'web/javascript/reference/operators/bitwise_xor_assignment',
  'web/javascript/reference/operators/property_accessors',
  'web/javascript/reference/operators/new',
  'web/javascript/reference/operators/new.target',
  'web/javascript/reference/operators/this',
  'web/javascript/reference/operators/super',
  'web/javascript/reference/operators/await',
  'web/javascript/reference/operators/yield',
  'web/javascript/reference/operators/yield_star_',
  'web/javascript/reference/operators/async_function',
  'web/javascript/reference/operators/async_function_star_',
  'web/javascript/reference/operators/function_star_',
  'web/javascript/reference/operators/class',
  'web/javascript/reference/operators/import',
  'web/javascript/reference/operators/comma_operator',
  'web/javascript/reference/operators/grouping',
  'web/javascript/reference/operators/operator_precedence',
  // Global Objects — Function
  'web/javascript/reference/global_objects/function',
  'web/javascript/reference/global_objects/function/apply',
  'web/javascript/reference/global_objects/function/bind',
  'web/javascript/reference/global_objects/function/call',
  'web/javascript/reference/global_objects/function/length',
  'web/javascript/reference/global_objects/function/name',
  'web/javascript/reference/global_objects/function/tostring',
  // Global Objects — Array manquants
  'web/javascript/reference/global_objects/array/tosorted',
  'web/javascript/reference/global_objects/array/toreversed',
  'web/javascript/reference/global_objects/array/tospliced',
  'web/javascript/reference/global_objects/array/with',
  'web/javascript/reference/global_objects/array/findlast',
  'web/javascript/reference/global_objects/array/findlastindex',
  // Global Objects — String manquants
  'web/javascript/reference/global_objects/string/lastindexof',
  'web/javascript/reference/global_objects/string/normalize',
  'web/javascript/reference/global_objects/string/trimstart',
  'web/javascript/reference/global_objects/string/trimend',
  'web/javascript/reference/global_objects/string/codepointat',
  'web/javascript/reference/global_objects/string/fromcodepoint',
  'web/javascript/reference/global_objects/string/raw',
  'web/javascript/reference/global_objects/string/localecompare',
  'web/javascript/reference/global_objects/string/iswellformed',
  'web/javascript/reference/global_objects/string/towellformed',
  // Global Objects — Object manquants
  'web/javascript/reference/global_objects/object/defineproperty',
  'web/javascript/reference/global_objects/object/defineproperties',
  'web/javascript/reference/global_objects/object/getprototypeof',
  'web/javascript/reference/global_objects/object/setprototypeof',
  'web/javascript/reference/global_objects/object/getownpropertynames',
  'web/javascript/reference/global_objects/object/getownpropertydescriptor',
  'web/javascript/reference/global_objects/object/is',
  'web/javascript/reference/global_objects/object/isextensible',
  'web/javascript/reference/global_objects/object/isfrozen',
  'web/javascript/reference/global_objects/object/issealed',
  'web/javascript/reference/global_objects/object/seal',
  'web/javascript/reference/global_objects/object/preventextensions',
  'web/javascript/reference/global_objects/object/hasownproperty',
  'web/javascript/reference/global_objects/object/groupby',
  // Global Objects — Number manquants
  'web/javascript/reference/global_objects/number/tostring',
  'web/javascript/reference/global_objects/number/toexponential',
  'web/javascript/reference/global_objects/number/toprecision',
  'web/javascript/reference/global_objects/number/valueof',
  'web/javascript/reference/global_objects/number/isfinite',
  'web/javascript/reference/global_objects/number/issafeinteger',
  // Global Objects — Date
  'web/javascript/reference/global_objects/date',
  'web/javascript/reference/global_objects/date/now',
  'web/javascript/reference/global_objects/date/parse',
  'web/javascript/reference/global_objects/date/getfullyear',
  'web/javascript/reference/global_objects/date/getmonth',
  'web/javascript/reference/global_objects/date/getdate',
  'web/javascript/reference/global_objects/date/getday',
  'web/javascript/reference/global_objects/date/gethours',
  'web/javascript/reference/global_objects/date/getminutes',
  'web/javascript/reference/global_objects/date/getseconds',
  'web/javascript/reference/global_objects/date/getmilliseconds',
  'web/javascript/reference/global_objects/date/gettime',
  'web/javascript/reference/global_objects/date/setfullyear',
  'web/javascript/reference/global_objects/date/setmonth',
  'web/javascript/reference/global_objects/date/setdate',
  'web/javascript/reference/global_objects/date/sethours',
  'web/javascript/reference/global_objects/date/setminutes',
  'web/javascript/reference/global_objects/date/setseconds',
  'web/javascript/reference/global_objects/date/setmilliseconds',
  'web/javascript/reference/global_objects/date/settime',
  'web/javascript/reference/global_objects/date/toisostring',
  'web/javascript/reference/global_objects/date/tojson',
  'web/javascript/reference/global_objects/date/tolocalestring',
  'web/javascript/reference/global_objects/date/todatestring',
  'web/javascript/reference/global_objects/date/totimestring',
  'web/javascript/reference/global_objects/date/tostring',
  'web/javascript/reference/global_objects/date/valueof',
  'web/javascript/reference/global_objects/date/utc',
  // Global Objects — RegExp
  'web/javascript/reference/global_objects/regexp',
  'web/javascript/reference/global_objects/regexp/exec',
  'web/javascript/reference/global_objects/regexp/test',
  'web/javascript/reference/global_objects/regexp/flags',
  'web/javascript/reference/global_objects/regexp/global',
  'web/javascript/reference/global_objects/regexp/ignorecase',
  'web/javascript/reference/global_objects/regexp/multiline',
  'web/javascript/reference/global_objects/regexp/source',
  'web/javascript/reference/global_objects/regexp/sticky',
  'web/javascript/reference/global_objects/regexp/unicode',
  'web/javascript/reference/global_objects/regexp/dotall',
  'web/javascript/reference/global_objects/regexp/lastindex',
  'web/javascript/reference/global_objects/regexp/tostring',
  // Global Objects — Map manquants
  'web/javascript/reference/global_objects/map/get',
  'web/javascript/reference/global_objects/map/set',
  'web/javascript/reference/global_objects/map/has',
  'web/javascript/reference/global_objects/map/delete',
  'web/javascript/reference/global_objects/map/clear',
  'web/javascript/reference/global_objects/map/size',
  'web/javascript/reference/global_objects/map/keys',
  'web/javascript/reference/global_objects/map/values',
  'web/javascript/reference/global_objects/map/entries',
  'web/javascript/reference/global_objects/map/foreach',
  'web/javascript/reference/global_objects/map/groupby',
  // Global Objects — Set manquants
  'web/javascript/reference/global_objects/set/add',
  'web/javascript/reference/global_objects/set/has',
  'web/javascript/reference/global_objects/set/delete',
  'web/javascript/reference/global_objects/set/clear',
  'web/javascript/reference/global_objects/set/size',
  'web/javascript/reference/global_objects/set/values',
  'web/javascript/reference/global_objects/set/keys',
  'web/javascript/reference/global_objects/set/entries',
  'web/javascript/reference/global_objects/set/foreach',
  'web/javascript/reference/global_objects/set/union',
  'web/javascript/reference/global_objects/set/intersection',
  'web/javascript/reference/global_objects/set/difference',
  'web/javascript/reference/global_objects/set/symmetricdifference',
  'web/javascript/reference/global_objects/set/issubsetof',
  'web/javascript/reference/global_objects/set/issupersetof',
  'web/javascript/reference/global_objects/set/isdisjointfrom',
  // Global Objects — Promise manquants
  'web/javascript/reference/global_objects/promise/resolve',
  'web/javascript/reference/global_objects/promise/reject',
  'web/javascript/reference/global_objects/promise/withresolvers',
  'web/javascript/reference/global_objects/promise/try',
  // Global Objects — Error manquants
  'web/javascript/reference/global_objects/error/message',
  'web/javascript/reference/global_objects/error/name',
  'web/javascript/reference/global_objects/error/stack',
  'web/javascript/reference/global_objects/error/cause',
  // Global Objects — Generator/Iterator
  'web/javascript/reference/global_objects/generator',
  'web/javascript/reference/global_objects/generator/next',
  'web/javascript/reference/global_objects/generator/return',
  'web/javascript/reference/global_objects/generator/throw',
  'web/javascript/reference/global_objects/generatorfunction',
  'web/javascript/reference/global_objects/iterator',
  // Global Objects — Symbol manquants
  'web/javascript/reference/global_objects/symbol/for',
  'web/javascript/reference/global_objects/symbol/keyfor',
  'web/javascript/reference/global_objects/symbol/iterator',
  'web/javascript/reference/global_objects/symbol/asynciterator',
  'web/javascript/reference/global_objects/symbol/hasinstance',
  'web/javascript/reference/global_objects/symbol/description',
  // Global Objects — Proxy/Reflect
  'web/javascript/reference/global_objects/proxy',
  'web/javascript/reference/global_objects/reflect',
  // Global Objects — WeakMap/WeakSet/WeakRef
  'web/javascript/reference/global_objects/weakmap',
  'web/javascript/reference/global_objects/weakset',
  'web/javascript/reference/global_objects/weakref',
  // Global Objects — divers
  'web/javascript/reference/global_objects/globalthis',
  'web/javascript/reference/global_objects/undefined',
  'web/javascript/reference/global_objects/infinity',
  'web/javascript/reference/global_objects/nan',
  'web/javascript/reference/global_objects/decodeuri',
  'web/javascript/reference/global_objects/decodeuricomponent',
  'web/javascript/reference/global_objects/encodeuri',
  'web/javascript/reference/global_objects/encodeuricomponent',
  'web/javascript/reference/global_objects/eval',
  // Errors
  'web/javascript/reference/global_objects/evalerror',
  'web/javascript/reference/global_objects/rangeerror',
  'web/javascript/reference/global_objects/referenceerror',
  'web/javascript/reference/global_objects/syntaxerror',
  'web/javascript/reference/global_objects/typeerror',
  'web/javascript/reference/global_objects/urierror',
  // Référence générale
  'web/javascript/reference/lexical_grammar',
  'web/javascript/reference/strict_mode',
  'web/javascript/reference/template_literals',
  'web/javascript/reference/iteration_protocols',
  // Regular expressions
  'web/javascript/reference/regular_expressions',
  'web/javascript/reference/regular_expressions/capturing_group',
  'web/javascript/reference/regular_expressions/character_class',
  'web/javascript/reference/regular_expressions/quantifier',
  'web/javascript/reference/regular_expressions/lookahead_assertion',
  'web/javascript/reference/regular_expressions/lookbehind_assertion',
  'web/javascript/reference/regular_expressions/named_capturing_group',
  // Classes
  'web/javascript/reference/classes/constructor',
  'web/javascript/reference/classes/extends',
  'web/javascript/reference/classes/private_properties',
  'web/javascript/reference/classes/public_class_fields',
  'web/javascript/reference/classes/static',
];

// ── Règles de détection des prérequis par mots-clés du titre ───────
// Format : { keywords: [], prereqs: { m: [], o: [] } }
// La première règle qui matche est utilisée.
const PREREQ_RULES = [
  // Async / Promises
  { kw: ['async', 'await', 'promise', 'then', 'fetch', 'allsettled', 'race'],
    prereqs: { m: ['Promises', 'async / await'], o: ['Callbacks'] } },
  { kw: ['callback'],
    prereqs: { m: ['Functions', 'Callbacks'], o: [] } },
  // Generators / Iterators
  { kw: ['generator', 'yield', 'iterator'],
    prereqs: { m: ['Iterators', 'Generators'], o: [] } },
  // Classes / Prototypes / OOP
  { kw: ['class', 'extends', 'super', 'inheritance', 'prototype'],
    prereqs: { m: ['Functions', 'Classes'], o: ['Prototypes'] } },
  // Modules
  { kw: ['import', 'export', 'module'],
    prereqs: { m: ['Functions', 'Modules'], o: [] } },
  // Error Handling
  { kw: ['catch', 'finally', 'throw', 'error', 'exception'],
    prereqs: { m: ['Error Handling'], o: ['Functions'] } },
  // Closures / Scope
  { kw: ['closure', 'scope', 'lexical', 'hoisting', 'tdz', 'temporal dead zone'],
    prereqs: { m: ['Functions', 'Scope'], o: [] } },
  // DOM & Events
  { kw: ['dom', 'event', 'addeventlistener', 'nodelist', 'document', 'element'],
    prereqs: { m: ['DOM & Events'], o: ['Functions'] } },
  // Destructuring
  { kw: ['destructuring', 'destructured'],
    prereqs: { m: ['Arrays', 'Destructuring'], o: [] } },
  // Map / Set
  { kw: ['map', 'set', 'weakmap', 'weakset'],
    prereqs: { m: ['Arrays', 'Basic Objects'], o: [] } },
  // Functions spécifiques
  { kw: ['constructor', 'constructors', 'prototype chain', 'binding of',
          'call, bind', 'apply', 'bind', 'arguments object'],
    prereqs: { m: ['Functions'], o: ['Closures'] } },
  { kw: ['precedence', 'operator precedence'],
    prereqs: { m: ['Functions', 'Callbacks'], o: [] } },
  { kw: ['arguments'],
    prereqs: { m: ['Functions'], o: [] } },
  // Functions spécifiques
  { kw: ['constructor', 'constructors', 'binding of', 'call, bind', 'apply', 'arguments object'],
    prereqs: { m: ['Functions'], o: ['Closures'] } },
  { kw: ['precedence', 'operator precedence'],
    prereqs: { m: ['Functions', 'Callbacks'], o: [] } },
  { kw: ['arguments'],
    prereqs: { m: ['Functions'], o: [] } },
  // Array methods avancées
  { kw: ['reduce', 'flatmap', 'flat', 'foreach', 'filter', 'every', 'some',
         'findindex', 'findlast', 'copywithin', 'entries', 'keys', 'values',
         'sort', 'fill'],
    prereqs: { m: ['Arrays', 'Functions'], o: ['Callbacks'] } },
  // Array methods basiques
  { kw: ['array', 'push', 'pop', 'shift', 'unshift', 'concat', 'join',
         'slice', 'splice', 'reverse', 'indexof', 'includes', 'isarray', 'from', 'of'],
    prereqs: { m: ['Arrays'], o: [] } },
  // String methods avancées
  { kw: ['replace', 'replaceall', 'match', 'matchall', 'search',
         'normalize', 'padstart', 'padend'],
    prereqs: { m: ['Variables'], o: [] } },
  // Loops
  { kw: ['for...of', 'for...in', 'iterating', 'iteration', 'loop'],
    prereqs: { m: ['Loops'], o: ['Arrays'] } },
  // Functions
  { kw: ['function', 'arrow', 'parameter', 'argument', 'return', 'rest', 'default'],
    prereqs: { m: ['Variables', 'Functions'], o: [] } },
  // Objects
  { kw: ['object', 'property', 'prototype', 'key', 'value', 'assign', 'freeze',
         'create', 'entries', 'hasown', 'fromentrires'],
    prereqs: { m: ['Variables', 'Basic Objects'], o: [] } },
  // Conditions
  { kw: ['if', 'else', 'switch', 'ternary', 'conditional', 'nullish'],
    prereqs: { m: ['Variables', 'Conditions'], o: [] } },
  // Types / Variables
  { kw: ['typeof', 'type', 'boolean', 'number', 'string', 'undefined', 'null',
         'const', 'let', 'var', 'variable', 'declaration'],
    prereqs: { m: ['Variables'], o: [] } },
  // ── Sections structurelles basiques ────────────────────────────────
  // Ces titres apparaissent sur toutes les pages et sont toujours basiques
  { kw: ['description', 'syntax', 'try it', 'browser compatibility',
          'specifications', 'see also', 'value', 'return value', 'notes'],
    prereqs: { m: ['Variables'], o: [] } },
  // Pas de règle par défaut — si aucun mot-clé trouvé → null → badge bleu
];

// Analyse un texte contre les règles PREREQ_RULES
// Retourne un tableau de résultats matchés avec leur score
function _matchRules(text) {
  const t = text.toLowerCase();
  const matches = [];
  for (const rule of PREREQ_RULES) {
    const hits = rule.kw.filter(k => t.includes(k));
    if (hits.length > 0) matches.push({ prereqs: rule.prereqs, hits: hits.length });
  }
  return matches;
}

// Combine deux ensembles de prérequis en prenant le plus exigeant
function _mergePrereqs(a, b) {
  const mSet = new Set([...a.m, ...b.m]);
  const oSet = new Set([...a.o, ...b.o]);
  // Retirer de o ce qui est dans m
  for (const p of mSet) oSet.delete(p);
  return { m: [...mSet], o: [...oSet] };
}

function inferPrereqs(section) {
  // section peut être un objet { title, bodyText, bodyCode } ou juste une string (compatibilité)
  const title    = typeof section === 'string' ? section : section.title;
  const bodyText = typeof section === 'string' ? '' : (section.bodyText || '');
  const bodyCode = typeof section === 'string' ? '' : (section.bodyCode || '');

  // 1. Match sur le titre (poids fort)
  const titleMatches = _matchRules(title);

  // 2. Match sur le corps du texte (poids moyen)
  const textMatches  = _matchRules(bodyText);

  // 3. Match sur les blocs de code (poids faible — uniquement si aucun autre match)
  const codeMatches  = _matchRules(bodyCode);

  // Priorité : titre > texte > code
  // Si le titre matche → c'est fiable, on utilise ça
  if (titleMatches.length > 0) {
    // Si le texte confirme ou enrichit, on fusionne
    if (textMatches.length > 0) {
      // Garder le plus exigeant des matches texte qui confirment le titre
      const best = textMatches.reduce((acc, m) => _mergePrereqs(acc, m.prereqs), titleMatches[0].prereqs);
      return best;
    }
    return titleMatches[0].prereqs;
  }

  // Si pas de match sur le titre → analyser le texte
  if (textMatches.length > 0) {
    // Fusionner tous les matches texte (plusieurs concepts possibles)
    return textMatches.reduce((acc, m) => _mergePrereqs(acc, m.prereqs), textMatches[0].prereqs);
  }

  // Si pas de match sur le texte → analyser le code (avec prudence)
  if (codeMatches.length > 0) {
    // Seulement si plusieurs hits dans le code → concept vraiment présent
    const strong = codeMatches.filter(m => m.hits >= 2);
    if (strong.length > 0) {
      return strong.reduce((acc, m) => _mergePrereqs(acc, m.prereqs), strong[0].prereqs);
    }
  }

  // Aucun match → badge bleu
  return null;
}

// ── Lecture locale du dépôt MDN cloné ────────────────────────────
// Avant de lancer : git clone --depth=1 https://github.com/mdn/content.git
const MDN_REPO = path.join(__dirname, 'content', 'files', 'en-us');

function fetchMarkdown(mdnPath) {
  const filePath = path.join(MDN_REPO, mdnPath, 'index.md');
  if (!fs.existsSync(filePath)) {
    throw new Error(`Fichier non trouvé : ${filePath}`);
  }
  return Promise.resolve(fs.readFileSync(filePath, 'utf8'));
}

// ── Extraction des titres h2/h3 depuis le Markdown ─────────────────
function extractHeadings(markdown) {
  const lines    = markdown.split('\n');
  const sections = [];
  let current    = null;
  let bodyLines  = [];
  let inCode     = false;
  let codeLines  = [];

  const flush = () => {
    if (!current) return;
    const textLines = [];
    const codeParts = [];
    let inBlock = false;
    for (const l of bodyLines) {
      if (l.startsWith('```')) { inBlock = !inBlock; continue; }
      if (inBlock) codeParts.push(l);
      else textLines.push(l);
    }
    current.bodyText = textLines.join(' ');
    current.bodyCode = codeParts.join(' ');
    sections.push(current);
  };

  for (const line of lines) {
    const h2 = line.match(/^## (.+)/);
    const h3 = line.match(/^### (.+)/);
    if (h2 || h3) {
      flush();
      bodyLines = [];
      current = { tag: h2 ? 'h2' : 'h3', title: (h2 || h3)[1].trim() };
    } else if (current) {
      bodyLines.push(line);
    }
  }
  flush();
  return sections;
}

// Titres à ignorer — structurels MDN
const SKIP_TITLES = new Set([
  'syntax', 'syntaxe', 'parameters', 'paramètres', 'return value',
  'valeur de retour', 'examples', 'exemples', 'specifications',
  'browser compatibility', 'see also', 'voir aussi', 'try it',
  'description', // On inclut Description dans les mappings
]);
// Note : on garde 'description' car c'est pédagogiquement important

const SKIP_EXACT = new Set([
  'syntax', 'syntaxe', 'parameters', 'paramètres', 'return value',
  'valeur de retour', 'examples', 'exemples', 'specifications',
  'browser compatibility', 'see also', 'voir aussi', 'try it',
  'specifications', 'browser_compatibility',
]);

function shouldSkip(title) {
  const t = title.toLowerCase().trim();
  return SKIP_EXACT.has(t);
}

// ── URL MDN depuis le chemin GitHub ───────────────────────────────
function toMdnPath(ghPath) {
  // Capitalise chaque segment sauf le dernier (nom de méthode/page)
  // Cas spécial : 'javascript' → 'JavaScript'
  const parts = ghPath.split('/');
  return '/docs/' + parts.map((seg, i) => {
    if (seg === 'javascript') return 'JavaScript';
    if (i === parts.length - 1) return seg; // dernière partie = méthode, garder la casse
    return seg.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('_');
  }).join('/');
}

// ── Génération du bloc mappings ────────────────────────────────────
function generateEntry(mdnPath, headings) {
  const filtered = headings.filter(h => !shouldSkip(h.title));
  if (filtered.length === 0) return null;

  // Chercher un override de niveau pour cette page
  const pageKey    = mdnPath.toLowerCase();
  const overrideEntry = Object.entries(PAGE_LEVEL_OVERRIDE)
    .find(([key]) => pageKey.includes('/' + key + '/') || pageKey.endsWith('/' + key));
  const pageOverride = overrideEntry ? overrideEntry[1] : null;

  const safePath = mdnPath.replace(/'/g, "\\'");
  const lines = [`  '${safePath}': {`, `    sections: {`];
  for (const h of filtered) {
    const key = h.title.toLowerCase();
    // Override de page → prérequis forcés pour toutes les sections
    const prereqs = pageOverride ? { m: pageOverride.m, o: pageOverride.o } : inferPrereqs(h);
    if (prereqs === null) continue; // Aucun mot-clé → pas d'entrée → badge bleu
    const forceLevel = pageOverride?.force ? `, force: '${pageOverride.force}'` : '';
    const mStr = prereqs.m.map(p => `'${p}'`).join(', ');
    const oStr = prereqs.o.map(p => `'${p}'`).join(', ');
    const safeKey = key.replace(/'/g, "\\'");
    lines.push(`      '${safeKey}': { prereqs: { m: [${mStr}], o: [${oStr}] }${forceLevel} },`);
  }
  lines.push(`    },`, `  },`);
  return lines.join('\n');
}

// ── Main ───────────────────────────────────────────────────────────
async function main() {
  console.log(`🚀 Génération des mappings pour ${PAGES.length} pages MDN...\n`);

  const entries   = [];
  const errors    = [];
  let   processed = 0;

  for (const page of PAGES) {
    try {
      const markdown = await fetchMarkdown(page);
      const headings = extractHeadings(markdown);
      const mdnPath  = toMdnPath(page);
      const entry    = generateEntry(mdnPath, headings);
      if (entry) {
        entries.push(entry);
        console.log(`✓ ${mdnPath} (${headings.length} sections)`);
      } else {
        console.log(`⚠ ${mdnPath} — aucune section exploitable`);
      }
      processed++;

    } catch (err) {
      console.error(`✗ ${page} — ${err.message}`);
      errors.push(page);
    }
  }

  // ── Écriture du fichier de sortie ──
  const output = `// ═══════════════════════════════════════════════════════════════════
//  Dev to Hero — Mappings MDN générés automatiquement
//  Généré le : ${new Date().toISOString()}
//  Pages couvertes : ${entries.length}
//  Script : generate-mappings.js
// ═══════════════════════════════════════════════════════════════════

const PAGE_MAPPINGS = {

${entries.join('\n\n')}

};
`;

  const outPath = path.join(__dirname, 'mappings-generated.js');
  fs.writeFileSync(outPath, output, 'utf8');

  console.log(`\n✅ ${entries.length}/${processed} pages générées → ${outPath}`);
  if (errors.length) {
    console.log(`⚠️  ${errors.length} erreurs :`, errors.join(', '));
  }
  console.log('\n⚠️  IMPORTANT : Vérifier les prérequis avant de remplacer mappings.js');
}

main().catch(console.error);
