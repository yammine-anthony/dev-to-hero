// Popup — gestion des préférences et affichage du compteur

const SUPPORTED_SITES = [
  'developer.mozilla.org',
  'javascript.info',
  'devdocs.io',
];

document.addEventListener('DOMContentLoaded', async () => {
  const toggleEnabled   = document.getElementById('toggleEnabled');
  const toggleLabel     = document.getElementById('toggleLabel');
  const focusMode       = document.getElementById('focusMode');
  const counterEmpty    = document.getElementById('counterEmpty');
  const cBeginner       = document.getElementById('cBeginner');
  const cIntermediate   = document.getElementById('cIntermediate');
  const cAdvanced       = document.getElementById('cAdvanced');
  const numBeginner     = document.getElementById('numBeginner');
  const numIntermediate = document.getElementById('numIntermediate');
  const numAdvanced     = document.getElementById('numAdvanced');
  const showBeginner    = document.getElementById('showBeginner');
  const showIntermediate= document.getElementById('showIntermediate');
  const showAdvanced    = document.getElementById('showAdvanced');
  const showUnevaluated  = document.getElementById('showUnevaluated');

  // ── Charger les préférences ──
  const prefs     = await chrome.storage.local.get(['enabled', 'showBeginner', 'showIntermediate', 'showAdvanced']);
  const isEnabled = prefs.enabled !== false;

  toggleEnabled.checked      = isEnabled;
  showBeginner.checked       = prefs.showBeginner    !== false;
  showIntermediate.checked   = prefs.showIntermediate !== false;
  showAdvanced.checked       = prefs.showAdvanced    !== false;
  showUnevaluated.checked    = prefs.showUnevaluated !== false;
  updateToggleLabel(isEnabled);
  if (!isEnabled) document.body.classList.add('is-off');

  // ── Charger les counts du tab actif ──
  await refreshCounts();

  // ── Événements ──
  toggleEnabled.addEventListener('change', async () => {
    const val = toggleEnabled.checked;
    await chrome.storage.local.set({ enabled: val });
    updateToggleLabel(val);
    document.body.classList.toggle('is-off', !val);
  });

  showBeginner.addEventListener('change', async () => {
    await chrome.storage.local.set({ showBeginner: showBeginner.checked });
    updateCounterOpacity();
  });
  showIntermediate.addEventListener('change', async () => {
    await chrome.storage.local.set({ showIntermediate: showIntermediate.checked });
    updateCounterOpacity();
  });
  showAdvanced.addEventListener('change', async () => {
    await chrome.storage.local.set({ showAdvanced: showAdvanced.checked });
    updateCounterOpacity();
  });
  showUnevaluated.addEventListener('change', async () => {
    await chrome.storage.local.set({ showUnevaluated: showUnevaluated.checked });
    updateCounterOpacity();
  });

  // ── Votes ──
  await loadVotes();

  document.getElementById('clearVotes').addEventListener('click', async () => {
    await chrome.storage.local.remove('userVotes');
    document.getElementById('votesSection').style.display = 'none';
  });

  // ── Mise à jour en temps réel si stockage change ──
  chrome.storage.onChanged.addListener(async (changes) => {
    if (changes.enabled !== undefined) {
      const val = changes.enabled.newValue !== false;
      toggleEnabled.checked = val;
      updateToggleLabel(val);
      document.body.classList.toggle('is-off', !val);
    }
    if (changes.userVotes) await loadVotes();
  });

  // ════════════════════════════════════════════════
  //  FONCTIONS
  // ════════════════════════════════════════════════

  async function refreshCounts() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;

    // Vérifier si on est sur un site supporté
    const isSupported = SUPPORTED_SITES.some(site => tab.url && tab.url.includes(site));
    if (!isSupported) {
      showEmpty('Ouvre MDN, javascript.info ou DevDocs', false, true);
      return;
    }

    // Interroger le content script du tab actif
    chrome.tabs.sendMessage(tab.id, { type: 'GET_COUNTS' }, (response) => {
      if (chrome.runtime.lastError || !response) {
        showEmpty('↺ Recharge la page pour voir les stats', true);
        return;
      }
      showCounts(response.counts);
    });
  }

  function showEmpty(msg, warn = false, info = false) {
    counterEmpty.textContent    = msg;
    counterEmpty.style.display  = 'block';
    counterEmpty.style.color    = warn ? '#dc3545' : info ? '#333' : '#aaa';
    counterEmpty.style.fontWeight = warn ? 'bold' : 'normal';
    counterEmpty.style.fontSize = info ? '12px' : '11px';
    cBeginner.style.display     = 'none';
    cIntermediate.style.display = 'none';
    cAdvanced.style.display     = 'none';
  }

  async function showCounts(counts) {
    if (!counts || (counts.beginner === 0 && counts.intermediate === 0 && counts.advanced === 0 && (counts.unevaluated === undefined || counts.unevaluated === 0))) {
      showEmpty('Recharge la page pour voir les stats');
      return;
    }

    counterEmpty.style.display   = 'none';
    cBeginner.style.display      = 'block';
    cIntermediate.style.display  = 'block';
    cAdvanced.style.display      = 'block';
    numBeginner.textContent      = counts.beginner     || 0;
    numIntermediate.textContent  = counts.intermediate || 0;
    numAdvanced.textContent      = counts.advanced     || 0;

    // Compteur bleu
    const cUneval   = document.getElementById('cUnevaluated');
    const numUneval = document.getElementById('numUnevaluated');
    if (cUneval && numUneval) {
      cUneval.style.display = 'block';
      numUneval.textContent = counts.unevaluated || 0;
    }

    // Opacité des pastilles : 100% si présent, 35% si absent
    cBeginner.style.opacity     = (counts.beginner     > 0) ? '1' : '0.35';
    cIntermediate.style.opacity = (counts.intermediate > 0) ? '1' : '0.35';
    cAdvanced.style.opacity     = (counts.advanced     > 0) ? '1' : '0.35';
    if (cUneval) cUneval.style.opacity = ((counts.unevaluated || 0) > 0) ? '1' : '0.35';

    // Mode Focus — opacité des toggles selon présence
    const focusRows = {
      'focusRowBeginner':     counts.beginner     > 0,
      'focusRowIntermediate': counts.intermediate > 0,
      'focusRowAdvanced':     counts.advanced     > 0,
      'toggleUnevalRow':      (counts.unevaluated || 0) > 0,
    };
    for (const [id, present] of Object.entries(focusRows)) {
      const row = document.getElementById(id);
      if (row) row.style.opacity = present ? '1' : '0.35';
    }

    // Légende — opacité selon présence
    const legendRows = {
      'legendBeginner':     counts.beginner     > 0,
      'legendIntermediate': counts.intermediate > 0,
      'legendAdvanced':     counts.advanced     > 0,
      'legendUnevaluated':  (counts.unevaluated || 0) > 0,
    };
    for (const [id, present] of Object.entries(legendRows)) {
      const row = document.getElementById(id);
      if (row) row.style.opacity = present ? '1' : '0.35';
    }
  }

  function updateCounterOpacity() {
    cBeginner.style.opacity     = showBeginner.checked     ? '1' : '0.35';
    cIntermediate.style.opacity = showIntermediate.checked  ? '1' : '0.35';
    cAdvanced.style.opacity     = showAdvanced.checked     ? '1' : '0.35';
    const cUneval = document.getElementById('cUnevaluated');
    if (cUneval) cUneval.style.opacity = showUnevaluated.checked ? '1' : '0.35';
  }

  function updateToggleLabel(val) {
    toggleLabel.textContent = val ? 'ON' : 'OFF';
    toggleLabel.style.color = val ? '#28a745' : '#aaa';
  }

  async function loadVotes() {
    const { userVotes } = await chrome.storage.local.get('userVotes');
    const votes   = userVotes || {};
    const keys    = Object.keys(votes);
    const section = document.getElementById('votesSection');
    const list    = document.getElementById('votesList');
    if (keys.length === 0) { section.style.display = 'none'; return; }
    section.style.display = 'block';
    list.innerHTML = keys.map(k =>
      `<div style="padding:2px 0; border-bottom:1px solid #f0f0f0">
        <span style="color:#aaa">${k.replace(/_/g, ' ')}</span>
        → <strong>${votes[k]}</strong>
      </div>`
    ).join('');
  }
});
