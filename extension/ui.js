// Éléments d'interface communs à MDN, javascript.info (content.js) et DevDocs
// (devdocs.js). Chaque fonction crée un élément HTML et le renvoie : c'est au
// script appelant de le placer dans la page.
// « S » désigne toujours les textes dans la langue de la page (strings.js).

const LEVELS = ['beginner', 'intermediate', 'advanced'];

// Texte et info-bulle du badge de chaque niveau.
function levelLabel(level, S) {
  if (level === 'beginner') return { text: S.beginner, title: S.titleBeginner };
  if (level === 'intermediate') return { text: S.intermediate, title: S.titleInter };
  if (level === 'advanced') return { text: S.advanced, title: S.titleAdv };
  return { text: S.notCovered, title: S.notCoveredTitle };
}

// Étoiles rouges selon le nombre de prérequis obligatoires : 2 → ★, 3 et plus → ★★.
function starCount(mandatoryCount) {
  if (mandatoryCount >= 3) return 2;
  if (mandatoryCount === 2) return 1;
  return 0;
}

function createLevelBadge(level, mandatoryCount, S) {
  const label = levelLabel(level, S);
  const stars = starCount(mandatoryCount);

  const badge = document.createElement('span');
  badge.className = `mdn-level-badge mdn-level-${level}`;
  badge.textContent = label.text;
  badge.title = label.title;

  if (stars > 0) {
    const starsEl = document.createElement('span');
    starsEl.className = 'mdn-stars';
    starsEl.textContent = ' ' + '★'.repeat(stars);
    badge.appendChild(starsEl);
    badge.title += S.manyPrereqs;
  }
  return badge;
}

// Un vrai bouton : atteignable au clavier (Tab), activable avec Entrée ou
// Espace, et annoncé comme bouton par les lecteurs d'écran.
// type="button" : il ne soumet jamais un formulaire de la page hôte.
function createButton(className) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  return button;
}

// Bouton « Marquer comme lu ». onChange(isRead) est appelé après l'enregistrement.
function createReadButton(titleKey, isRead, S, onChange) {
  const button = createButton('mdn-read-btn');

  function show(read) {
    button.className = read ? 'mdn-read-btn mdn-read-btn-done' : 'mdn-read-btn';
    button.textContent = read ? S.markReadDone : S.markRead;
    // aria-pressed : le lecteur d'écran annonce « bouton bascule, enfoncé ».
    button.setAttribute('aria-pressed', String(read));
  }
  show(isRead);

  button.addEventListener('click', async () => {
    const stored = await chrome.storage.local.get('readSections');
    const readSections = stored.readSections || {};
    const nowRead = !readSections[titleKey];
    if (nowRead) readSections[titleKey] = true;
    else delete readSections[titleKey];
    await chrome.storage.local.set({ readSections });
    show(nowRead);
    if (onChange) onChange(nowRead);
  });
  return button;
}

// Bouton ✎ « ce niveau semble incorrect » : ouvre un petit menu avec les deux
// autres niveaux. Le choix est gardé dans le navigateur (userVotes).
function createVoteButton(titleKey, level, existingVote, S) {
  const button = createButton('mdn-vote-btn');

  function showVoted(vote) {
    button.className = 'mdn-vote-btn mdn-vote-btn-done';
    button.textContent = '✓ ' + vote;
    button.title = S.voteThanks;
    button.setAttribute('aria-label', S.voteThanks + ' : ' + vote);
    button.disabled = true; // le vote est fait : plus rien à activer
  }

  if (existingVote) {
    showVoted(existingVote);
    return button;
  }

  button.textContent = S.voteLabel;
  button.title = S.voteWrong;
  // Le bouton n'affiche que « ✎ » : son nom accessible dit ce qu'il fait.
  button.setAttribute('aria-label', S.voteWrong);
  button.setAttribute('aria-haspopup', 'menu');

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    document.querySelectorAll('.mdn-vote-menu').forEach((menu) => menu.remove());

    const menu = document.createElement('div');
    menu.className = 'mdn-vote-menu';

    for (const otherLevel of LEVELS) {
      if (otherLevel === level) continue;
      const option = createButton('mdn-vote-option mdn-vote-' + otherLevel);
      option.textContent = S.voteOptions[LEVELS.indexOf(otherLevel)];
      option.addEventListener('click', async (clickEvent) => {
        clickEvent.stopPropagation();
        const stored = await chrome.storage.local.get('userVotes');
        const userVotes = stored.userVotes || {};
        userVotes[titleKey] = option.textContent;
        await chrome.storage.local.set({ userVotes });
        showVoted(option.textContent);
        menu.remove();
      });
      menu.appendChild(option);
    }

    const cancel = createButton('mdn-vote-cancel');
    cancel.textContent = S.voteCancel;
    cancel.addEventListener('click', (clickEvent) => {
      clickEvent.stopPropagation();
      menu.remove();
    });
    menu.appendChild(cancel);

    button.insertAdjacentElement('afterend', menu);
    menu.querySelector('button').focus(); // au clavier, on arrive directement sur le premier choix
    // Échap ferme le menu et rend la main au bouton qui l'a ouvert.
    menu.addEventListener('keydown', (keyEvent) => {
      if (keyEvent.key === 'Escape') {
        menu.remove();
        button.focus();
      }
    });
    // Un clic ailleurs dans la page ferme le menu. Le délai évite que le clic
    // qui vient d'ouvrir le menu le referme aussitôt.
    setTimeout(() => {
      document.addEventListener('click', () => menu.remove(), { once: true });
    }, 10);
  });
  return button;
}

