// Script injecté sur DevDocs.
// DevDocs reprend la documentation de MDN avec d'autres adresses : on traduit
// l'adresse DevDocs en adresse MDN pour retrouver les mêmes données, puis on
// affiche les mêmes éléments que sur MDN (badges, prérequis, résumé).
// DevDocs change de page sans recharger : les badges sont recalculés à chaque
// navigation (MutationObserver en bas du fichier).
//
// Fichiers chargés avant celui-ci (manifest.json) : page-data.js,
// prerequisites.js, utils.js, strings.js, ui.js, mappings.js.

const S = STRINGS.en; // DevDocs n'existe qu'en anglais

// ── Adresse DevDocs → adresse MDN ────────────────────────────────────

// Adresses JavaScript qui ne suivent pas la règle générale.
const DEVDOCS_SPECIAL_PAGES = {
  template_literals: '/docs/Web/JavaScript/Reference/Template_literals',
  regular_expressions: '/docs/Web/JavaScript/Guide/Regular_expressions',
  execution_model: '/docs/Web/JavaScript/Event_loop',
};

// Rubrique DevDocs → rubrique MDN.
const DEVDOCS_CATEGORIES = {
  global_objects: 'Global_Objects',
  statements: 'Statements',
  operators: 'Operators',
  functions: 'Functions',
  classes: 'Classes',
  errors: 'Errors',
};

const capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1);

// Exemples :
//   /react/reference/react/usestate     → /docs/react/reference/react/usestate
//   /html/reference/elements/div        → /docs/Web/HTML/Reference/Elements/div
//   /css/flex-direction                 → /docs/Web/CSS/flex-direction
//   /javascript/global_objects/array/map → /docs/Web/JavaScript/Reference/Global_Objects/Array/map
function devdocsPathToMDN(path) {
  if (path.startsWith('/react/')) return '/docs' + path;

  if (path.startsWith('/html/')) {
    const parts = path.replace('/html/', '').split('/');
    // Majuscule à chaque segment, sauf le dernier (nom de l'élément).
    const mdnParts = parts.map((part, index) => (index < parts.length - 1 ? capitalize(part) : part));
    return '/docs/Web/HTML/' + mdnParts.join('/');
  }

  if (path.startsWith('/css/')) {
    const name = path.replace('/css/', '');
    return '/docs/Web/CSS/' + (name.startsWith('css_') ? 'CSS_' + name.slice(4) : name);
  }

  const rest = path.replace('/javascript/', '');
  if (DEVDOCS_SPECIAL_PAGES[rest]) return DEVDOCS_SPECIAL_PAGES[rest];

  const [category, objectName, ...others] = rest.split('/');
  if (!DEVDOCS_CATEGORIES[category]) return null;
  const mdnParts = [DEVDOCS_CATEGORIES[category]];
  if (objectName) mdnParts.push(capitalize(objectName), ...others);
  return '/docs/Web/JavaScript/Reference/' + mdnParts.join('/');
}

// ── Données d'une section ────────────────────────────────────────────

// Titres de structure, sans badge.
const DEVDOCS_SKIPPED_WORDS = [
  'aidez a ameliorer', 'help improve', 'was this page', 'voir aussi', 'see also',
  'specifications', 'browser compatibility', 'summary',
];

function sectionFromData(data, useForcedLevel) {
  const mandatory = (data.prereqs.m || []).map(decodePrereq);
  const optional = (data.prereqs.o || []).map(decodePrereq);
  const computed = mandatory.length === 0 ? 'beginner' : computeLevel(mandatory);
  const level = useForcedLevel && data.force ? data.force : computed;
  return { level, prerequisite: { mandatory, optional } };
}

