// ═══════════════════════════════════════════════════════════════════
//  MDN Level Indicator — DevDocs adapter
//  DevDocs est une SPA — badges réinjectés à chaque navigation
// ═══════════════════════════════════════════════════════════════════

const DEVDOCS_STRINGS = {
  beginner:      '🟢 Beginner',
  intermediate:  '🟡 Intermediate',
  advanced:      '🔴 Advanced',
  titleBeginner: 'Core concept — read this now',
  titleInter:    'Requires basics — come back after the fundamentals',
  titleAdv:      'Complex concept — no need to focus on this at the start',
  prereqLabel:   '📌 Recommended prerequisites: ',
  checkTitle:    'Click to mark as mastered',
  uncheckTitle:  'Mastered ✓ — click to unmark',
  markRead:      '☐ Mark as read',
  markReadDone:  '✅ Read',
  voteWrong:     '✎',
  voteThanks:    '✓ Reported, thanks!',
  voteCancel:    'Cancel',
  voteOptions:   ['🟢 Beginner', '🟡 Intermediate', '🔴 Advanced'],
  bannerTitle:   '📊 Page summary',
  bannerRead:    'Estimated reading time:',
  bannerMin:     'min',
  bannerReady:   '✅ You have all the prerequisites for this page!',
  bannerMissing: '⚠️ Prerequisites not yet mastered:',
  studyBtn:      '📋 Export study plan',
  studyBeginner: '🟢 BEGINNER',
  studyInter:    '🟡 INTERMEDIATE',
  studyAdv:      '🔴 ADVANCED',
  studyPrereq:   'Prerequisites: ',
  studyRead:     '✅ Read',
  studyUnread:   '⬜ Not read',
  studyMastered: '✓ mastered',
  studyToLearn:  'to learn',
  studyTitle:    'Study plan — ',
};

