// Script injecté sur MDN et javascript.info.
// Pour chaque titre de section (h2, h3, parfois h1), il cherche le niveau et
// les prérequis dans les données (lookupMapping, mappings.js), puis ajoute :
// un badge de niveau, un bouton « Marquer comme lu », un bouton de vote et
// les prérequis. En haut de page : un résumé ; en bas : une lecture conseillée.
//
// Fichiers chargés avant celui-ci (manifest.json) : page-data.js,
// prerequisites.js, utils.js, strings.js, ui.js, mappings.js, sites.js,
// study-plan.js.

// ── Titres à ignorer ─────────────────────────────────────────────────

// Titres de niveau 2 dont on ignore aussi les sous-sections (h3).
const EXCLUDED_H2 = [
  'syntax', 'parameters', 'return value', 'exceptions', 'value',
  'specifications', 'specification', 'browser compatibility',
  'syntaxe', 'parametres', 'valeur de retour', 'valeur',
  'compatibilite des navigateurs',
];
// Sur les pages de référence, les listes de méthodes et propriétés aussi.
const EXCLUDED_H2_REFERENCE = [
  ...EXCLUDED_H2,
  'constructor', 'static methods', 'static properties', 'instance methods', 'instance properties',
  'constructeur', 'methodes statiques', 'proprietes statiques',
];

// Identifiants HTML des sections de structure de MDN (sans accents).
const SKIPPED_IDS = [
  'try_it', 'syntax', 'examples', 'specifications', 'specification', 'browser_compatibility',
  'see_also', 'notes', 'usage_notes', 'exceptions', 'summary',
  'exemple_interactif', 'syntaxe', 'parametres', 'valeur_de_retour', 'exemples',
  'voir_aussi', 'notes_de_compatibilite', 'notes_dutilisation',
  'feedback', 'help-improve', 'help_improve', 'further_reading',
  'compatibilite_des_navigateurs', 'compatibilite', 'specificite',
  'instance_methods', 'instance_properties', 'static_methods', 'static_properties',
  'inheritance', 'related_topics',
];

// Titres ignorés s'ils contiennent l'une de ces expressions…
const SKIPPED_WORDS = [
  'aider a ameliorer', 'aidez a ameliorer', 'help improve', 'was this page', 'cette page vous',
  'voir aussi', 'see also', 'specifications', 'specification',
  'browser compatibility', 'compatibilite', 'dans cet article', 'in this article',
  'apprendre a contribuer', 'learn how to contribute', 'found a problem', 'signaler un probleme',
  'more information', 'plus d information', 'more resources',
];

// …ou s'ils sont exactement l'un de ces titres.
const SKIPPED_TITLES = [
  'parameters', 'syntax', 'return value', 'examples', 'notes', 'constructor', 'tools',
  'summary', 'see also', 'further reading', "what's next", 'next steps',
  'syntaxe', 'paramètres', 'valeur de retour', 'exemples', 'constructeur',
  'méthodes statiques', 'méthodes des instances', 'propriétés des instances',
  'propriétés statiques', 'voir aussi', 'résumé',
].map(normalizeText);

// Sur les pages Learn de MDN, les exercices n'ont pas de badge.
const EXERCISE_WORDS = [
  'challenge', 'exercise', 'exercice', 'test your', 'testez', 'active learning',
  'apprentissage actif', 'try it', 'essayez', 'practice', 'pratique', 'playable',
  'your turn', 'fixing capitalization', 'fixing the code', 'making new', 'corriger',
  'hands-on', 'en pratique', 'printing those', 'play ',
];

// ── Lecture de la page ───────────────────────────────────────────────

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

