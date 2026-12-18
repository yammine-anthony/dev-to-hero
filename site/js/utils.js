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

// Transforme un titre en slug pour l'URL : "My first post!" -> "my-first-post"
function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // enlève les accents
    .replace(/[^a-z0-9]+/g, '-')      // tout ce qui n'est pas lettre ou chiffre devient un tiret
    .replace(/^-+|-+$/g, '');         // enlève les tirets au début et à la fin
}
