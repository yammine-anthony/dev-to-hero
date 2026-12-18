// MDN Level Indicator — content script v1.3

async function _dthRun() {
  const prefs = await chrome.storage.local.get(['enabled', 'showBeginner', 'showIntermediate', 'showAdvanced', 'showUnevaluated', 'masteredPrereqs', 'readSections', 'userVotes']);
  if (prefs.enabled === false) return;

  // ── Attendre le rendu JS si nécessaire (SPA comme react.dev) ──
  if (SITE_CONFIG.waitForContent) {
    await new Promise(resolve => {
      // Attendre les headings dans le conteneur article, pas dans la sidebar
      const articleSel = SITE_CONFIG.articleSelector || 'article, main';
      const headingSel = SITE_CONFIG.headingSelector || 'h2, h3';
      const hasContent = () => {
        const container = document.querySelector(articleSel);
        return container && container.querySelectorAll(headingSel).length > 0;
      };
      if (hasContent()) { resolve(); return; }
      const obs = new MutationObserver(() => {
        if (hasContent()) { obs.disconnect(); resolve(); }
      });
      obs.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => { obs.disconnect(); resolve(); }, 5000);
    });
    // Délai supplémentaire pour laisser React finir le rendu complet
    await new Promise(r => setTimeout(r, 800));
  }

  const showBeginner     = prefs.showBeginner    !== false;
  const showIntermediate = prefs.showIntermediate !== false;
  const showAdvanced     = prefs.showAdvanced     !== false;
  const showUnevaluated  = prefs.showUnevaluated  !== false;

  // Pas de badges sur les homepages
  if (SITE_CONFIG.isHomepage && SITE_CONFIG.isHomepage()) return;

  // Vérification directe pour javascript.info dont la homepage est tricky
  if (SITE_CONFIG.name === 'javascript.info') {
    const p = window.location.pathname;
    if (p === '/' || p === '' || p.replace(/\/+/g, '/') === '/') return;
  }
  const masteredPrereqs = prefs.masteredPrereqs || {};
  const readSections    = prefs.readSections    || {};
  const userVotes       = prefs.userVotes       || {};
  const isFrench        = SITE_CONFIG.getLang().startsWith('fr');

  const STRINGS = {
    fr: {
      beginner:       '🟢 Débutant',
      intermediate:   '🟡 Intermédiaire',
      advanced:       '🔴 Avancé',
      titleBeginner:  'Concept fondamental — à lire maintenant',
      titleInter:     'Nécessite des bases — reviens-y après les fondamentaux',
      titleAdv:       'Concept complexe — inutile de t\'y attarder au début',
      prereqLabel:    '📌 Prérequis conseillés : ',
      hiddenNotice:   '🙈 Section masquée (Mode Focus Débutant)',
      stateNone:      '○ Non vu — cliquer pour marquer comme abordé',
      stateApproached:'👁 Abordé — cliquer pour marquer comme maîtrisé',
      stateMastered:  '✓ Maîtrisé — cliquer pour remettre à zéro',
      checkTitle:     'Cliquer pour marquer comme maîtrisé',
      uncheckTitle:   'Maîtrisé ✓ — cliquer pour retirer',
      linkTitle:      'Ouvrir la page de référence',
      markRead:       '☐ Marquer comme lu',
      markReadDone:   '✅ Lu',
      bannerTitle:    '📊 Résumé de la page',
      bannerRead:     'Temps de lecture estimé :',
      bannerMin:      'min',
      bannerReady:    '✅ Tu as tous les prérequis pour cette page !',
      bannerMissing:  '⚠️ Prérequis non encore maîtrisés :',
      densityPlus:    '+ = nombreux prérequis à maîtriser avant cette section',
      studyBtn:       '📋 Exporter le plan d\'étude',
      studyTitle:     'Plan d\'étude — ',
      studyBeginner:  '🟢 DÉBUTANT',
      studyInter:     '🟡 INTERMÉDIAIRE',
      studyAdv:       '🔴 AVANCÉ',
      studyPrereq:    'Prérequis : ',
      studyRead:      '✅ Lu',
      studyUnread:    '⬜ Non lu',
      studyMastered:  '✓ maîtrisé',
      studyToLearn:   'à acquérir',
      nextTitle:      '💡 Suggestion de lecture suivante',
      nextIntro:      'Basé sur ton niveau actuel, voici ce que MDN te recommande :',
      nextNone:       'Tu as parcouru tous les niveaux de cette page — explore une autre méthode !',
      voteWrong:      'Ce niveau semble incorrect — cliquer pour signaler',
      voteOptions:    ['🟢 Débutant', '🟡 Intermédiaire', '🔴 Avancé'],
      voteThanks:     '✓ Signalé, merci !',
      voteCancel:     'Annuler',
      voteLabel:      '✎',
      unevaluated:    'Non évalué',
      unevalTitle:    'Section non encore évaluée — en cours d\'analyse',
    },
    en: {
      beginner:       '🟢 Beginner',
      intermediate:   '🟡 Intermediate',
      advanced:       '🔴 Advanced',
      titleBeginner:  'Core concept — read this now',
      titleInter:     'Requires basics — come back after the fundamentals',
      titleAdv:       'Complex concept — no need to focus on this at the start',
      prereqLabel:    '📌 Recommended prerequisites: ',
      hiddenNotice:   '🙈 Section hidden (Beginner Focus Mode)',
      stateNone:      '○ Not seen — click to mark as approached',
      stateApproached:'👁 Approached — click to mark as mastered',
      stateMastered:  '✓ Mastered — click to reset',
      checkTitle:     'Click to mark as mastered',
      uncheckTitle:   'Mastered ✓ — click to unmark',
      linkTitle:      'Open reference page',
      markRead:       '☐ Mark as read',
      markReadDone:   '✅ Read',
      bannerTitle:    '📊 Page summary',
      bannerRead:     'Estimated reading time:',
      bannerMin:      'min',
      bannerReady:    '✅ You have all the prerequisites for this page!',
      bannerMissing:  '⚠️ Prerequisites not yet mastered:',
      densityPlus:    '+ = many prerequisites to master before this section',
      studyBtn:       '📋 Export study plan',
      studyTitle:     'Study plan — ',
      studyBeginner:  '🟢 BEGINNER',
      studyInter:     '🟡 INTERMEDIATE',
      studyAdv:       '🔴 ADVANCED',
      studyPrereq:    'Prerequisites: ',
      studyRead:      '✅ Read',
      studyUnread:    '⬜ Not read',
      studyMastered:  '✓ mastered',
      studyToLearn:   'to learn',
      nextTitle:      '💡 Suggested next reading',
      nextIntro:      'Based on your current level, MDN recommends:',
      nextNone:       'You have covered all levels on this page — explore another method!',
      voteWrong:      'This level seems incorrect — click to report',
      voteOptions:    ['🟢 Beginner', '🟡 Intermediate', '🔴 Advanced'],
      voteThanks:     '✓ Reported, thanks!',
      voteCancel:     'Cancel',
      voteLabel:      '✎',
      unevaluated:    'Not evaluated',
      unevalTitle:    'Section not yet evaluated — analysis in progress',
    },
  };

  const S      = isFrench ? STRINGS.fr : STRINGS.en;
  const labels = {
    beginner:     { text: S.beginner,     title: S.titleBeginner },
    intermediate: { text: S.intermediate, title: S.titleInter    },
    advanced:     { text: S.advanced,     title: S.titleAdv      },
  };

  // Sélection robuste de l'article et des headings
  // On cherche le conteneur le plus précis qui contient des h2/h3
  function findArticle() {
    // Essayer chaque sélecteur dans l'ordre jusqu'à trouver un conteneur avec des headings
    const selectors = SITE_CONFIG.articleSelector.split(',').map(s => s.trim());
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.querySelectorAll('h2, h3').length > 0) return el;
    }
    // Fallback : document.body
    return document.body;
  }

  const article  = findArticle();
  let headings = article.querySelectorAll(SITE_CONFIG.headingSelector);

  // Pages Glossary MDN — tout le contenu est dans un bloc sans sous-titres
  // On badge TOUJOURS le h1 comme section principale, peu importe les autres headings
  const isGlossaryPage = window.location.pathname.includes('/Glossary/');
  if (isGlossaryPage) {
    const h1 = document.querySelector('h1');
    if (h1) headings = [h1, ...headings];
  }

  // Pages Reference, Guide ET Learn MDN — badger aussi le H1
    const isReferencePage = window.location.pathname.includes('/Reference/');
    const isGuidePage = window.location.pathname.includes('/Guide/') ||
                        window.location.pathname.includes('/Guides/');
    const isLearnPage = window.location.pathname.includes('/Learn_web_development/');
    const isJsInfo = window.location.hostname.includes('javascript.info');
    if (isReferencePage || isGuidePage || isLearnPage || isJsInfo) {
      const h1 = document.querySelector('h1');
      if (h1) headings = [h1, ...headings];
    }
  if (headings.length === 0) return;

  const filteredHeadings = [...headings];

  // URLs MDN avec chemins relatifs — la langue est ajoutée dynamiquement
  const PREREQ_PATHS = {

    // ── Rang 1 — Fondations absolues ─────────────────────────────────────
    'variables':              '/docs/Learn_web_development/Core/Scripting/Variables',
    'variable':               '/docs/Learn_web_development/Core/Scripting/Variables',
    'primitive types':        '/docs/Web/JavaScript/Guide/Data_structures#primitive_values',

    // ── Rang 2 — Bases du langage ─────────────────────────────────────────
    'operators':              '/docs/Web/JavaScript/Guide/Expressions_and_operators',
    'comparison operators':   '/docs/Web/JavaScript/Guide/Expressions_and_operators',
    'conditions':             '/docs/Learn_web_development/Core/Scripting/Conditionals',
    'conditions (if/else)':   '/docs/Learn_web_development/Core/Scripting/Conditionals',
    'arrays':                 '/docs/Learn_web_development/Core/Scripting/Arrays',
    'tableaux':               '/docs/Learn_web_development/Core/Scripting/Arrays',
    'basic arrays':           '/docs/Learn_web_development/Core/Scripting/Arrays',
    'tableaux simples':       '/docs/Learn_web_development/Core/Scripting/Arrays',
    'basic objects':          '/docs/Web/JavaScript/Guide/Working_with_objects',
    'objets simples':         '/docs/Web/JavaScript/Guide/Working_with_objects',
    'number':                 '/docs/Web/JavaScript/Reference/Global_Objects/Number',
    'math':                   '/docs/Web/JavaScript/Reference/Global_Objects/Math',

    // ── Rang 3 — Intermédiaire bas ────────────────────────────────────────
    'template literals':      '/docs/Web/JavaScript/Reference/Template_literals',
    'type coercion':          '/docs/Web/JavaScript/Guide/Data_structures#type_coercion',
    'loops':                  '/docs/Learn_web_development/Core/Scripting/Loops',
    'boucles':                '/docs/Learn_web_development/Core/Scripting/Loops',
    'functions':              '/docs/Learn_web_development/Core/Scripting/Functions',
    'fonctions':              '/docs/Learn_web_development/Core/Scripting/Functions',
    'date':                   '/docs/Web/JavaScript/Reference/Global_Objects/Date',

    // ── Rang 4 — Intermédiaire ────────────────────────────────────────────
    'string methods':         '/docs/Web/JavaScript/Reference/Global_Objects/String',
    'array methods basic':    '/docs/Web/JavaScript/Reference/Global_Objects/Array',
    'spread / rest':          '/docs/Web/JavaScript/Reference/Operators/Spread_syntax',
    'json':                   '/docs/Web/JavaScript/Reference/Global_Objects/JSON',
    'bigint':                 '/docs/Web/JavaScript/Reference/Global_Objects/BigInt',
    'map':                    '/docs/Web/JavaScript/Reference/Global_Objects/Map',
    'set':                    '/docs/Web/JavaScript/Reference/Global_Objects/Set',

    // ── Rang 5 — Intermédiaire haut ───────────────────────────────────────
    'this':                   '/docs/Web/JavaScript/Reference/Operators/this',
    'scope':                  '/docs/Web/JavaScript/Guide/Functions#function_scopes_and_closures',
    'portée (scope)':         '/docs/Web/JavaScript/Guide/Functions#function_scopes_and_closures',
    'destructuring':          '/docs/Web/JavaScript/Reference/Operators/Destructuring',
    'error handling':         '/docs/Web/JavaScript/Guide/Control_flow_and_error_handling',
    'error handling (try/catch)': '/docs/Web/JavaScript/Guide/Control_flow_and_error_handling',
    "gestion d'erreurs (try/catch)": '/docs/Web/JavaScript/Guide/Control_flow_and_error_handling',
    'dom & events':           '/docs/Learn_web_development/Core/Scripting/DOM_scripting',
    'dom et événements':      '/docs/Learn_web_development/Core/Scripting/DOM_scripting',
    'dom and events':         '/docs/Learn_web_development/Core/Scripting/DOM_scripting',
    'intl':                   '/docs/Web/JavaScript/Reference/Global_Objects/Intl',

    // ── Rang 6 — Avancé bas ───────────────────────────────────────────────
    'callbacks':              '/docs/Learn_web_development/Extensions/Async_JS/Introducing',
    'closures':               '/docs/Web/JavaScript/Guide/Closures',
    'higher order functions': '/docs/Web/JavaScript/Guide/Functions',
    'array methods advanced': '/docs/Web/JavaScript/Reference/Global_Objects/Array',
    'modules':                '/docs/Web/JavaScript/Guide/Modules',
    'modules (import/export)':'/docs/Web/JavaScript/Guide/Modules',
    'javascript modules':     '/docs/Web/JavaScript/Guide/Modules',
    'classes':                '/docs/Web/JavaScript/Guide/Using_classes',
    'promises':               '/docs/Web/JavaScript/Guide/Using_promises',
    'async / await':          '/docs/Web/JavaScript/Reference/Statements/async_function',
    'advanced functional patterns': '/docs/Web/JavaScript/Guide/Functions',
    'patterns fonctionnels avancés': '/docs/Web/JavaScript/Guide/Functions',

    // ── Rang 7 — Avancé ───────────────────────────────────────────────────
    'prototypes':             '/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain',
    'prototype chain':        '/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain',
    'chaîne de prototypes':   '/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain',
    'regular expressions':    '/docs/Web/JavaScript/Guide/Regular_expressions',
    'recursion':              '/docs/Web/JavaScript/Guide/Functions#recursion',
    'iterators':              '/docs/Web/JavaScript/Guide/Iterators_and_generators',

    // ── Rang 8 — Avancé haut ─────────────────────────────────────────────
    'generators':             '/docs/Web/JavaScript/Guide/Iterators_and_generators',
    'symbols':                '/docs/Web/JavaScript/Reference/Global_Objects/Symbol',
    'event loop':             '/docs/Web/JavaScript/Event_loop',
    'proxy / reflect':        '/docs/Web/JavaScript/Guide/Meta_programming',

    // ── Rang 9 — Expert ───────────────────────────────────────────────────
    'weakmap / weakset':      '/docs/Web/JavaScript/Reference/Global_Objects/WeakMap',
    'memory management':      '/docs/Web/JavaScript/Guide/Memory_management',
    'advanced oop':           '/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain',
    'poo avancée':            '/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain',
    'atomics':                '/docs/Web/JavaScript/Reference/Global_Objects/Atomics',
    'arraybuffer':            '/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer',
    'disposablestack':        '/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack',
    'sharedarraybuffer':      '/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer',
    'finalizationregistry':   '/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry',
  };

  // Map des topics vers les URLs par site
  const PREREQ_URLS_BY_SITE = {
    'javascript.info': {
      'variables':            'https://javascript.info/variables',
      'variable':             'https://javascript.info/variables',
      'conditions':           'https://javascript.info/ifelse',
      'conditions (if/else)': 'https://javascript.info/ifelse',
      'loops':                'https://javascript.info/while-for',
      'boucles':              'https://javascript.info/while-for',
      'functions':            'https://javascript.info/function-basics',
      'fonctions':            'https://javascript.info/function-basics',
      'arrays':               'https://javascript.info/array',
      'tableaux':             'https://javascript.info/array',
      'basic arrays':         'https://javascript.info/array',
      'tableaux simples':     'https://javascript.info/array',
      'objects':              'https://javascript.info/object',
      'basic objects':        'https://javascript.info/object',
      'callbacks':            'https://javascript.info/callbacks',
      'closures':             'https://javascript.info/closure',
      'classes':              'https://javascript.info/classes',
      'promises':             'https://javascript.info/promise-basics',
      'async / await':        'https://javascript.info/async-await',
      'prototypes':           'https://javascript.info/prototype-inheritance',
      'modules':              'https://javascript.info/modules-intro',
      'scope':                'https://javascript.info/closure',
      'generators':           'https://javascript.info/generators',
    },
  };

  function getPrereqUrl(text) {
    const key  = (text || '').toLowerCase().trim();
    const host = window.location.hostname;

    // Chercher d'abord dans les URLs spécifiques au site courant
    for (const [domain, urls] of Object.entries(PREREQ_URLS_BY_SITE)) {
      if (host.includes(domain) && urls[key]) return urls[key];
    }

    // Fallback : MDN avec la bonne langue
    const path = PREREQ_PATHS[key];
    if (!path) return null;
    const langMatch = window.location.pathname.match(/^\/([a-z]{2}(?:-[A-Z]{2})?)\/docs/);
    const lang = langMatch ? langMatch[1] : 'en-US';
    return `https://developer.mozilla.org/${lang}${path}`;
  }

    const counts     = { beginner: 0, intermediate: 0, advanced: 0, unevaluated: 0 };
  const studyItems = [];
  const allPrereqs = new Set();

  // ── Vérifier si la page est couverte par les mappings ──
  const urlPath = window.location.pathname;
  const hostname = window.location.hostname;

  // Normaliser l'URL selon le site
  let urlNorm;
  if (hostname === 'react.dev') {
    // react.dev : /reference/react/useState → /docs/react/reference/react/usestate
    // La casse camelCase est normalisée en minuscules pour le lookup
    urlNorm = '/docs/react' + urlPath.toLowerCase();
  } else {
    // MDN : supprimer préfixe langue + normaliser CSS
    urlNorm = urlPath
      .replace(/^\/[a-z]{2}(-[A-Z]{2})?\//, '/')
      .replace(/\/docs\/Web\/CSS\/Reference\/Properties\//i, '/docs/Web/CSS/')
      .replace(/\/docs\/Web\/CSS\/Reference\//i, '/docs/Web/CSS/')
      .replace(/\/docs\/Web\/CSS\/Guides\/([^/]+)/i, (_, n) => '/docs/Web/CSS/CSS_' + n.toLowerCase());
  }
  const urlPathLower = urlNorm.toLowerCase();
  // fr.javascript.info : matching de section FR non implémenté → ne pas afficher de badges
  // (sinon badges dupliqués via fallback, trompeurs pour l'utilisateur)
  const isJsInfoFr = hostname === 'fr.javascript.info';
  const pageKnown = !isJsInfoFr && Object.keys(PAGE_MAPPINGS).some(key => urlPathLower.includes(key.toLowerCase()));
  console.log('[DTH-CHECK] url:', urlPath);
  console.log('[DTH-CHECK] pageKnown:', pageKnown);
  console.log('[DTH-CHECK] PAGE_MAPPINGS keys count:', Object.keys(PAGE_MAPPINGS).length);
  if (!pageKnown) {
    const matchTryCatch = Object.keys(PAGE_MAPPINGS).filter(k => k.toLowerCase().includes('try'));
    console.log('[DTH-CHECK] try keys in mappings:', matchTryCatch);
  }
  if (!pageKnown) {
    // Afficher une bannière discrète "page non encore analysée"
    const unknownBanner = document.createElement('div');
    unknownBanner.className = 'mdn-unknown-page';
    unknownBanner.innerHTML = `
      <span style="font-size:16px">🔬</span>
      <span>${isFrench
        ? 'Cette page n\'est pas encore analysée par Dev to Hero.'
        : 'This page is not yet analyzed by Dev to Hero.'
      }</span>
    `;
    const articleEl = findArticle();
    const firstH2 = articleEl.querySelector('h2');
    const isJsInfo = SITE_CONFIG.name === 'javascript.info';
    const pageHeader = document.querySelector('.main__header') || document.querySelector('h1');
    if (firstH2 && !isJsInfo) {
      firstH2.insertAdjacentElement('beforebegin', unknownBanner);
    } else if (pageHeader) {
      // Pas de sidebar équivalente à MDN (ex: fr.javascript.info)
      // → bannière dans le flux, avant le breadcrumb/titre principal
      pageHeader.insertAdjacentElement('beforebegin', unknownBanner);
    } else {
      document.body.prepend(unknownBanner);
    }
    return; // Pas de badges sur les pages inconnues
  }

  // ── Mise à jour temps réel de la bannière ──
  function updateBanner() {
    const total    = studyItems.length;
    const readNow  = studyItems.filter(i => i.isRead).length;
    const pct      = total > 0 ? Math.round((readNow / total) * 100) : 0;
    const bar      = document.querySelector('.mdn-progress-bar');
    const counter  = document.querySelector('.mdn-bs-progress');
    if (bar)     bar.style.width = pct + '%';
    if (counter) counter.textContent = '📖 ' + readNow + '/' + total + ' (' + pct + '%)';
  }

  // ════════════════════════════════════════════════
  //  PARCOURS DES SECTIONS
  // ════════════════════════════════════════════════
  let insideExcludedH2 = false;
  filteredHeadings.forEach(heading => {
    // Extraire le texte du heading en ignorant les commentaires et nos badges injectés
    const rawTitle = [...heading.childNodes]
      .filter(n => n.nodeType === 3)  // text nodes uniquement
      .map(n => n.textContent)
      .join(' ')
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    // Fallback si pas de text node direct
    const title = rawTitle || heading.textContent
      .replace(/lit-node\s*\d*/gi, '')
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const titleKey = title.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

    // ?? Tracking des H2 exclus pour ignorer leurs H3 enfants ?????
    // Sur les pages Reference : on exclut les H2 de navigation (constructor, instance methods, etc.)
    // Sur les pages Guide : ces H2 sont du vrai contenu pédagogique, on ne les exclut PAS
    if (heading.tagName === 'H2') {
      const titleNormCheck = title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const isReferencePageCtx = window.location.pathname.includes('/Reference/');
      const EXCLUDED_H2S_REFERENCE = [
        // EN
        'syntax', 'parameters', 'return value', 'exceptions', 'value',
        'specifications', 'specification', 'browser compatibility',
        'constructor', 'static methods', 'static properties',
        'instance methods', 'instance properties',
        // FR
        'syntaxe', 'parametres', 'valeur de retour', 'exceptions', 'valeur',
        'specifications', 'compatibilite des navigateurs',
        'constructeur', 'methodes statiques', 'proprietes statiques',
        "methodes d instance", "proprietes d instance",
        'methodes statiques', 'proprietes statiques',
      ];
      const EXCLUDED_H2S_ALL = [
        // EN
        'syntax', 'parameters', 'return value', 'exceptions', 'value',
        'specifications', 'specification', 'browser compatibility',
        // FR
        'syntaxe', 'parametres', 'valeur de retour', 'valeur',
        'specifications', 'compatibilite des navigateurs',
      ];
      const excludeList = isReferencePageCtx ? EXCLUDED_H2S_REFERENCE : EXCLUDED_H2S_ALL;
      insideExcludedH2 = excludeList.some(e => titleNormCheck === e);
    }
    if (heading.tagName === 'H3' && insideExcludedH2) return;


    let context = '';
    let el = heading.nextElementSibling;
    let c  = 0;
    while (el && !['H2', 'H3'].includes(el.tagName) && c < 2) {
      context += el.textContent.trim().slice(0, 300) + ' ';
      el = el.nextElementSibling;
      c++;
    }


    // Cas spécial : section "Comments" de javascript.info (commentaires utilisateurs)
    // On détecte via la position dans la page — c'est toujours la dernière section
    const titleClean = title.replace(/[^ -]/g, '').trim().toLowerCase();
    if (titleClean === 'comments' && SITE_CONFIG.name === 'javascript.info') {
      // Vérifier si c'est bien la section utilisateur : elle contient "read this before commenting"
      const fullContext = heading.parentElement?.textContent?.toLowerCase() || '';
      if (fullContext.includes('read this before') || fullContext.includes('submit a github') || context.length < 50) return;
    }

    // Filtre par ID MDN — toutes les sections structurelles standard ont des IDs connus
    const headingId = (heading.id || '').toLowerCase();
    // Normaliser l'ID aussi (MDN FR utilise des IDs avec accents)
    const normalizeId = s => (s || '').normalize('NFD')
      .replace(/[̀-ͯ]/g, '').toLowerCase();
    const headingIdNorm = normalizeId(heading.id || '');

    const SKIP_IDS = [
      // Sections structurelles MDN standard EN
      'try_it', 'syntax',
      'examples', 'specifications', 'specification', 'browser_compatibility',
      'see_also', 'notes', 'usage_notes', 'exceptions', 'summary',
      // Sections structurelles MDN FR (IDs normalisés)
      'exemple_interactif',                                     // widget "Try it" FR
      'syntaxe', 'parametres', 'valeur_de_retour', 'exemples',
      'voir_aussi', 'notes_de_compatibilite', 'notes_dutilisation',

      // Sections de fin de page MDN
      'feedback', 'help-improve', 'help_improve', 'further_reading',
      // Sections FR (normalisées — accents retirés)
      'specifications', 'compatibilite_des_navigateurs', 'voir_aussi',
      'compatibilite', 'specificite',
      // Sections spécifiques
      'instance_methods', 'instance_properties', 'static_methods',
      'static_properties', 'inheritance', 'related_topics',
    ];
    if (SKIP_IDS.some(id => headingIdNorm === id || headingIdNorm.startsWith(id))) return;

    // "Description" : ignorer seulement si le contenu est court (< 300 chars)
    // Si c'est long, c'est du vrai contenu pédagogique
    // Description toujours badgée — retrait du filtre sur la longueur
    // if (headingIdNorm === 'description' && context.length < 200) return;

    // Filtre par texte en backup
    const titleNorm = (title || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[ ]/g, ' ')
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/ +/g, ' ')
      .trim();

    // Exclure les H3 qui sont de simples labels d'exemples sans valeur pédagogique
    if (/^example\s*\d*$/.test(titleNorm) ||
        /^example\s*\d*\s*not evaluated$/.test(titleNorm) ||
        /^example\s*\d*\s*:?\s*$/.test(titleNorm) ||
        titleNorm === 'not evaluated') return;

    // Exclure les sections "Example N: ..." dont le contenu est uniquement du code
    if (/^example\s*\d+\s*:/i.test(title.trim())) {
      // Chercher un <p> avec du vrai texte (au moins 20 chars, pas juste "JS" ou "HTML")
      let hasRealText = false;
      let sib = heading.nextElementSibling;
      let count = 0;
      while (sib && !['H2','H3'].includes(sib.tagName) && count < 5) {
        if (sib.tagName === 'P') {
          const t = sib.textContent.trim();
          if (t.length > 20 && !/^(js|html|css|python|bash|shell|typescript)$/i.test(t)) {
            hasRealText = true;
            break;
          }
        }
        sib = sib.nextElementSibling;
        count++;
      }
      if (!hasRealText) return;
    }

    const SKIP_PATTERNS = [
      'aider a ameliorer', 'aidez a ameliorer', 'help improve',
      'was this page', 'cette page vous',
      'voir aussi', 'see also',
      'specifications', 'specification',
      'browser compatibility', 'compatibilite',
      'dans cet article', 'in this article',
      'apprendre a contribuer', 'learn how to contribute',
      'found a problem', 'signaler un probleme',
      'more information', 'plus d information', 'more resources',
    ];
    // Titres exacts structurels — filtrés seulement si le titre EST exactement ce mot
    const SKIP_EXACT = [
      // EN
      'parameters', 'syntax', 'return value', 'examples', 'notes', 'constructor', 'tools',
      'summary', 'see also', 'further reading', "what's next", 'next steps',
      // FR
      'syntaxe', 'paramètres', 'valeur de retour', 'exemples', 'notes', 'constructeur',
      'constructeur', 'méthodes statiques', 'méthodes des instances',
      'propriétés des instances', 'propriétés statiques', 'voir aussi', 'résumé',
    ];
    if (SKIP_EXACT.some(p =>
      p.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/ +/g, ' ').trim() === titleNorm
    )) return;
    if (SKIP_PATTERNS.some(p => titleNorm.includes(p))) return;

    // Sur les pages Learn, les sections d'exercice n'ont pas de badge
    const isLearnPage = window.location.pathname.includes('/Learn');
    if (isLearnPage) {
      const exerciseKeywords = [
        'challenge', 'défi', 'exercise', 'exercice', 'test your', 'testez',
        'active learning', 'apprentissage actif', 'try it', 'essayez',
        'practice', 'pratique', 'playable', 'your turn', 'à vous',
        'fixing capitalization', 'fixing the code', 'making new', 'corriger',
        'hands-on', 'en pratique', 'printing those', 'play ',
      ];
      if (exerciseKeywords.some(kw => titleNorm.includes(kw))) return;
    }

    // ── Lookup dans les mappings explicites ──
    const urlPath       = window.location.pathname;
    const mappingResult = lookupMapping(urlPath, title);

    let level, prerequisite;

    if (mappingResult === undefined) {
      // Page inconnue — pas de badge
      return;
    } else if (mappingResult === null) {
      // Section non mappée — fallback sur 'description' de la page
      const fallback = lookupMapping(urlPath, 'description');
      if (fallback) {
        level        = fallback.level;
        prerequisite = { mandatory: fallback.prereqs.m, optional: fallback.prereqs.o };
      } else {
        // Vraiment non évalué — badge bleu
        const badgeUneval = document.createElement('span');
        badgeUneval.className   = 'mdn-level-badge mdn-level-unevaluated';
        badgeUneval.textContent = S.unevaluated;
        badgeUneval.title       = S.unevalTitle;
        if (!showUnevaluated) { heading.style.display = 'none'; return; }
        heading.appendChild(badgeUneval);
        counts.unevaluated++;
        studyItems.push({ title, titleKey, level: 'unevaluated', prerequisite: null, isRead: !!readSections[titleKey] });
        return;
      }
    } else {
      // Mapping trouvé — résultat garanti
      level        = mappingResult.level;
      prerequisite = {
        mandatory: mappingResult.prereqs.m,
        optional:  mappingResult.prereqs.o,
      };
    }

    if (!level) return;
    const label   = labels[level];
    const isRead  = !!readSections[titleKey];
    counts[level]++;

    // Collecter prérequis pour la bannière
    if (prerequisite) {
      [...(prerequisite.mandatory || []), ...(prerequisite.optional || [])]
        .forEach(p => allPrereqs.add(p));
    }

    // Stocker pour plan d'étude
    studyItems.push({ title, titleKey, level, prerequisite, isRead });

    // ── Mode Focus : masquer les niveaux désactivés ──
    const levelVisible = (level === 'beginner' && showBeginner) ||
                         (level === 'intermediate' && showIntermediate) ||
                         (level === 'advanced' && showAdvanced);

    if (!levelVisible) {
      heading.style.opacity = '0.3';
      let next = heading.nextElementSibling;
      while (next && !['H2', 'H3'].includes(next.tagName)) {
        next.style.display = 'none';
        next = next.nextElementSibling;
      }
      const badge = document.createElement('span');
      badge.className   = `mdn-level-badge mdn-level-${level}`;
      badge.textContent = label.text;
      badge.title       = S.hiddenNotice;
      heading.appendChild(badge);
      return;
    }

    // ── Badge niveau ──
    const badge = document.createElement('span');
    badge.className   = `mdn-level-badge mdn-level-${level}`;
    const mandatoryCount = (prerequisite?.mandatory || []).length;
    // Étoiles rouges : 2 mandatory → ★ / 3+ mandatory → ★★
    const starCount = mandatoryCount >= 3 ? 2 : mandatoryCount === 2 ? 1 : 0;
    const starStr   = '★'.repeat(starCount);
    badge.textContent = label.text;
    if (starCount > 0) {
      const stars = document.createElement('span');
      stars.textContent  = ' ' + starStr;
      stars.style.cssText = 'color:#dc2626;font-weight:bold;font-size:11px';
      badge.appendChild(stars);
    }
    badge.title = label.title + (starCount > 0 ? (isFrench ? ' — Nombreux prérequis requis' : ' — Many prerequisites required') : '');
    heading.appendChild(badge);

    // ── Bouton "Marquer comme lu" (toutes sections) ──
    const readBtn = document.createElement('span');
    readBtn.className   = `mdn-read-btn ${isRead ? 'mdn-read-btn-done' : ''}`;
    readBtn.textContent = isRead ? S.markReadDone : S.markRead;
    readBtn.addEventListener('click', async () => {
      const current = await chrome.storage.local.get('readSections');
      const rs      = current.readSections || {};
      if (rs[titleKey]) {
        delete rs[titleKey];
        readBtn.textContent = S.markRead;
        readBtn.classList.remove('mdn-read-btn-done');
        studyItems.find(i => i.titleKey === titleKey).isRead = false;
      } else {
        rs[titleKey] = true;
        readBtn.textContent = S.markReadDone;
        readBtn.classList.add('mdn-read-btn-done');
        studyItems.find(i => i.titleKey === titleKey).isRead = true;
      }
      await chrome.storage.local.set({ readSections: rs });
      updateBanner();
    });
    heading.appendChild(readBtn);

    // ── Bouton de vote (signaler niveau incorrect) ──
    const voteKey     = titleKey;
    const existingVote = userVotes[voteKey];

    const voteBtn = document.createElement('span');
    voteBtn.className   = `mdn-vote-btn ${existingVote ? 'mdn-vote-btn-done' : ''}`;
    voteBtn.textContent = existingVote ? `✓ ${existingVote}` : S.voteLabel;
    voteBtn.title       = existingVote ? S.voteThanks : S.voteWrong;

    if (!existingVote) {
      voteBtn.addEventListener('click', (e) => {
        e.stopPropagation();

        // Supprimer un éventuel menu déjà ouvert
        document.querySelectorAll('.mdn-vote-menu').forEach(m => m.remove());

        const levels  = ['beginner', 'intermediate', 'advanced'];
        const menu    = document.createElement('div');
        menu.className = 'mdn-vote-menu';

        levels.filter(l => l !== level).forEach(l => {
          const opt = document.createElement('div');
          opt.className   = 'mdn-vote-option mdn-vote-' + l;
          opt.textContent = l === 'beginner' ? S.voteOptions[0]
                          : l === 'intermediate' ? S.voteOptions[1] : S.voteOptions[2];
          opt.addEventListener('click', async (e2) => {
            e2.stopPropagation();
            const current = await chrome.storage.local.get('userVotes');
            const votes   = current.userVotes || {};
            votes[voteKey] = opt.textContent;
            await chrome.storage.local.set({ userVotes: votes });
            voteBtn.textContent = '✓ ' + opt.textContent;
            voteBtn.classList.add('mdn-vote-btn-done');
            voteBtn.title = S.voteThanks;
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

        // Fermer si clic ailleurs
        setTimeout(() => {
          document.addEventListener('click', () => menu.remove(), { once: true });
        }, 10);
      });
    }
    heading.appendChild(voteBtn);

    // ── Prérequis avec chips cliquables ──
    if (prerequisite && (prerequisite.mandatory.length > 0 || prerequisite.optional.length > 0)) {
      const prereqEl = document.createElement('div');
      prereqEl.className = `mdn-prereq mdn-prereq-${level}`;

      const labelSpan = document.createElement('span');
      labelSpan.textContent = S.prereqLabel;
      prereqEl.appendChild(labelSpan);

      const sortedMandatory = prerequisite.mandatory
        .map(p => ({ text: p, required: true }))
        .sort((a, b) => (PREREQ_RANKS[a.text] || 99) - (PREREQ_RANKS[b.text] || 99));
      const sortedOptional = prerequisite.optional
        .map(p => ({ text: p, required: false }))
        .sort((a, b) => (PREREQ_RANKS[a.text] || 99) - (PREREQ_RANKS[b.text] || 99));
      allItems = [...sortedMandatory, ...sortedOptional];

      allItems.forEach((item, i) => {
        const key   = item.text.toLowerCase().replace(/\s+/g, '_');
        // 3 états : 0=non vu, 1=abordé, 2=maîtrisé
        // Compatibilité avec l'ancien format boolean
        const raw   = masteredPrereqs[key];
        const state = raw === true ? 2 : (raw === 1 ? 1 : (raw === 2 ? 2 : 0));

        const stateConfig = [
          { label: '○', suffix: '',    cls: '',                title: S.stateNone,      color: '' },
          { label: '👁', suffix: ' 👁', cls: 'prereq-approached', title: S.stateApproached, color: '' },
          { label: '★', suffix: ' ✓',  cls: 'prereq-mastered',  title: S.stateMastered,   color: '' },
        ];

        const wrapper = document.createElement('span');
        wrapper.style.cssText = 'display:inline-flex;align-items:center;gap:2px;margin:2px 4px 2px 0';

        const chip = document.createElement('span');
        const prefix = item.required ? '★ ' : '○ ';
        chip.className   = `prereq-chip ${item.required ? 'prereq-required' : 'prereq-optional'} ${stateConfig[state].cls}`;
        chip.textContent = prefix + item.text + stateConfig[state].suffix;
        chip.title       = stateConfig[state].title;
        chip.dataset.key = key;
        chip.dataset.state = state;

        chip.addEventListener('click', async () => {
          const current = await chrome.storage.local.get('masteredPrereqs');
          const mp = current.masteredPrereqs || {};
          const curState = parseInt(chip.dataset.state) || 0;
          const newState = (curState + 1) % 3;

          if (newState === 0) delete mp[key];
          else mp[key] = newState;
          await chrome.storage.local.set({ masteredPrereqs: mp });

          // Synchroniser TOUTES les chips de la page avec la même clé
          document.querySelectorAll(`.prereq-chip[data-key="${key}"]`).forEach(c => {
            const req = c.classList.contains('prereq-required');
            const pfx = req ? '★ ' : '○ ';
            c.dataset.state = newState;
            c.className = `prereq-chip ${req ? 'prereq-required' : 'prereq-optional'} ${stateConfig[newState].cls}`;
            c.textContent = pfx + item.text + stateConfig[newState].suffix;
            c.title = stateConfig[newState].title;
          });
        });

        wrapper.appendChild(chip);

        // Bouton lien 🔗 si une URL existe pour ce prérequis
        const url = getPrereqUrl(item.text);
        if (url) {
          const link = document.createElement('a');
          link.href      = url;
          link.target    = '_blank';
          link.rel       = 'noopener';
          link.title     = S.linkTitle;
          link.textContent = '🔗';
          link.style.cssText = 'font-size:11px;text-decoration:none;opacity:0.6;cursor:pointer;padding:1px 3px;border-radius:4px;transition:opacity .2s';
          link.addEventListener('mouseenter', () => link.style.opacity = '1');
          link.addEventListener('mouseleave', () => link.style.opacity = '0.6');
          wrapper.appendChild(link);
        }

        prereqEl.appendChild(wrapper);
      });

      heading.insertAdjacentElement('afterend', prereqEl);
    }
  });

  // ════════════════════════════════════════════════
  //  BANNIÈRE RÉSUMÉ
  // ════════════════════════════════════════════════
  const totalSections = counts.beginner + counts.intermediate + counts.advanced;
  const readCount     = studyItems.filter(i => i.isRead).length;
  const estimatedMin  = Math.max(1, Math.round(totalSections * 1.5));
  const progressPct   = totalSections > 0 ? Math.round((readCount / totalSections) * 100) : 0;

  const missingPrereqs = [...allPrereqs]
    .sort((a, b) => (PREREQ_RANKS[a] || 99) - (PREREQ_RANKS[b] || 99))
    .filter(p => {
    const key = p.toLowerCase().replace(/\s+/g, '_');
    return !masteredPrereqs[key];
  });

  const banner = document.createElement('div');
  banner.id        = 'mdn-banner';
  banner.className = 'mdn-banner';
  banner.innerHTML = `
    <div class="mdn-banner-inner">
      <div class="mdn-banner-title">${S.bannerTitle}</div>
      <div class="mdn-banner-stats">
        <span class="mdn-bs mdn-bs-b" style="${(!showBeginner || counts.beginner === 0) ? 'opacity:0.35' : ''}${!showBeginner ? ';text-decoration:line-through' : ''}">🟢 ${counts.beginner}</span>
        <span class="mdn-bs mdn-bs-i" style="${(!showIntermediate || counts.intermediate === 0) ? 'opacity:0.35' : ''}${!showIntermediate ? ';text-decoration:line-through' : ''}">🟡 ${counts.intermediate}</span>
        <span class="mdn-bs mdn-bs-a" style="${(!showAdvanced || counts.advanced === 0) ? 'opacity:0.35' : ''}${!showAdvanced ? ';text-decoration:line-through' : ''}">🔴 ${counts.advanced}</span>
        <span class="mdn-bs mdn-bs-u" style="${(!showUnevaluated || (counts.unevaluated || 0) === 0) ? 'opacity:0.35' : ''}">🔵 ${counts.unevaluated || 0}</span>
        <span class="mdn-bs mdn-bs-time">⏱ ${S.bannerRead} ${estimatedMin} ${S.bannerMin}</span>
        <span class="mdn-bs mdn-bs-progress">📖 ${readCount}/${totalSections} (${progressPct}%)</span>
      </div>
      <div class="mdn-banner-prereq" id="mdn-banner-prereq"></div>
      <div class="mdn-progress-bar-wrap"><div class="mdn-progress-bar" style="width:${progressPct}%"></div></div>
      <button class="mdn-study-btn" id="mdn-study-btn">${S.studyBtn}</button>
    </div>
  `;

const h1 = document.querySelector('h1');
let anchorEl = h1;
if (h1) {
  let el = h1.nextElementSibling;
  while (el && el.classList && el.classList.contains('mdn-prereq')) {
    anchorEl = el;
    el = el.nextElementSibling;
  }
}
if (anchorEl) { anchorEl.insertAdjacentElement('afterend', banner); }
else          { article.prepend(banner); }

  const prereqZone = document.getElementById('mdn-banner-prereq');
  if (missingPrereqs.length === 0) {
    prereqZone.innerHTML = `<span class="mdn-prereq-ok">${S.bannerReady}</span>`;
  } else {
    prereqZone.innerHTML = `<span class="mdn-prereq-warn">${S.bannerMissing} <strong>${missingPrereqs.slice(0, 5).join(' · ')}</strong></span>`;
  }

  // ════════════════════════════════════════════════
  //  PLAN D'ÉTUDE EXPORTABLE
  // ════════════════════════════════════════════════
  document.getElementById('mdn-study-btn').addEventListener('click', async () => {
    // Relire les données fraîches au moment de l'export
    const fresh = await chrome.storage.local.get(['masteredPrereqs', 'readSections']);
    const mp    = fresh.masteredPrereqs || {};
    const rs    = fresh.readSections    || {};

    const pageTitle = document.title.replace(' | MDN', '').trim();
    const readNow   = studyItems.filter(i => rs[i.titleKey]).length;
    const pctNow    = totalSections > 0 ? Math.round((readNow / totalSections) * 100) : 0;

    // ── Générer un beau fichier HTML ──
    const levelConfig = {
      beginner:     { label: isFrench ? '🟢 Débutant'      : '🟢 Beginner',     color: '#155724', bg: '#d4edda', border: '#28a745' },
      intermediate: { label: isFrench ? '🟡 Intermédiaire' : '🟡 Intermediate', color: '#7a5c00', bg: '#fff3cd', border: '#ffc107' },
      advanced:     { label: isFrench ? '🔴 Avancé'        : '🔴 Advanced',      color: '#721c24', bg: '#f8d7da', border: '#dc3545' },
    };

    let sectionsHTML = '';
    ['beginner', 'intermediate', 'advanced'].forEach(lvl => {
      const items = studyItems.filter(i => i.level === lvl);
      if (items.length === 0) return;
      const cfg = levelConfig[lvl];

      let itemsHTML = '';
      items.forEach(item => {
        const isRead = !!rs[item.titleKey];
        let prereqHTML = '';
        if (item.prerequisite) {
          const allP = [
            ...(item.prerequisite.mandatory || []).map(p => {
              const k = p.toLowerCase().replace(/\s+/g, '_');
              const st = mp[k] === true ? 2 : (mp[k] || 0);
              const bg = st === 2 ? '#d4edda' : st === 1 ? '#ff8c00' : '#fff3cd';
              const cl = st === 2 ? '#155724' : st === 1 ? '#ffffff' : '#7a5c00';
              const bd = st === 2 ? '#28a745' : st === 1 ? '#e07800' : '#ffc107';
              const suffix = st === 2 ? ' ✓' : st === 1 ? ' 👁' : '';
              const strike = st === 2 ? 'text-decoration:line-through;' : '';
              const fw = st === 1 ? 'font-weight:bold;' : '';
              return `<span style="display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border-radius:10px;font-size:11px;background:${bg};color:${cl};border:1px solid ${bd};${strike}${fw}">★ ${p}${suffix}</span>`;
            }),
            ...(item.prerequisite.optional || []).map(p => {
              const k = p.toLowerCase().replace(/\s+/g, '_');
              const st = mp[k] === true ? 2 : (mp[k] || 0);
              const bg = st === 2 ? '#d4edda' : st === 1 ? '#ff8c00' : '#f0f0f0';
              const cl = st === 2 ? '#155724' : st === 1 ? '#ffffff' : '#555';
              const bd = st === 2 ? '#28a745' : st === 1 ? '#e07800' : '#ddd';
              const suffix = st === 2 ? ' ✓' : st === 1 ? ' 👁' : '';
              const strike = st === 2 ? 'text-decoration:line-through;' : '';
              const fw = st === 1 ? 'font-weight:bold;' : '';
              return `<span style="display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border-radius:10px;font-size:11px;background:${bg};color:${cl};border:1px solid ${bd};${strike}${fw}">○ ${p}${suffix}</span>`;
            }),
          ];
          if (allP.length > 0) {
            prereqHTML = `<div style="margin-top:6px;font-size:12px;color:#666;">📌 ${isFrench ? 'Prérequis' : 'Prerequisites'} : ${allP.join('')}</div>`;
          }
        }
        itemsHTML += `
          <div style="background:white;border-radius:8px;padding:12px 16px;margin-bottom:8px;border-left:4px solid ${cfg.border};box-shadow:0 1px 4px rgba(0,0,0,.07)">
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:18px">${isRead ? '✅' : '⬜'}</span>
              <span style="font-weight:600;color:#1a1a2e;font-size:14px">${item.title}</span>
            </div>
            ${prereqHTML}
          </div>`;
      });

      sectionsHTML += `
        <div style="margin-bottom:28px">
          <div style="display:inline-block;padding:6px 16px;border-radius:20px;background:${cfg.bg};color:${cfg.color};border:1px solid ${cfg.border};font-weight:700;font-size:14px;margin-bottom:12px">${cfg.label}</div>
          ${itemsHTML}
        </div>`;
    });

    const html = `<!DOCTYPE html>
<html lang="${isFrench ? 'fr' : 'en'}">
<head>
<meta charset="UTF-8">
<title>${isFrench ? 'Plan d\'étude' : 'Study plan'} — ${pageTitle}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #f4f5ff; margin: 0; padding: 24px; color: #333; }
  .card { background: white; border-radius: 16px; padding: 28px 32px; max-width: 780px; margin: 0 auto; box-shadow: 0 4px 24px rgba(0,0,0,.08); }
</style>
</head>
<body>
<div class="card">
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:4px">
    <span style="font-size:28px">📋</span>
    <h1 style="margin:0;font-size:22px;color:#3a40a0">${isFrench ? 'Plan d\'étude' : 'Study plan'}</h1>
  </div>
  <h2 style="margin:4px 0 20px;font-size:17px;font-weight:400;color:#555">${pageTitle}</h2>

  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:20px;padding:16px;background:#f8f9ff;border-radius:10px;border:1px solid #e0e4ff">
    <span style="padding:4px 12px;border-radius:12px;background:#d4edda;color:#155724;font-size:13px;font-weight:600">🟢 ${counts.beginner} ${isFrench ? 'Débutant' : 'Beginner'}</span>
    <span style="padding:4px 12px;border-radius:12px;background:#fff3cd;color:#7a5c00;font-size:13px;font-weight:600">🟡 ${counts.intermediate} ${isFrench ? 'Intermédiaire' : 'Intermediate'}</span>
    <span style="padding:4px 12px;border-radius:12px;background:#f8d7da;color:#721c24;font-size:13px;font-weight:600">🔴 ${counts.advanced} ${isFrench ? 'Avancé' : 'Advanced'}</span>
    <span style="padding:4px 12px;border-radius:12px;background:#e8eaf6;color:#3a40a0;font-size:13px;font-weight:600">⏱ ${estimatedMin} min</span>
    <span style="padding:4px 12px;border-radius:12px;background:#e8eaf6;color:#3a40a0;font-size:13px;font-weight:600">📖 ${readNow}/${totalSections} (${pctNow}%)</span>
  </div>

  <div style="margin-bottom:20px">
    <div style="height:8px;background:#e8eaf6;border-radius:4px;overflow:hidden">
      <div style="height:100%;width:${pctNow}%;background:linear-gradient(90deg,#28a745,#3a40a0);border-radius:4px"></div>
    </div>
    <div style="font-size:12px;color:#888;margin-top:4px;text-align:right">${isFrench ? 'Progression' : 'Progress'} : ${pctNow}%</div>
  </div>

  ${sectionsHTML}

  <div style="margin-top:24px;padding-top:16px;border-top:1px solid #eee;font-size:11px;color:#bbb;text-align:center">
    ${isFrench ? 'Généré par' : 'Generated by'} <strong>Dev to Hero</strong> · devtohero.com · ${new Date().toLocaleDateString(isFrench ? 'fr-FR' : 'en-US')}
  </div>
</div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `plan-etude-${pageTitle.replace(/\s+/g, '-').toLowerCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // ════════════════════════════════════════════════
  //  SUGGESTION DE LECTURE SUIVANTE (basée sur les prérequis maîtrisés)
  // ════════════════════════════════════════════════
  if (SITE_CONFIG.showNextReading) {

    // Chaîne des 9 rangs — dans l'ordre d'apprentissage recommandé
    const PREREQ_CHAIN = [
      // Rang 1
      { name: 'Variables',          path: '/docs/Learn_web_development/Core/Scripting/Variables' },
      { name: 'Primitive Types',    path: '/docs/Web/JavaScript/Guide/Data_structures#primitive_values' },
      // Rang 2
      { name: 'Operators',          path: '/docs/Web/JavaScript/Guide/Expressions_and_operators' },
      { name: 'Conditions',         path: '/docs/Learn_web_development/Core/Scripting/Conditionals' },
      { name: 'Arrays',             path: '/docs/Learn_web_development/Core/Scripting/Arrays' },
      { name: 'Basic Objects',      path: '/docs/Web/JavaScript/Guide/Working_with_objects' },
      { name: 'Number',             path: '/docs/Web/JavaScript/Reference/Global_Objects/Number' },
      { name: 'Math',               path: '/docs/Web/JavaScript/Reference/Global_Objects/Math' },
      // Rang 3
      { name: 'Template Literals',  path: '/docs/Web/JavaScript/Reference/Template_literals' },
      { name: 'Type Coercion',      path: '/docs/Web/JavaScript/Guide/Data_structures#type_coercion' },
      { name: 'Loops',              path: '/docs/Learn_web_development/Core/Scripting/Loops' },
      { name: 'Functions',          path: '/docs/Learn_web_development/Core/Scripting/Functions' },
      { name: 'Date',               path: '/docs/Web/JavaScript/Reference/Global_Objects/Date' },
      // Rang 4
      { name: 'String Methods',     path: '/docs/Web/JavaScript/Reference/Global_Objects/String' },
      { name: 'Array Methods Basic',path: '/docs/Web/JavaScript/Reference/Global_Objects/Array' },
      { name: 'Spread / Rest',      path: '/docs/Web/JavaScript/Reference/Operators/Spread_syntax' },
      { name: 'JSON',               path: '/docs/Web/JavaScript/Reference/Global_Objects/JSON' },
      { name: 'BigInt',             path: '/docs/Web/JavaScript/Reference/Global_Objects/BigInt' },
      { name: 'Map',                path: '/docs/Web/JavaScript/Reference/Global_Objects/Map' },
      { name: 'Set',                path: '/docs/Web/JavaScript/Reference/Global_Objects/Set' },
      // Rang 5
      { name: 'this',               path: '/docs/Web/JavaScript/Reference/Operators/this' },
      { name: 'Scope',              path: '/docs/Web/JavaScript/Guide/Functions' },
      { name: 'Destructuring',      path: '/docs/Web/JavaScript/Reference/Operators/Destructuring' },
      { name: 'Error Handling',     path: '/docs/Web/JavaScript/Guide/Control_flow_and_error_handling' },
      { name: 'DOM & Events',       path: '/docs/Learn_web_development/Core/Scripting/DOM_scripting' },
      { name: 'Intl',               path: '/docs/Web/JavaScript/Reference/Global_Objects/Intl' },
      // Rang 6
      { name: 'Callbacks',          path: '/docs/Learn_web_development/Extensions/Async_JS/Introducing' },
      { name: 'Closures',           path: '/docs/Web/JavaScript/Guide/Closures' },
      { name: 'Higher Order Functions', path: '/docs/Web/JavaScript/Guide/Functions' },
      { name: 'Array Methods Advanced', path: '/docs/Web/JavaScript/Reference/Global_Objects/Array' },
      { name: 'Modules',            path: '/docs/Web/JavaScript/Guide/Modules' },
      { name: 'Classes',            path: '/docs/Web/JavaScript/Guide/Using_classes' },
      { name: 'Promises',           path: '/docs/Web/JavaScript/Guide/Using_promises' },
      { name: 'async / await',      path: '/docs/Web/JavaScript/Reference/Statements/async_function' },
      // Rang 7
      { name: 'Prototypes',         path: '/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain' },
      { name: 'Regular Expressions',path: '/docs/Web/JavaScript/Guide/Regular_expressions' },
      { name: 'Recursion',          path: '/docs/Web/JavaScript/Guide/Functions' },
      { name: 'Iterators',          path: '/docs/Web/JavaScript/Guide/Iterators_and_generators' },
      // Rang 8
      { name: 'Generators',         path: '/docs/Web/JavaScript/Guide/Iterators_and_generators' },
      { name: 'Symbols',            path: '/docs/Web/JavaScript/Reference/Global_Objects/Symbol' },
      { name: 'Event Loop',         path: '/docs/Web/JavaScript/Event_loop' },
      { name: 'Proxy / Reflect',    path: '/docs/Web/JavaScript/Guide/Meta_programming' },
      // Rang 9
      { name: 'WeakMap / WeakSet',  path: '/docs/Web/JavaScript/Reference/Global_Objects/WeakMap' },
      { name: 'Memory Management',  path: '/docs/Web/JavaScript/Guide/Memory_management' },
      { name: 'Advanced OOP',       path: '/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain' },
      { name: 'Atomics',            path: '/docs/Web/JavaScript/Reference/Global_Objects/Atomics' },
      { name: 'ArrayBuffer',        path: '/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer' },
      { name: 'SharedArrayBuffer',  path: '/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer' },
      { name: 'FinalizationRegistry',path: '/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry' },
    ];

    // Trouver le premier prérequis non maîtrisé dans la chaîne
    // Relire masteredPrereqs depuis le storage (objet { prereqKey: 1=abordé, 2=maîtrisé })
    const freshPrefs = await chrome.storage.local.get('masteredPrereqs');
    const masteredObj = freshPrefs.masteredPrereqs || {};
    // Clés normalisées comme dans le storage : lowercase + underscores
    const mastered = new Set(
      Object.keys(masteredObj)
        .filter(k => masteredObj[k] === 2) // uniquement maîtrisé (pas abordé)
    );

    const langMatch = window.location.pathname.match(/^\/([a-z]{2}(?:-[A-Z]{2})?)\/docs/);
    const lang = langMatch ? langMatch[1] : 'en-US';

    let suggestion = null;

    const normalize = s => s.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

    // Cas : rien de maîtrisé → proposer Variables
    if (mastered.size === 0) {
      suggestion = PREREQ_CHAIN[0];
    } else {
      // Trouver l'index le plus élevé d'un prérequis maîtrisé dans la chaîne
      let highestMasteredIdx = -1;
      PREREQ_CHAIN.forEach((p, i) => {
        if (mastered.has(normalize(p.name))) highestMasteredIdx = i;
      });

      // Chercher le premier non maîtrisé APRÈS la position la plus avancée
      suggestion = PREREQ_CHAIN.slice(highestMasteredIdx + 1)
        .find(p => !mastered.has(normalize(p.name)));

      // Fallback : si tout après est maîtrisé, chercher depuis le début
      if (!suggestion) {
        suggestion = PREREQ_CHAIN.find(p => !mastered.has(normalize(p.name)));
      }
    }

    // Ne pas suggérer la page courante
    const currentPath = window.location.pathname.replace(/^\/[a-z-]+\/docs/, '/docs');
    if (suggestion && suggestion.path === currentPath) {
      // Prendre le suivant
      const idx = PREREQ_CHAIN.findIndex(p => p.path === currentPath);
      suggestion = PREREQ_CHAIN[idx + 1] || null;
    }

    if (suggestion) {
      const fullUrl = `https://developer.mozilla.org/${lang}${suggestion.path}`;
      const nextEl = document.createElement('div');
      nextEl.className = 'mdn-next-reading';
      nextEl.innerHTML = `
        <div class="mdn-next-title">${S.nextTitle}</div>
        <div class="mdn-next-intro">${S.nextIntro}</div>
        <a class="mdn-next-link" href="${fullUrl}">📖 ${suggestion.name} →</a>
      `;
      const lastHeading = [...article.querySelectorAll('h2, h3')].pop();
      if (lastHeading) {
        lastHeading.insertAdjacentElement('afterend', nextEl);
      } else {
        article.appendChild(nextEl);
      }
    }
  }

  // ── Sauvegarder les compteurs ──
  await chrome.storage.local.set({ counts });

  // ── Répondre aux requêtes du popup pour les counts du tab actif ──
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_COUNTS') {
      sendResponse({ counts });
      return true;
    }
    if (message.type === 'GET_HEADINGS') {
      // Retourne tous les h2/h3 réels détectés dans le DOM — pour générer mappings.js
      const pageTitle = document.querySelector('h1')?.textContent?.trim() || document.title;
      const headings  = [...article.querySelectorAll(SITE_CONFIG.headingSelector)]
        .map(h => ({
          tag:   h.tagName.toLowerCase(),
          title: [...h.childNodes]
            .filter(n => n.nodeType === 3)
            .map(n => n.textContent)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim() || h.textContent.replace(/\s+/g, ' ').trim(),
        }))
        .filter(h => h.title.length > 0);
      sendResponse({ pageTitle, headings });
      return true;
    }
  });

  // ── Réagir aux changements de préférences ──
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.enabled?.newValue === false) {
      document.querySelectorAll('.mdn-level-badge, .mdn-prereq, .mdn-banner, .mdn-read-btn, .mdn-vote-btn, .mdn-next-reading').forEach(el => el.remove());
      document.querySelectorAll('[style*="opacity"]').forEach(el => el.style.opacity = '');
      document.querySelectorAll('[style*="display: none"]').forEach(el => el.style.display = '');
    }
    if (changes.enabled?.newValue === true ||
        changes.showBeginner !== undefined ||
        changes.showIntermediate !== undefined ||
        changes.showAdvanced !== undefined) {
      window.location.reload();
    }
    // Votes effacés → remettre tous les boutons de vote à l'état initial
    if (changes.userVotes && !changes.userVotes.newValue) {
      document.querySelectorAll('.mdn-vote-btn-done').forEach(btn => {
        btn.classList.remove('mdn-vote-btn-done');
        btn.textContent = S.voteLabel;
        btn.title       = S.voteWrong;
      });
    }
  });
}

// ── Appel initial ──
_dthRun();

// ── react.dev : SPA — réinjecter les badges à chaque navigation ──
if (window.location.hostname === 'react.dev') {
  let _dthLastPath = window.location.pathname;
  let _dthTimer = null;

  const _dthObserver = new MutationObserver(() => {
    const newPath = window.location.pathname;
    if (newPath !== _dthLastPath) {
      _dthLastPath = newPath;
      clearTimeout(_dthTimer);
      _dthTimer = setTimeout(() => {
        document.querySelectorAll(
          '.mdn-level-badge, .mdn-prereq, .mdn-banner, .mdn-read-btn, ' +
          '.mdn-vote-btn, .mdn-next-reading, .mdn-unknown-page'
        ).forEach(el => el.remove());
        _dthRun();
      }, 800);
    }
  });

  _dthObserver.observe(document.body, { childList: true, subtree: true });
}
