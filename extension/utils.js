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
