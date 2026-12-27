// Petites fonctions utilisées par plusieurs pages du blog

// Affiche une date lisible : "2026-11-16T10:00:00Z" -> "November 16, 2026"
function formatDate(isoString) {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}