// Certaines pages construisent leur contenu après le chargement : on attend
// qu'un titre apparaisse dans l'article (5 secondes au plus).
async function waitForArticle() {
  await new Promise((resolve) => {
    const hasHeadings = () => {
      const container = document.querySelector(SITE_CONFIG.articleSelector);
      return container && container.querySelectorAll(SITE_CONFIG.headingSelector).length > 0;
    };
    if (hasHeadings()) {
      resolve();
      return;
    }
    const observer = new MutationObserver(() => {
      if (hasHeadings()) {
        observer.disconnect();
        resolve();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => {
      observer.disconnect();
      resolve();
    }, 5000);
  });
  // Laisse à la page le temps de finir son rendu.
  await wait(800);
}

// Premier conteneur de la liste (ex. « main article, main ») qui contient des titres.
function findArticle() {
  for (const selector of SITE_CONFIG.articleSelector.split(',')) {
    const element = document.querySelector(selector.trim());
    if (element && element.querySelectorAll('h2, h3').length > 0) return element;
  }
  return document.body;
}

// Titres à traiter. Le h1 est ajouté sur les pages où il annonce le sujet.
function collectHeadings(article) {
  const headings = [...article.querySelectorAll(SITE_CONFIG.headingSelector)];
  const path = window.location.pathname;
  const withH1 = path.includes('/Glossary/') || path.includes('/Reference/')
    || path.includes('/Guide/') || path.includes('/Guides/')
    || path.includes('/Learn_web_development/')
    || window.location.hostname.includes('javascript.info');

  const h1 = document.querySelector('h1');
  if (withH1 && h1) headings.unshift(h1);
  return headings;
}

// Texte du titre, sans nos propres badges (qui sont des éléments enfants).
function headingTitle(heading) {
  const ownText = [...heading.childNodes]
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (ownText) return ownText;
  return heading.textContent.replace(/lit-node\s*\d*/gi, '').replace(/\s+/g, ' ').trim();
}

// Clé d'une section dans le stockage (sections lues, votes).
function sectionKey(title) {
  return title.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}

// La page fait-elle partie des pages analysées ?
// fr.javascript.info n'est pas pris en charge : ses titres ne correspondent pas aux données.
function isPageKnown() {
  if (window.location.hostname === 'fr.javascript.info') return false;
  const url = normalizeMdnUrl(window.location.pathname).toLowerCase();
  return Object.keys(PAGE_MAPPINGS).some((key) => url.includes(key.toLowerCase()));
}

// Une section « Example 2: … » qui ne contient que du code ne mérite pas de badge.
function isCodeOnlyExample(heading) {
  let element = heading.nextElementSibling;
  for (let checked = 0; element && checked < 5; checked += 1) {
    if (element.tagName === 'H2' || element.tagName === 'H3') break;
    if (element.tagName === 'P') {
      const text = element.textContent.trim();
      if (text.length > 20 && !/^(js|html|css|python|bash|shell|typescript)$/i.test(text)) return false;
    }
    element = element.nextElementSibling;
  }
  return true;
}

// Faut-il ignorer ce titre (section de structure, exemple, exercice…) ?
function shouldSkipHeading(heading, title) {
  const id = removeAccents(heading.id);
  if (SKIPPED_IDS.some((skipped) => id === skipped || id.startsWith(skipped))) return true;

  const text = normalizeText(title);
  if (/^example\s*\d*\s*:?\s*(not evaluated)?$/.test(text) || text === 'not evaluated') return true;
  if (/^example\s*\d+\s*:/i.test(title) && isCodeOnlyExample(heading)) return true;
  if (SKIPPED_TITLES.includes(text)) return true;
  if (SKIPPED_WORDS.some((words) => text.includes(words))) return true;

  const isLearnPage = window.location.pathname.includes('/Learn');
  return isLearnPage && EXERCISE_WORDS.some((words) => text.includes(words));
}

// Niveau et prérequis d'une section, d'après les données.
// Renvoie null si la page est inconnue, { level: 'unevaluated' } si la section
// n'a pas pu être évaluée.
function findSection(title) {
  const path = window.location.pathname;
  let found = lookupMapping(path, title);
  if (found === undefined) return null;
  if (found === null) found = lookupMapping(path, 'description');
  if (!found) return { level: 'unevaluated' };
  return {
    level: found.level,
    prerequisite: { mandatory: found.prereqs.m, optional: found.prereqs.o },
  };
}

// Langue de la page MDN (« fr », « en-US »…), « en-US » ailleurs.
function mdnLanguage() {
  const match = window.location.pathname.match(/^\/([a-z]{2}(?:-[A-Z]{2})?)\/docs/);
  return match ? match[1] : 'en-US';
}

// Lien vers la page qui explique un prérequis : javascript.info quand on y
// est et que la page existe, sinon MDN dans la langue de la page visitée.
function getPrereqUrl(name) {
  const prereq = findPrerequisite(name);
  if (!prereq) return null;
  if (window.location.hostname.includes('javascript.info') && prereq.jsinfo) {
    return 'https://javascript.info' + prereq.jsinfo;
  }
  if (!prereq.mdn) return null;
  return `https://developer.mozilla.org/${mdnLanguage()}${prereq.mdn}`;
}

// ── Affichage ────────────────────────────────────────────────────────

function showUnknownPageBanner(article, S) {
  const banner = document.createElement('div');
  banner.className = 'mdn-unknown-page';
  banner.innerHTML = `<span style="font-size:16px">🔬</span><span>${S.unknownPage}</span>`;

  const firstH2 = article.querySelector('h2');
  const pageHeader = document.querySelector('.main__header') || document.querySelector('h1');
  if (firstH2 && SITE_CONFIG.name !== 'javascript.info') firstH2.before(banner);
  else if (pageHeader) pageHeader.before(banner);
  else document.body.prepend(banner);
}

// Mode focus : un niveau désactivé dans le popup est grisé et son contenu masqué.
function hideSection(heading, level, S) {
  heading.style.opacity = '0.3';
  let next = heading.nextElementSibling;
  while (next && next.tagName !== 'H2' && next.tagName !== 'H3') {
    next.style.display = 'none';
    next = next.nextElementSibling;
  }
  const badge = document.createElement('span');
  badge.className = `mdn-level-badge mdn-level-${level}`;
  badge.textContent = levelLabel(level, S).text;
  badge.title = S.hiddenNotice;
  heading.appendChild(badge);
}

// Style d'un compteur du résumé : grisé s'il est à zéro, barré si le niveau est masqué.
function statStyle(shown, count, canStrike = true) {
  let style = '';
  if (!shown || count === 0) style += 'opacity:0.35';
  if (!shown && canStrike) style += ';text-decoration:line-through';
  return style;
}

function createSummaryBanner(page, prefs, S) {
  const { counts } = page;
  const banner = document.createElement('div');
  banner.id = 'mdn-banner';
  banner.className = 'mdn-banner';
  banner.innerHTML = `
    <div class="mdn-banner-inner">
      <div class="mdn-banner-title">${S.bannerTitle}</div>
      <div class="mdn-banner-stats">
        <span class="mdn-bs mdn-bs-b" style="${statStyle(prefs.showBeginner, counts.beginner)}">🟢 ${counts.beginner}</span>
        <span class="mdn-bs mdn-bs-i" style="${statStyle(prefs.showIntermediate, counts.intermediate)}">🟡 ${counts.intermediate}</span>
        <span class="mdn-bs mdn-bs-a" style="${statStyle(prefs.showAdvanced, counts.advanced)}">🔴 ${counts.advanced}</span>
        <span class="mdn-bs mdn-bs-u" style="${statStyle(prefs.showUnevaluated, counts.unevaluated, false)}">🔵 ${counts.unevaluated}</span>
        <span class="mdn-bs mdn-bs-time">⏱ ${S.bannerRead} ${page.readingMinutes} ${S.bannerMin}</span>
        <span class="mdn-bs mdn-bs-progress"></span>
      </div>
      <div class="mdn-banner-prereq"></div>
      <div class="mdn-progress-bar-wrap"><div class="mdn-progress-bar"></div></div>
      <button class="mdn-study-btn" id="mdn-study-btn">${S.studyBtn}</button>
    </div>`;

  // Prérequis pas encore abordés, du plus simple au plus difficile (5 au plus).
  const missing = [...page.allPrereqs]
    .sort((a, b) => prereqRank(a) - prereqRank(b))
    .filter((name) => readPrereqState(prefs.masteredPrereqs, name) === 0);
  const prereqZone = banner.querySelector('.mdn-banner-prereq');
  if (missing.length === 0) {
    prereqZone.innerHTML = `<span class="mdn-prereq-ok">${S.bannerReady}</span>`;
  } else {
    const names = missing.slice(0, 5).map(escapeHtml).join(' · ');
    prereqZone.innerHTML = `<span class="mdn-prereq-warn">${S.bannerMissing} <strong>${names}</strong></span>`;
  }
  return banner;
}

// Met à jour la progression (sections lues) dans le résumé. Les sections non
// évaluées ne comptent pas : elles n'ont pas de bouton « Marquer comme lu ».
function updateProgress(page) {
  const items = page.studyItems.filter((item) => item.level !== 'unevaluated');
  const total = items.length;
  const read = items.filter((item) => item.isRead).length;
  const percent = total > 0 ? Math.round((read / total) * 100) : 0;
  const bar = document.querySelector('.mdn-progress-bar');
  const counter = document.querySelector('.mdn-bs-progress');
  if (bar) bar.style.width = percent + '%';
  if (counter) counter.textContent = `📖 ${read}/${total} (${percent}%)`;
}

// Place le résumé sous le h1 et sous ses prérequis.
function insertSummaryBanner(banner, article) {
  let anchor = document.querySelector('h1');
  while (anchor && anchor.nextElementSibling && anchor.nextElementSibling.classList.contains('mdn-prereq')) {
    anchor = anchor.nextElementSibling;
  }
  if (anchor) anchor.after(banner);
  else article.prepend(banner);
}

async function showNextReading(article, S) {
  const stored = await chrome.storage.local.get('masteredPrereqs');
  const lang = mdnLanguage();
  const learningPath = JS_LEARNING_PATH.map((p) => ({
    name: p.name,
    url: `https://developer.mozilla.org/${lang}${p.mdn}`,
  }));
  const currentPath = window.location.pathname.replace(/^\/[a-z-]+\/docs/, '/docs');
  const currentUrl = `https://developer.mozilla.org/${lang}${currentPath}`;

  const next = pickNextReading(learningPath, stored.masteredPrereqs || {}, currentUrl);
  if (!next) return;

  const box = createNextReading(S, next.url, next.name);
  const lastHeading = [...article.querySelectorAll('h2, h3')].pop();
  if (lastHeading) lastHeading.after(box);
  else article.appendChild(box);
}

// ── Une section ──────────────────────────────────────────────────────

function decorateHeading(heading, title, page, prefs, S) {
  const section = findSection(title);
  if (!section || !section.level) return;
  const key = sectionKey(title);
  const isRead = Boolean(prefs.readSections[key]);

  if (section.level === 'unevaluated') {
    if (!prefs.showUnevaluated) {
      heading.style.display = 'none';
      return;
    }
    const badge = document.createElement('span');
    badge.className = 'mdn-level-badge mdn-level-unevaluated';
    badge.textContent = S.unevaluated;
    badge.title = S.unevalTitle;
    heading.appendChild(badge);
    page.counts.unevaluated += 1;
    page.studyItems.push({ title, key, level: 'unevaluated', prerequisite: null, isRead });
    return;
  }

  const { level, prerequisite } = section;
  page.counts[level] += 1;
  for (const name of [...prerequisite.mandatory, ...prerequisite.optional]) page.allPrereqs.add(name);
  const item = { title, key, level, prerequisite, isRead };
  page.studyItems.push(item);

  const visible = (level === 'beginner' && prefs.showBeginner)
    || (level === 'intermediate' && prefs.showIntermediate)
    || (level === 'advanced' && prefs.showAdvanced);
  if (!visible) {
    hideSection(heading, level, S);
    return;
  }

  heading.appendChild(createLevelBadge(level, prerequisite.mandatory.length, S));
  heading.appendChild(createReadButton(key, isRead, S, (nowRead) => {
    item.isRead = nowRead;
    updateProgress(page);
  }));
  heading.appendChild(createVoteButton(key, level, prefs.userVotes[key], S));

  if (prerequisite.mandatory.length > 0 || prerequisite.optional.length > 0) {
    heading.after(createPrereqBlock(prerequisite, level, prefs.masteredPrereqs, S, getPrereqUrl));
  }
}

// ── Programme principal ──────────────────────────────────────────────

async function loadPreferences() {
  const prefs = await chrome.storage.local.get([
    'enabled', 'showBeginner', 'showIntermediate', 'showAdvanced', 'showUnevaluated',
    'masteredPrereqs', 'readSections', 'userVotes',
  ]);
  // Une préférence jamais enregistrée vaut « activé ».
  return {
    enabled: prefs.enabled !== false,
    showBeginner: prefs.showBeginner !== false,
    showIntermediate: prefs.showIntermediate !== false,
    showAdvanced: prefs.showAdvanced !== false,
    showUnevaluated: prefs.showUnevaluated !== false,
    masteredPrereqs: prefs.masteredPrereqs || {},
    readSections: prefs.readSections || {},
    userVotes: prefs.userVotes || {},
  };
}

async function run() {
  const prefs = await loadPreferences();
  if (!prefs.enabled) return;
  if (SITE_CONFIG.waitForContent) await waitForArticle();
  // Page d'accueil de javascript.info : rien à badger.
  if (SITE_CONFIG.name === 'javascript.info' && window.location.pathname.replace(/\/+/g, '/') === '/') return;

  const S = SITE_CONFIG.getLang().startsWith('fr') ? STRINGS.fr : STRINGS.en;
  const article = findArticle();
  const headings = collectHeadings(article);
  if (headings.length === 0) return;

  if (!isPageKnown()) {
    showUnknownPageBanner(article, S);
    return;
  }

  const page = {
    counts: { beginner: 0, intermediate: 0, advanced: 0, unevaluated: 0 },
    studyItems: [],
    allPrereqs: new Set(),
  };

  const isReferencePage = window.location.pathname.includes('/Reference/');
  const excludedH2 = isReferencePage ? EXCLUDED_H2_REFERENCE : EXCLUDED_H2;
  let insideExcludedH2 = false;

  for (const heading of headings) {
    const title = headingTitle(heading);
    // Un h2 exclu (ex. « Syntaxe ») entraîne ses h3. La ponctuation est gardée ici.
    if (heading.tagName === 'H2') insideExcludedH2 = excludedH2.includes(removeAccents(title));
    if (heading.tagName === 'H3' && insideExcludedH2) continue;
    if (shouldSkipHeading(heading, title)) continue;
    decorateHeading(heading, title, page, prefs, S);
  }

  const { counts } = page;
  page.readingMinutes = Math.max(1, Math.round((counts.beginner + counts.intermediate + counts.advanced) * 1.5));
  insertSummaryBanner(createSummaryBanner(page, prefs, S), article);
  updateProgress(page);
  document.getElementById('mdn-study-btn').addEventListener('click', () => exportStudyPlan(page, S));

  if (SITE_CONFIG.showNextReading) await showNextReading(article, S);

  // Le popup affiche ces compteurs.
  await chrome.storage.local.set({ counts });
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_COUNTS') sendResponse({ counts });
  });
  chrome.storage.onChanged.addListener((changes) => onPreferencesChanged(changes, S));
}

// Réaction aux changements faits depuis le popup.
function onPreferencesChanged(changes, S) {
  if (changes.enabled && changes.enabled.newValue === false) {
    document.querySelectorAll('.mdn-level-badge, .mdn-prereq, .mdn-banner, .mdn-read-btn, .mdn-vote-btn, .mdn-next-reading')
      .forEach((element) => element.remove());
    document.querySelectorAll('[style*="opacity"]').forEach((element) => { element.style.opacity = ''; });
    document.querySelectorAll('[style*="display: none"]').forEach((element) => { element.style.display = ''; });
  }
  const filterChanged = changes.showBeginner || changes.showIntermediate || changes.showAdvanced;
  if ((changes.enabled && changes.enabled.newValue === true) || filterChanged) {
    window.location.reload();
  }
  // Votes effacés depuis le popup : les boutons reviennent à leur état initial.
  if (changes.userVotes && !changes.userVotes.newValue) {
    document.querySelectorAll('.mdn-vote-btn-done').forEach((button) => {
      button.classList.remove('mdn-vote-btn-done');
      button.textContent = S.voteLabel;
      button.title = S.voteWrong;
      button.setAttribute('aria-label', S.voteWrong);
      button.disabled = false;
    });
  }
}

run();