// ── URLs DevDocs pour chaque prérequis ───────────────────────────
// Convertit le chemin MDN en URL DevDocs quand c'est possible,
// sinon fallback MDN absolu
const DEVDOCS_PREREQ_URLS = {
  'variables':              '/javascript/statements/var',
  'primitive types':        '/javascript/global_objects/string',
  'operators':              '/javascript/operators/operator_precedence',
  'conditions':             '/javascript/statements/if...else',
  'conditions (if/else)':   '/javascript/statements/if...else',
  'loops':                  '/javascript/statements/for',
  'boucles':                '/javascript/statements/for',
  'functions':              '/javascript/functions',
  'fonctions':              '/javascript/functions',
  'arrays':                 '/javascript/global_objects/array',
  'tableaux':               '/javascript/global_objects/array',
  'basic arrays':           '/javascript/global_objects/array',
  'tableaux simples':       '/javascript/global_objects/array',
  'basic objects':          '/javascript/global_objects/object',
  'objets simples':         '/javascript/global_objects/object',
  'template literals':      '/javascript/template_literals',
  'type coercion':          '/javascript/global_objects/number',
  'string methods':         '/javascript/global_objects/string',
  'array methods basic':    '/javascript/global_objects/array',
  'array methods advanced': '/javascript/global_objects/array',
  'spread / rest':          '/javascript/operators/spread_syntax',
  'json':                   '/javascript/global_objects/json',
  'number':                 '/javascript/global_objects/number',
  'math':                   '/javascript/global_objects/math',
  'date':                   '/javascript/global_objects/date',
  'bigint':                 '/javascript/global_objects/bigint',
  'map':                    '/javascript/global_objects/map',
  'set':                    '/javascript/global_objects/set',
  'this':                   '/javascript/operators/this',
  'scope':                  '/javascript/statements/let',
  'destructuring':          '/javascript/operators/destructuring',
  'error handling':         '/javascript/statements/try...catch',
  'dom & events':           'https://developer.mozilla.org/docs/Web/API/Document_Object_Model',
  'callbacks':              '/javascript/global_objects/function',
  'closures':               'https://developer.mozilla.org/docs/Web/JavaScript/Closures',
  'higher order functions': '/javascript/global_objects/function',
  'classes':                '/javascript/classes',
  'modules':                '/javascript/statements/import',
  'promises':               '/javascript/global_objects/promise',
  'async/await':            '/javascript/statements/async_function',
  'prototypes':             '/javascript/global_objects/object/getprototypeof',
  'regular expressions':    '/javascript/regular_expressions',
  'recursion':              '/javascript/functions',
  'iterators':              '/javascript/global_objects/iterator',
  'generators':             '/javascript/global_objects/generator',
  'symbols':                '/javascript/global_objects/symbol',
  'event loop':             '/javascript/execution_model',
  'proxy/reflect':          '/javascript/global_objects/proxy',
  'weakmap/weakset':        '/javascript/global_objects/weakmap',
  'memory management':      'https://developer.mozilla.org/docs/Web/JavaScript/Memory_management',
  'advanced oop':           '/javascript/classes',
  'atomics':                '/javascript/global_objects/atomics',
  'arraybuffer':            '/javascript/global_objects/arraybuffer',
  'sharedarraybuffer':      '/javascript/global_objects/sharedarraybuffer',
  'intl':                   '/javascript/global_objects/intl',

  // ── CSS — prérequis cliquables ───────────────────────────────
  'selectors':                      '/css/css_selectors',
  'box model':                      '/css/css_box_model',
  'colors & units':                 '/css/css_colors',
  'typography':                     '/css/font',
  'display':                        '/css/display',
  'positioning':                    '/css/position',
  'backgrounds':                    '/css/background',
  'borders':                        '/css/border',
  'flexbox':                        '/css/css_flexible_box_layout',
  'grid':                           '/css/css_grid_layout',
  'media queries':                  '/css/css_media_queries',
  'custom properties':              '/css/--*',
  'transitions':                    '/css/css_transitions',
  'animations':                     '/css/css_animations',
  'transforms':                     '/css/css_transforms',
  'pseudo-classes & pseudo-elements': '/css/pseudo-classes',
  'css functions':                  '/css/css_values_and_units',
  'cascade & specificity':          '/css/css_cascade',
  'at-rules':                       '/css/css_syntax/at-rule',
  'filter & blend modes':           '/css/css_filter_effects',

  // ── React — prérequis cliquables ────────────────────────────
  'jsx':                            '/react/learn/writing-markup-with-jsx',
  'components':                     '/react/learn/your-first-component',
  'props':                          '/react/learn/passing-props-to-a-component',
  'events':                         '/react/learn/responding-to-events',
  'state':                          '/react/learn/state-a-components-memory',
  'lists & keys':                   '/react/learn/rendering-lists',
  'conditional rendering':          '/react/learn/conditional-rendering',
  'refs':                           '/react/reference/react/useref',
  'hooks':                          '/react/reference/react/hooks',
  'context':                        '/react/reference/react/createcontext',
  'reducers':                       '/react/reference/react/usereducer',
  'effects':                        '/react/reference/react/useeffect',
  'custom hooks':                   '/react/learn/reusing-logic-with-custom-hooks',
  'performance':                    '/react/reference/react/memo',
  'suspense':                       '/react/reference/react/suspense',
  'portals':                        '/react/reference/react-dom/createportal',
  'transitions (react)':            '/react/reference/react/usetransition',
};