// Niveau et prérequis d'un titre. Les titres DevDocs diffèrent un peu de ceux
// de MDN : on accepte qu'un titre contienne l'autre.
function findDevdocsSection(heading, title, pageData) {
  const empty = { level: 'unevaluated', prerequisite: { mandatory: [], optional: [] } };
  if (!pageData) return empty;

  const sections = pageData.sections;
  const keys = Object.keys(sections);
  const wanted = normalizeText(title);
  const matchingKey = keys.find((key) => {
    const candidate = normalizeText(key);
    return candidate === wanted || candidate.includes(wanted) || wanted.includes(candidate);
  });
  if (matchingKey) return sectionFromData(sections[matchingKey], false);

  // Le h1 prend la section « description » si elle existe.
  if (heading.tagName === 'H1' && sections.description) {
    return sectionFromData(sections.description, false);
  }
  // Sinon, la première section de la page (même prérequis pour toute une propriété CSS).
  if (keys.length > 0) {
    return sectionFromData(sections[keys[0]], heading.tagName !== 'H1');
  }
  return empty;
}

// Lien DevDocs d'un prérequis (ou adresse MDN complète si DevDocs n'a pas la page).
function getDevdocsUrl(name) {
  const prereq = findPrerequisite(name);
  if (!prereq || !prereq.devdocs) return null;
  return prereq.devdocs.startsWith('http') ? prereq.devdocs : 'https://devdocs.io' + prereq.devdocs;
}

// ── Affichage ────────────────────────────────────────────────────────

function createDevdocsBanner(counts, readingMinutes) {
  const opacity = (count) => (count > 0 ? '1' : '0.35');
  const banner = document.createElement('div');
  banner.id = 'mdn-banner';
  banner.className = 'mdn-banner';
  banner.innerHTML = `
    <div class="mdn-banner-inner">
      <div class="mdn-banner-title">${S.bannerTitle}</div>
      <div class="mdn-banner-stats">
        <span class="mdn-bs mdn-bs-b" style="opacity:${opacity(counts.beginner)}">🟢 ${counts.beginner}</span>
        <span class="mdn-bs mdn-bs-i" style="opacity:${opacity(counts.intermediate)}">🟡 ${counts.intermediate}</span>
        <span class="mdn-bs mdn-bs-a" style="opacity:${opacity(counts.advanced)}">🔴 ${counts.advanced}</span>
        <span class="mdn-bs mdn-bs-u" style="opacity:${opacity(counts.unevaluated)}">🔵 ${counts.unevaluated}</span>
        <span class="mdn-bs mdn-bs-time">⏱ ${S.bannerRead} ${readingMinutes} ${S.bannerMin}</span>
      </div>
      <button class="mdn-study-btn" id="mdn-study-btn-dd">${S.studyBtn}</button>
    </div>`;
  return banner;
}

// Plan d'étude au format texte.
async function exportDevdocsStudyPlan(studyItems, readingMinutes) {
  const stored = await chrome.storage.local.get('readSections');
  const readSections = stored.readSections || {};
  const titleElement = document.querySelector('._sidebar ._current, h1');
  const pageTitle = titleElement ? titleElement.textContent.trim() : 'DevDocs';
  const levelTitles = { beginner: S.studyBeginner, intermediate: S.studyInter, advanced: S.studyAdv };

  const lines = [S.studyTitle + pageTitle, '='.repeat(50), `⏱ ${S.bannerRead} ${readingMinutes} ${S.bannerMin}`, ''];
  for (const level of LEVELS) {
    const items = studyItems.filter((item) => item.level === level);
    if (items.length === 0) continue;
    lines.push(levelTitles[level], '-'.repeat(30));
    for (const item of items) {
      lines.push(`  ${readSections[item.key] ? S.studyRead : S.studyUnread} ${item.title}`);
    }
    lines.push('');
  }

  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
  link.download = 'study-plan-devdocs.txt';
  link.click();
  URL.revokeObjectURL(link.href);
}

async function showDevdocsNextReading(page) {
  const stored = await chrome.storage.local.get('masteredPrereqs');
  const learningPath = JS_LEARNING_PATH
    .filter((p) => p.devdocs)
    .map((p) => ({ name: p.name, url: getDevdocsUrl(p.name) }));
  const currentUrl = 'https://devdocs.io' + window.location.pathname;
  const next = pickNextReading(learningPath, stored.masteredPrereqs || {}, currentUrl);

  // Retirée ici, juste avant l'ajout, et pas au début de applyBadges : deux
  // appels peuvent se chevaucher pendant les « await », ce qui créait deux encadrés.
  document.querySelectorAll('.mdn-next-reading').forEach((element) => element.remove());
  if (!next) return;

  const box = createNextReading(S, next.url, next.name, S.nextIntroDevdocs);
  const lastHeading = [...page.querySelectorAll('h2, h3')].pop();
  if (lastHeading) lastHeading.after(box);
  else page.appendChild(box);
}

