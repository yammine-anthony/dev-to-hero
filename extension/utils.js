// Fonctions communes aux scripts de l'extension.
// Chargé avant content.js et devdocs.js (voir manifest.json).

// Rend un texte inoffensif avant de l'insérer dans du HTML : un titre de page
// contenant « <script> » ou « <img onerror=…> » s'affiche alors comme du texte
// au lieu d'être exécuté (protection contre le XSS).
function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Ramène un texte à une forme comparable : sans accents, en minuscules,
// ponctuation remplacée par des espaces. « Paramètres ! » → « parametres ».
function normalizeText(text) {
  return (text || '')
    .normalize('NFD') // sépare les lettres de leurs accents…
    .replace(/[\u0300-\u036f]/g, '') // …puis retire les accents
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