// ── Conversion URL DevDocs → chemin MDN ─────────────────────────
function devdocsPathToMDN(ddPath) {
  // ── React ─────────────────────────────────────────────────────
  // DevDocs: '/react/reference/react/usestate'
  // page-data.js: '/docs/react/reference/react/usestate'
  if (ddPath.startsWith('/react/')) {
    const p = ddPath.slice(1); // retirer le / initial → 'react/reference/react/usestate'
    return `/docs/${p}`;
  }

  // ── HTML ──────────────────────────────────────────────────────
  // ex: '/html/reference/elements/div' → '/docs/Web/HTML/Reference/Elements/div'
  if (ddPath.startsWith('/html/')) {
    const p = ddPath.replace(/^\/html\//, '');
    const parts = p.split('/');
    // Capitaliser tous les segments sauf le dernier (nom de l'élément/attribut)
    const mdnParts = parts.map((seg, i) =>
      i < parts.length - 1 ? seg.charAt(0).toUpperCase() + seg.slice(1) : seg
    );
    return `/docs/Web/HTML/${mdnParts.join('/')}`;
  }

  // ── CSS ───────────────────────────────────────────────────────
  // ex: '/css/flex-direction' → '/docs/Web/CSS/flex-direction'
  // ex: '/css/css_flexible_box_layout' → '/docs/Web/CSS/CSS_flexible_box_layout'
  if (ddPath.startsWith('/css/')) {
    const p = ddPath.replace(/^\/css\//, '');
    // Les guides css_* : capitaliser CSS_ en majuscules
    const mdnPart = p.startsWith('css_') ? 'CSS_' + p.slice(4) : p;
    return `/docs/Web/CSS/${mdnPart}`;
  }

  // ── JavaScript ────────────────────────────────────────────────
  // ddPath ex: '/javascript/global_objects/array/map'
  // → '/docs/Web/JavaScript/Reference/Global_Objects/Array/map'
  const p = ddPath.replace(/^\/javascript\//, '');
  const parts = p.split('/');

  // Cas spéciaux hors Reference/
  const SPECIAL = {
    'template_literals': '/docs/Web/JavaScript/Reference/Template_literals',
    'regular_expressions': '/docs/Web/JavaScript/Guide/Regular_expressions',
    'execution_model': '/docs/Web/JavaScript/Event_loop',
  };
  if (SPECIAL[p]) return SPECIAL[p];

  // Mapping catégorie DevDocs → catégorie MDN
  const CAT_MAP = {
    'global_objects': 'Global_Objects',
    'statements':     'Statements',
    'operators':      'Operators',
    'functions':      'Functions',
    'classes':        'Classes',
    'errors':         'Errors',
  };

  const cat = CAT_MAP[parts[0]];
  if (!cat) return null;

  // Capitaliser la première lettre du nom de l'objet (ex: 'array' → 'Array')
  const rest = parts.slice(1).map((seg, i) =>
    i === 0 ? seg.charAt(0).toUpperCase() + seg.slice(1) : seg
  );

  return `/docs/Web/JavaScript/Reference/${cat}/${rest.join('/')}`;
}

// ── Lookup dans PAGE_MAPPINGS (depuis page-data.js) ──────────────
function getMDNSections(ddPath) {
  if (typeof PAGE_MAPPINGS === 'undefined') return null;
  const mdnPath = devdocsPathToMDN(ddPath);
  if (!mdnPath) return null;

  // Même normalisation URL que lookupMapping dans mappings.js
  const urlNorm = mdnPath
    .replace(/^\/[a-z]{2}(-[A-Z]{2})?\//, '/')
    .replace(/\/docs\/Web\/CSS\/Reference\/Properties\//i, '/docs/Web/CSS/')
    .replace(/\/docs\/Web\/CSS\/Reference\//i, '/docs/Web/CSS/')
    .replace(/\/docs\/Web\/CSS\/Guides\/([^/]+)/i, (_, name) =>
      '/docs/Web/CSS/CSS_' + name.toLowerCase()
    );
  const urlLower = urlNorm.toLowerCase();

  // Correspondance par sous-chaîne (comme lookupMapping), pas égalité stricte
  let bestMatch = null;
  let bestLen   = 0;
  for (const [path, data] of Object.entries(PAGE_MAPPINGS)) {
    const pathLower = path.toLowerCase();
    const idx = urlLower.indexOf(pathLower);
    if (idx !== -1) {
      const nextChar = urlNorm[idx + path.length];
      if (nextChar === undefined || nextChar === '/' || nextChar === '?' || nextChar === '#') {
        if (path.length > bestLen) { bestMatch = data; bestLen = path.length; }
      }
    }
  }
  return bestMatch;
}

function getPrereqUrl(text) {
  const key  = (text || '').toLowerCase().trim();
  const path = DEVDOCS_PREREQ_URLS[key];
  if (!path) return null;
  // Chemin relatif DevDocs ou URL absolue MDN (fallback)
  return path.startsWith('http') ? path : `https://devdocs.io${path}`;
}


async function applyBadges() {
  const prefs = await chrome.storage.local.get(['enabled', 'masteredPrereqs', 'readSections', 'userVotes']);
  if (prefs.enabled === false) return;

  const masteredPrereqs = prefs.masteredPrereqs || {};
  const readSections    = prefs.readSections    || {};
  const userVotes       = prefs.userVotes       || {};
  const S               = DEVDOCS_STRINGS;

  // Nettoyer les badges existants
  document.querySelectorAll('.mdn-level-badge, .mdn-prereq, .mdn-read-btn, .mdn-vote-btn, .mdn-vote-menu').forEach(el => el.remove());

  const page = document.querySelector('._page');
  if (!page) return;

  // Inclure le H1 comme sur MDN
  const h1 = page.querySelector('h1');
  const h2h3 = [...page.querySelectorAll('h2, h3')];
  const headings = h1 ? [h1, ...h2h3] : h2h3;
  if (headings.length === 0) return;

  // ── Essayer de récupérer les données MDN pour cette page ──
  const currentPath = window.location.pathname; // ex: /javascript/global_objects/array/map
  const mdnSections = getMDNSections(currentPath);

  const RANKS = {
    'Primitive Types':1,'Variables':1,
    'Operators':2,'Conditions':2,'Arrays':2,'Basic Objects':2,'Number':2,'Math':2,
    'Template Literals':3,'Type Coercion':3,'Loops':3,'Functions':3,'Date':3,
    'String Methods':4,'Array Methods Basic':4,'Spread / Rest':4,'JSON':4,'BigInt':4,'Map':4,'Set':4,
    'this':5,'Scope':5,'Destructuring':5,'Error Handling':5,'DOM & Events':5,'Intl':5,
    'Callbacks':6,'Closures':6,'Higher Order Functions':6,'Array Methods Advanced':6,
    'Modules':6,'Classes':6,'Promises':6,'async / await':6,
    'Prototypes':7,'Regular Expressions':7,'Recursion':7,'Iterators':7,
    'Generators':8,'Symbols':8,'Event Loop':8,'Proxy / Reflect':8,
    'WeakMap / WeakSet':9,'Memory Management':9,'Advanced OOP':9,'Atomics':9,
    'ArrayBuffer':9,'DisposableStack':9,'SharedArrayBuffer':9,'FinalizationRegistry':9,
  };

  // Délégue à computeLevel (mappings.js) — gère JS (1-9), CSS (101-105), React (201-206)
  function prereqsToLevel(prereqs) {
    if (!prereqs || !prereqs.m || prereqs.m.length === 0) return 'beginner';
    return computeLevel(prereqs.m);
  }

  const counts     = { beginner: 0, intermediate: 0, advanced: 0, unevaluated: 0 };
  const studyItems  = [];
  let h1PrereqEl   = null; // tracker pour insérer le banner après les prérequis du H1

  headings.forEach(heading => {
    const title    = heading.textContent.trim();
    const titleKey = title.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

    const titleNorm = (title || '').normalize('NFD')
      .replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const SKIP_PATTERNS = [
      'aidez a ameliorer', 'help improve', 'was this page',
      'voir aussi', 'see also', 'specifications', 'browser compatibility',
      'summary', 'see also',
    ];
    if (SKIP_PATTERNS.some(p => titleNorm.includes(p))) return;

    let level, prerequisite;

    // Normalisation cohérente : retire accents + ponctuation, lowercase
    const normalize = s => s.normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // ── Priorité : données MDN depuis PAGE_MAPPINGS ──
    if (mdnSections && mdnSections.sections) {
      const sectionKey = normalize(title);

      // Cherche la section correspondante avec normalisation symétrique
      const sectionData = Object.entries(mdnSections.sections).find(([k]) => {
        const kNorm = normalize(k);
        return kNorm === sectionKey
          || kNorm.includes(sectionKey)
          || sectionKey.includes(kNorm);
      });

      if (sectionData) {
        const [, data] = sectionData;
        level = prereqsToLevel(data.prereqs);
        prerequisite = {
          mandatory: (data.prereqs?.m || []).map(p => typeof p === 'number' ? (PREREQ_IDS[p] || String(p)) : p),
          optional:  (data.prereqs?.o || []).map(p => typeof p === 'number' ? (PREREQ_IDS[p] || String(p)) : p),
        };
      }

      // Fallback H1 : 'description' si existe, sinon première section (pages CSS sans description)
      if (!level && heading.tagName === 'H1') {
        const fallbackKey = mdnSections.sections['description']
          ? 'description'
          : Object.keys(mdnSections.sections)[0];
        const fallbackData = fallbackKey ? mdnSections.sections[fallbackKey] : null;
        if (fallbackData) {
          level = prereqsToLevel(fallbackData.prereqs);
          prerequisite = {
            mandatory: (fallbackData.prereqs?.m || []).map(p => typeof p === 'number' ? (PREREQ_IDS[p] || String(p)) : p),
            optional:  (fallbackData.prereqs?.o || []).map(p => typeof p === 'number' ? (PREREQ_IDS[p] || String(p)) : p),
          };
        }
      }
    }

    // ── Fallback CSS/HTML : page connue mais section non matchée ──
    // Pour CSS, toutes les sections d'une propriété ont les mêmes prérequis → première section
    if (!level && mdnSections && mdnSections.sections) {
      const firstKey = Object.keys(mdnSections.sections)[0];
      if (firstKey) {
        const firstData = mdnSections.sections[firstKey];
        level = firstData.force ? firstData.force : prereqsToLevel(firstData.prereqs);
        prerequisite = {
          mandatory: (firstData.prereqs?.m || []).map(p => typeof p === 'number' ? (PREREQ_IDS[p] || String(p)) : p),
          optional:  (firstData.prereqs?.o || []).map(p => typeof p === 'number' ? (PREREQ_IDS[p] || String(p)) : p),
        };
      }
    }

    // ── Fallback : page non couverte → badge bleu "Not yet covered" ──
    if (!level) {
      // Vérifier si la page est dans un domaine JS couvert mais section non mappée
      const isJsPage = currentPath.startsWith('/javascript/');
      if (!isJsPage) {
        // Page hors JS (Python, C++, etc.) → unevaluated
        level = 'unevaluated';
        prerequisite = { mandatory: [], optional: [] };
      } else {
        // Page JS non encore mappée → unevaluated aussi
        level = 'unevaluated';
        prerequisite = { mandatory: [], optional: [] };
      }
    }

    if (!level) return;
    counts[level]++;
    studyItems.push({ title, titleKey, level });

    const labels = {
      beginner:     { text: S.beginner,     title: S.titleBeginner },
      intermediate: { text: S.intermediate, title: S.titleInter    },
      advanced:     { text: S.advanced,     title: S.titleAdv      },
      unevaluated:  { text: '? Not yet covered', title: 'This page is not yet covered by Dev to Hero' },
    };

    // ── Badge niveau ──
    const badge = document.createElement('span');
    badge.className   = `mdn-level-badge mdn-level-${level}`;
    const mandatoryCount = level === 'unevaluated' ? 0 : (prerequisite?.mandatory || []).length;
    const starCount      = mandatoryCount >= 3 ? 2 : mandatoryCount === 2 ? 1 : 0;
    badge.textContent = labels[level].text;
    if (starCount > 0) {
      const stars = document.createElement('span');
      stars.textContent  = ' ' + '★'.repeat(starCount);
      stars.style.cssText = 'color:#dc2626;font-weight:bold;font-size:11px';
      badge.appendChild(stars);
    }
    badge.title = labels[level].title + (starCount > 0 ? ' — Many prerequisites required' : '');
    heading.appendChild(badge);

    // ── Bouton Marquer comme lu ──
    const isRead  = !!readSections[titleKey];
    const readBtn = document.createElement('span');
    readBtn.className   = `mdn-read-btn ${isRead ? 'mdn-read-btn-done' : ''}`;
    readBtn.textContent = isRead ? S.markReadDone : S.markRead;
    readBtn.addEventListener('click', async () => {
      const cur = await chrome.storage.local.get('readSections');
      const rs  = cur.readSections || {};
      if (rs[titleKey]) {
        delete rs[titleKey];
        readBtn.textContent = S.markRead;
        readBtn.classList.remove('mdn-read-btn-done');
      } else {
        rs[titleKey] = true;
        readBtn.textContent = S.markReadDone;
        readBtn.classList.add('mdn-read-btn-done');
      }
      await chrome.storage.local.set({ readSections: rs });
    });
    heading.appendChild(readBtn);

    // ── Bouton Vote (pas pour les unevaluated) ──
    if (level !== 'unevaluated') {
    const voteKey      = titleKey;
    const existingVote = userVotes[voteKey];
    const voteBtn      = document.createElement('span');
    voteBtn.className   = `mdn-vote-btn ${existingVote ? 'mdn-vote-btn-done' : ''}`;
    voteBtn.textContent = existingVote ? `✓ ${existingVote}` : S.voteWrong;
    voteBtn.title       = existingVote ? S.voteThanks : S.voteWrong;

    if (!existingVote) {
      voteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.mdn-vote-menu').forEach(m => m.remove());

        const menu = document.createElement('div');
        menu.className = 'mdn-vote-menu';

        ['beginner', 'intermediate', 'advanced'].filter(l => l !== level).forEach(l => {
          const opt = document.createElement('div');
          opt.className   = 'mdn-vote-option mdn-vote-' + l;
          opt.textContent = l === 'beginner' ? S.voteOptions[0] : l === 'intermediate' ? S.voteOptions[1] : S.voteOptions[2];
          opt.addEventListener('click', async (e2) => {
            e2.stopPropagation();
            const cur   = await chrome.storage.local.get('userVotes');
            const votes = cur.userVotes || {};
            votes[voteKey] = opt.textContent;
            await chrome.storage.local.set({ userVotes: votes });
            voteBtn.textContent = '✓ ' + opt.textContent;
            voteBtn.classList.add('mdn-vote-btn-done');
            menu.remove();
          });
          menu.appendChild(opt);
        });

        const cancel = document.createElement('div');
        cancel.className   = 'mdn-vote-cancel';
        cancel.textContent = S.voteCancel;
        cancel.addEventListener('click', (e2) => { e2.stopPropagation(); menu.remove(); });
        menu.appendChild(cancel);
        voteBtn.insertAdjacentElement('afterend', menu);
        setTimeout(() => {
          document.addEventListener('click', () => menu.remove(), { once: true });
        }, 10);
      });
    }
    heading.appendChild(voteBtn);
    } // fin if level !== unevaluated (vote button)

    // ── Prérequis avec chips cliquables ──
    if (prerequisite && (prerequisite.mandatory.length > 0 || prerequisite.optional.length > 0)) {
      const prereqEl  = document.createElement('div');
      prereqEl.className = `mdn-prereq mdn-prereq-${level}`;

      const labelSpan = document.createElement('span');
      labelSpan.textContent = S.prereqLabel;
      prereqEl.appendChild(labelSpan);

      const allItems = [
        ...prerequisite.mandatory.map(p => ({ text: p, required: true })),
        ...prerequisite.optional.map(p  => ({ text: p, required: false })),
      ].sort((a, b) => (RANKS[a.text] || 99) - (RANKS[b.text] || 99));

      allItems.forEach((item, i) => {
        const key   = item.text.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
        const raw   = masteredPrereqs[key];
        // 3 états comme MDN : 0=non vu, 1=abordé, 2=maîtrisé
        const state = raw === true ? 2 : (raw === 1 ? 1 : (raw === 2 ? 2 : 0));

        const stateConfig = [
          { label: '○', suffix: '',    cls: '',                  title: 'Click to mark as approached' },
          { label: '👁', suffix: ' 👁', cls: 'prereq-approached', title: 'Approached — click to mark as mastered' },
          { label: '★', suffix: ' ✓',  cls: 'prereq-mastered',   title: 'Mastered ✓ — click to unmark' },
        ];

        const chip = document.createElement('span');
        const prefix = item.required ? '★ ' : '○ ';
        chip.className   = `prereq-chip ${item.required ? 'prereq-required' : 'prereq-optional'} ${stateConfig[state].cls}`;
        chip.textContent = prefix + item.text + stateConfig[state].suffix;
        chip.title       = stateConfig[state].title;
        chip.dataset.state = state;

        chip.addEventListener('click', async () => {
          const cur = await chrome.storage.local.get('masteredPrereqs');
          const mp  = cur.masteredPrereqs || {};
          const curState = parseInt(chip.dataset.state) || 0;
          const newState = (curState + 1) % 3;

          if (newState === 0) delete mp[key];
          else mp[key] = newState;
          await chrome.storage.local.set({ masteredPrereqs: mp });

          chip.dataset.state = newState;
          chip.className = `prereq-chip ${item.required ? 'prereq-required' : 'prereq-optional'} ${stateConfig[newState].cls}`;
          chip.textContent = prefix + item.text + stateConfig[newState].suffix;
          chip.title = stateConfig[newState].title;
        });

        prereqEl.appendChild(chip);

        // Lien vers la page DevDocs correspondante
        const url = getPrereqUrl(item.text);
        if (url) {
          const link = document.createElement('a');
          link.href             = url;
          link.target           = '_blank';
          link.rel              = 'noopener';
          link.textContent      = '↗';
          link.title            = `Go to: ${item.text}`;
          link.style.cssText    = 'font-size:11px;text-decoration:none;opacity:0.6;cursor:pointer;padding:1px 3px;border-radius:4px;transition:opacity .2s';
          link.addEventListener('mouseenter', () => link.style.opacity = '1');
          link.addEventListener('mouseleave', () => link.style.opacity = '0.6');
          prereqEl.appendChild(link);
        }

        if (i < allItems.length - 1) prereqEl.appendChild(document.createTextNode(' '));
      });

      heading.insertAdjacentElement('afterend', prereqEl);
      if (heading.tagName === 'H1') h1PrereqEl = prereqEl;
    }
  });

  // ════════════════════════════════════════════════
  //  BANNIÈRE RÉSUMÉ
  // ════════════════════════════════════════════════
  const totalSections = counts.beginner + counts.intermediate + counts.advanced + counts.unevaluated;
  const estimatedMin  = Math.max(1, Math.round(totalSections * 1.5));

  // Supprimer une éventuelle bannière existante
  document.querySelectorAll('#mdn-banner').forEach(el => el.remove());

  const banner = document.createElement('div');
  banner.id        = 'mdn-banner';
  banner.className = 'mdn-banner';
  banner.innerHTML = `
    <div class="mdn-banner-inner">
      <div class="mdn-banner-title">${S.bannerTitle}</div>
      <div class="mdn-banner-stats">
        <span class="mdn-bs mdn-bs-b" style="opacity:${counts.beginner     > 0 ? '1' : '0.35'}">🟢 ${counts.beginner}</span>
        <span class="mdn-bs mdn-bs-i" style="opacity:${counts.intermediate > 0 ? '1' : '0.35'}">🟡 ${counts.intermediate}</span>
        <span class="mdn-bs mdn-bs-a" style="opacity:${counts.advanced     > 0 ? '1' : '0.35'}">🔴 ${counts.advanced}</span>
        <span class="mdn-bs mdn-bs-u" style="opacity:${(counts.unevaluated || 0) > 0 ? '1' : '0.35'}">🔵 ${counts.unevaluated || 0}</span>
        <span class="mdn-bs mdn-bs-time">⏱ ${S.bannerRead} ${estimatedMin} ${S.bannerMin}</span>
      </div>
      <button class="mdn-study-btn" id="mdn-study-btn-dd">${S.studyBtn}</button>
    </div>
  `;

  // Insérer après les prérequis du H1 (pour les avoir au-dessus du banner)
  const bannerAnchor = h1PrereqEl || page.querySelector('h1') || page.querySelector('h2');
  if (bannerAnchor) { bannerAnchor.insertAdjacentElement('afterend', banner); }
  else              { page.prepend(banner); }

  // ── Plan d'étude ──
  document.getElementById('mdn-study-btn-dd')?.addEventListener('click', async () => {
    const fresh   = await chrome.storage.local.get(['readSections']);
    const rs      = fresh.readSections || {};
    const pageTitle = document.querySelector('._sidebar ._current, h1')?.textContent?.trim() || 'DevDocs';
    const lines   = [];

    lines.push(`${S.studyTitle}${pageTitle}`);
    lines.push('='.repeat(50));
    lines.push(`⏱ ${S.bannerRead} ${estimatedMin} ${S.bannerMin}`);
    lines.push('');

    ['beginner', 'intermediate', 'advanced'].forEach(lvl => {
      const lvlLabel = lvl === 'beginner' ? S.studyBeginner : lvl === 'intermediate' ? S.studyInter : S.studyAdv;
      const items    = studyItems.filter(i => i.level === lvl);
      if (items.length === 0) return;
      lines.push(lvlLabel);
      lines.push('-'.repeat(30));
      items.forEach(item => {
        const readStatus = rs[item.titleKey] ? S.studyRead : S.studyUnread;
        lines.push(`  ${readStatus} ${item.title}`);
      });
      lines.push('');
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `study-plan-devdocs.txt`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // ════════════════════════════════════════════════
  //  CONSEIL DE LECTURE SUIVANTE
  // ════════════════════════════════════════════════
  const PREREQ_CHAIN = [
    { name: 'Variables',           path: '/javascript/statements/var' },
    { name: 'Primitive Types',     path: '/javascript/global_objects/string' },
    { name: 'Operators',           path: '/javascript/operators/operator_precedence' },
    { name: 'Conditions',          path: '/javascript/statements/if...else' },
    { name: 'Arrays',              path: '/javascript/global_objects/array' },
    { name: 'Basic Objects',       path: '/javascript/global_objects/object' },
    { name: 'Number',              path: '/javascript/global_objects/number' },
    { name: 'Math',                path: '/javascript/global_objects/math' },
    { name: 'Template Literals',   path: '/javascript/template_literals' },
    { name: 'Type Coercion',       path: '/javascript/global_objects/number' },
    { name: 'Loops',               path: '/javascript/statements/for' },
    { name: 'Functions',           path: '/javascript/functions' },
    { name: 'Date',                path: '/javascript/global_objects/date' },
    { name: 'String Methods',      path: '/javascript/global_objects/string' },
    { name: 'Array Methods Basic', path: '/javascript/global_objects/array' },
    { name: 'Spread / Rest',       path: '/javascript/operators/spread_syntax' },
    { name: 'JSON',                path: '/javascript/global_objects/json' },
    { name: 'BigInt',              path: '/javascript/global_objects/bigint' },
    { name: 'Map',                 path: '/javascript/global_objects/map' },
    { name: 'Set',                 path: '/javascript/global_objects/set' },
    { name: 'this',                path: '/javascript/operators/this' },
    { name: 'Scope',               path: '/javascript/statements/let' },
    { name: 'Destructuring',       path: '/javascript/operators/destructuring' },
    { name: 'Error Handling',      path: '/javascript/statements/try...catch' },
    { name: 'DOM & Events',        path: 'https://developer.mozilla.org/docs/Web/API/Document_Object_Model' },
    { name: 'Intl',                path: '/javascript/global_objects/intl' },
    { name: 'Callbacks',           path: '/javascript/global_objects/function' },
    { name: 'Closures',            path: 'https://developer.mozilla.org/docs/Web/JavaScript/Closures' },
    { name: 'Higher Order Functions', path: '/javascript/global_objects/function' },
    { name: 'Array Methods Advanced', path: '/javascript/global_objects/array' },
    { name: 'Modules',             path: '/javascript/statements/import' },
    { name: 'Classes',             path: '/javascript/classes' },
    { name: 'Promises',            path: '/javascript/global_objects/promise' },
    { name: 'async / await',       path: '/javascript/statements/async_function' },
    { name: 'Prototypes',          path: '/javascript/global_objects/object/getprototypeof' },
    { name: 'Regular Expressions', path: '/javascript/regular_expressions' },
    { name: 'Recursion',           path: '/javascript/functions' },
    { name: 'Iterators',           path: '/javascript/global_objects/iterator' },
    { name: 'Generators',          path: '/javascript/global_objects/generator' },
    { name: 'Symbols',             path: '/javascript/global_objects/symbol' },
    { name: 'Event Loop',          path: '/javascript/execution_model' },
    { name: 'Proxy / Reflect',     path: '/javascript/global_objects/proxy' },
    { name: 'WeakMap / WeakSet',   path: '/javascript/global_objects/weakmap' },
    { name: 'Memory Management',   path: 'https://developer.mozilla.org/docs/Web/JavaScript/Memory_management' },
  ];

  const normKey = s => s.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
  const freshPrefs2 = await chrome.storage.local.get('masteredPrereqs');
  const masteredObj2 = freshPrefs2.masteredPrereqs || {};
  const mastered2 = new Set(Object.keys(masteredObj2).filter(k => masteredObj2[k] === 2));

  let nextSuggestion = null;
  if (mastered2.size === 0) {
    nextSuggestion = PREREQ_CHAIN[0];
  } else {
    let highestIdx = -1;
    PREREQ_CHAIN.forEach((p, i) => { if (mastered2.has(normKey(p.name))) highestIdx = i; });
    nextSuggestion = PREREQ_CHAIN.slice(highestIdx + 1).find(p => !mastered2.has(normKey(p.name)));
    if (!nextSuggestion) nextSuggestion = PREREQ_CHAIN.find(p => !mastered2.has(normKey(p.name)));
  }

  // Ne pas suggérer la page courante
  if (nextSuggestion && currentPath === nextSuggestion.path) {
    const idx = PREREQ_CHAIN.findIndex(p => p.path === currentPath);
    nextSuggestion = PREREQ_CHAIN[idx + 1] || null;
  }

  if (nextSuggestion) {
    const fullUrl = nextSuggestion.path.startsWith('http')
      ? nextSuggestion.path
      : `https://devdocs.io${nextSuggestion.path}`;
    // Retirée ici, juste avant l'ajout, et pas au début : applyBadges peut tourner
    // deux fois en parallèle (await plus haut), ce qui créait deux suggestions.
    document.querySelectorAll('.mdn-next-reading').forEach(el => el.remove());
    const nextEl = document.createElement('div');
    nextEl.className = 'mdn-next-reading';
    nextEl.innerHTML = `
      <div class="mdn-next-title">💡 Suggested next reading</div>
      <div class="mdn-next-intro">Based on your current level, DevDocs recommends:</div>
      <a class="mdn-next-link" href="${fullUrl}">📖 ${nextSuggestion.name} →</a>
    `;
    const lastH = [...page.querySelectorAll('h2, h3')].pop();
    if (lastH) lastH.insertAdjacentElement('afterend', nextEl);
    else page.appendChild(nextEl);
  }

  await chrome.storage.local.set({ counts });
}

// ── Observer les changements de navigation dans DevDocs ──
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      if (node.nodeType === 1 && (
        node.classList?.contains('_page') ||
        node.querySelector?.('._page')
      )) {
        setTimeout(applyBadges, 400);
        return;
      }
    }
  }
});

const container = document.querySelector('._content') || document.body;
observer.observe(container, { childList: true, subtree: true });
setTimeout(applyBadges, 600);

// ── Répondre au popup ──
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_COUNTS') {
    chrome.storage.local.get('counts', ({ counts }) => {
      sendResponse({ counts: counts || { beginner: 0, intermediate: 0, advanced: 0, unevaluated: 0 } });
    });
    return true;
  }
});