// ── Programme principal ──────────────────────────────────────────────

async function applyBadges() {
  const prefs = await chrome.storage.local.get(['enabled', 'masteredPrereqs', 'readSections', 'userVotes']);
  if (prefs.enabled === false) return;
  const mastered = prefs.masteredPrereqs || {};
  const readSections = prefs.readSections || {};
  const userVotes = prefs.userVotes || {};

  // On repart de zéro : la page a pu changer depuis le dernier passage.
  document.querySelectorAll('.mdn-level-badge, .mdn-prereq, .mdn-read-btn, .mdn-vote-btn, .mdn-vote-menu, #mdn-banner')
    .forEach((element) => element.remove());

  const page = document.querySelector('._page');
  if (!page) return;
  const h1 = page.querySelector('h1');
  const headings = [...page.querySelectorAll('h2, h3')];
  if (h1) headings.unshift(h1);
  if (headings.length === 0) return;

  const mdnPath = devdocsPathToMDN(window.location.pathname);
  const pageData = mdnPath ? findPage(mdnPath) : null;
  const counts = { beginner: 0, intermediate: 0, advanced: 0, unevaluated: 0 };
  const studyItems = [];
  let h1Prereqs = null;

  for (const heading of headings) {
    const title = heading.textContent.trim();
    if (DEVDOCS_SKIPPED_WORDS.some((words) => normalizeText(title).includes(words))) continue;

    const key = title.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    const { level, prerequisite } = findDevdocsSection(heading, title, pageData);
    counts[level] += 1;
    studyItems.push({ title, key, level });

    heading.appendChild(createLevelBadge(level, prerequisite.mandatory.length, S));
    heading.appendChild(createReadButton(key, Boolean(readSections[key]), S));
    if (level !== 'unevaluated') heading.appendChild(createVoteButton(key, level, userVotes[key], S));

    if (prerequisite.mandatory.length > 0 || prerequisite.optional.length > 0) {
      const block = createPrereqBlock(prerequisite, level, mastered, S, getDevdocsUrl);
      heading.after(block);
      if (heading === h1) h1Prereqs = block;
    }
  }

  const total = counts.beginner + counts.intermediate + counts.advanced + counts.unevaluated;
  const readingMinutes = Math.max(1, Math.round(total * 1.5));
  const banner = createDevdocsBanner(counts, readingMinutes);
  // Sous les prérequis du h1, pour qu'ils restent au-dessus du résumé.
  const anchor = h1Prereqs || h1 || page.querySelector('h2');
  if (anchor) anchor.after(banner);
  else page.prepend(banner);
  banner.querySelector('#mdn-study-btn-dd').addEventListener('click', () => exportDevdocsStudyPlan(studyItems, readingMinutes));

  await showDevdocsNextReading(page);
  await chrome.storage.local.set({ counts });
}

// DevDocs remplace le contenu sans recharger la page : quand un nouveau bloc
// « ._page » apparaît, on refait les badges.
const navigationObserver = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      if (node.classList.contains('_page') || node.querySelector('._page')) {
        setTimeout(applyBadges, 400);
        return;
      }
    }
  }
});
navigationObserver.observe(document.querySelector('._content') || document.body, { childList: true, subtree: true });
setTimeout(applyBadges, 600);

// Le popup demande les compteurs de la page.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== 'GET_COUNTS') return false;
  chrome.storage.local.get('counts', (stored) => {
    sendResponse({ counts: stored.counts || { beginner: 0, intermediate: 0, advanced: 0, unevaluated: 0 } });
  });
  return true; // la réponse arrive plus tard (asynchrone)
});