// Apparence d'une pastille de prérequis selon son état (0, 1 ou 2).
const PREREQ_STATES = [
  { cssClass: '', suffix: '', title: 'stateNone' },
  { cssClass: 'prereq-approached', suffix: ' 👁', title: 'stateApproached' },
  { cssClass: 'prereq-mastered', suffix: ' ✓', title: 'stateMastered' },
];

function showPrereqChip(chip, name, required, state, S) {
  const look = PREREQ_STATES[state];
  const kind = required ? 'prereq-required' : 'prereq-optional';
  chip.className = `prereq-chip ${kind} ${look.cssClass}`;
  chip.textContent = (required ? '★ ' : '○ ') + name + look.suffix;
  chip.title = S[look.title];
  chip.setAttribute('aria-label', name + ' — ' + S[look.title]);
  chip.dataset.state = state;
}

// Bloc « Prérequis conseillés » : une pastille par prérequis, triées du plus
// simple au plus difficile. Un clic fait passer la pastille de « non vu » à
// « abordé », puis « maîtrisé », puis de nouveau « non vu ».
// getUrl(name) renvoie le lien vers la page qui explique le prérequis, ou null.
function createPrereqBlock(prerequisite, level, mastered, S, getUrl) {
  const block = document.createElement('div');
  block.className = `mdn-prereq mdn-prereq-${level}`;

  const label = document.createElement('span');
  label.textContent = S.prereqLabel;
  block.appendChild(label);

  const items = [
    ...prerequisite.mandatory.map((name) => ({ name, required: true })),
    ...prerequisite.optional.map((name) => ({ name, required: false })),
  ];
  // Obligatoires d'abord, chaque groupe trié par rang.
  items.sort((a, b) => (b.required - a.required) || (prereqRank(a.name) - prereqRank(b.name)));

  for (const item of items) {
    const key = prereqStorageKey(item.name);
    const wrapper = document.createElement('span');
    wrapper.className = 'prereq-item';

    const chip = createButton('prereq-chip');
    chip.dataset.key = key;
    showPrereqChip(chip, item.name, item.required, readPrereqState(mastered, item.name), S);

    chip.addEventListener('click', async () => {
      const stored = await chrome.storage.local.get('masteredPrereqs');
      const masteredNow = stored.masteredPrereqs || {};
      const newState = (Number(chip.dataset.state) + 1) % 3;

      delete masteredNow[legacyDevdocsKey(item.name)];
      if (newState === 0) delete masteredNow[key];
      else masteredNow[key] = newState;
      await chrome.storage.local.set({ masteredPrereqs: masteredNow });

      // Le même prérequis peut apparaître sous plusieurs sections : on met
      // toutes ses pastilles à jour.
      document.querySelectorAll(`.prereq-chip[data-key="${CSS.escape(key)}"]`).forEach((other) => {
        const otherRequired = other.classList.contains('prereq-required');
        showPrereqChip(other, item.name, otherRequired, newState, S);
      });
    });
    wrapper.appendChild(chip);

    const url = getUrl(item.name);
    if (url) {
      const link = document.createElement('a');
      link.className = 'prereq-link';
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.title = S.linkTitle;
      link.textContent = '🔗';
      wrapper.appendChild(link);
    }
    block.appendChild(wrapper);
  }
  return block;
}

// Encadré « Suggestion de lecture suivante ».
function createNextReading(S, url, name, intro = S.nextIntro) {
  const box = document.createElement('div');
  box.className = 'mdn-next-reading';

  const title = document.createElement('div');
  title.className = 'mdn-next-title';
  title.textContent = S.nextTitle;

  const introEl = document.createElement('div');
  introEl.className = 'mdn-next-intro';
  introEl.textContent = intro;

  const link = document.createElement('a');
  link.className = 'mdn-next-link';
  link.href = url;
  link.textContent = `📖 ${name} →`;

  box.append(title, introEl, link);
  return box;
}

// Prochaine notion à lire : la première du parcours qui n'est pas encore
// maîtrisée, après la plus avancée des notions maîtrisées. On ne propose pas
// la page sur laquelle l'utilisateur se trouve déjà.
// path est une liste d'étapes { name, url } dans l'ordre d'apprentissage.
function pickNextReading(path, mastered, currentUrl) {
  const isMastered = (step) => readPrereqState(mastered, step.name) === 2;

  let lastMastered = -1;
  path.forEach((step, index) => {
    if (isMastered(step)) lastMastered = index;
  });

  let next = path.slice(lastMastered + 1).find((step) => !isMastered(step));
  if (!next) next = path.find((step) => !isMastered(step));

  if (next && next.url === currentUrl) {
    next = path[path.indexOf(next) + 1];
  }
  return next || null;
}
