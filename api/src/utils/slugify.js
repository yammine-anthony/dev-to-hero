// Transforme un titre en identifiant d'URL : « Les Promises, enfin ! » → « les-promises-enfin ».
// Fonction pure, sans dépendance.

export function slugify(text) {
  const slug = text
    .normalize('NFD') // sépare les lettres de leurs accents…
    .replace(/[\u0300-\u036f]/g, '') // …puis retire les accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // tout ce qui n'est ni lettre ni chiffre devient un tiret
    .replace(/^-+|-+$/g, '') // pas de tiret au début ni à la fin
    .slice(0, 80)
    .replace(/-+$/g, ''); // la coupure peut laisser un tiret final

  return slug || 'article';
}
