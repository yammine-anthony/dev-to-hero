// Qui a le droit de faire quoi sur un article.
//
// Ce sont des fonctions pures : un utilisateur et un article entrent, un
// booléen sort. Aucune base, aucune requête HTTP : on peut tester chaque
// règle seule, et la matrice des droits ci-dessous EST le plan de tests.
//
// | Action                      | AUTEUR (son article)        | ADMIN                     |
// |-----------------------------|-----------------------------|---------------------------|
// | Voir dans l'espace gestion  | oui                         | tous                      |
// | Modifier le contenu         | seulement en BROUILLON      | tous, quel que soit l'état|
// | BROUILLON → RELECTURE       | oui (soumettre)             | oui                       |
// | RELECTURE → BROUILLON       | oui (retirer)               | oui (refuser)             |
// | → PUBLIE                    | JAMAIS                      | depuis BROUILLON/RELECTURE|
// | PUBLIE → BROUILLON          | non                         | oui (dépublier)           |
// | Supprimer                   | seulement en BROUILLON      | tous                      |
//
// Sur l'article d'un autre, un auteur n'a aucun droit.

const TRANSITIONS = {
  AUTEUR: {
    BROUILLON: ['RELECTURE'],
    RELECTURE: ['BROUILLON'],
    PUBLIE: [],
  },
  ADMIN: {
    BROUILLON: ['RELECTURE', 'PUBLIE'],
    RELECTURE: ['BROUILLON', 'PUBLIE'],
    PUBLIE: ['BROUILLON'],
  },
};

const isAdmin = (user) => user.role === 'ADMIN';
const isOwner = (user, article) => article.author_id === user.id;

export function canView(user, article) {
  return isAdmin(user) || isOwner(user, article);
}

export function canEdit(user, article) {
  if (isAdmin(user)) return true;
  return isOwner(user, article) && article.status === 'BROUILLON';
}

export function canChangeStatus(user, article, targetStatus) {
  if (!isAdmin(user) && !isOwner(user, article)) return false;
  const transitionsOfRole = TRANSITIONS[user.role];
  if (!transitionsOfRole) return false; // rôle inconnu : aucun droit
  return transitionsOfRole[article.status].includes(targetStatus);
}

export function canDelete(user, article) {
  if (isAdmin(user)) return true;
  return isOwner(user, article) && article.status === 'BROUILLON';
}
