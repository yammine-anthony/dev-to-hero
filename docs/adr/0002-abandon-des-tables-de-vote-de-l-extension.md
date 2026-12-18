# ADR 0002 — Ne pas reprendre les tables de vote et d'usage de l'extension

- **Statut** : accepté
- **Date** : 18/12/2026

## Contexte

La base Supabase contient quatre tables prévues pour l'extension :
`level_votes`, `level_overrides`, `usage_events`, `config`, ainsi qu'un trigger
PL/pgSQL (`check_level_vote_threshold`) qui devait mettre à jour un niveau
quand un seuil de votes était atteint.

Constat au 18/12/2026 :

- l'extension n'effectue **aucune requête réseau** : aucune de ces tables n'est
  alimentée (0 ligne chacune) ;
- `level_votes` et `usage_events` acceptent des insertions anonymes sans
  limite : toute personne disposant de la clé publiable peut les remplir.
  C'est une surface d'attaque sans contrepartie fonctionnelle.

## Décision

Ces tables ne sont pas recréées dans la nouvelle base. Elles disparaissent avec
le projet Supabase à la fin de la migration (ADR 0001).

## Conséquences

- La promesse « zéro donnée collectée, aucune requête réseau » de l'extension
  reste vraie et vérifiable.
- Le vote correctif reste dans la feuille de route. S'il revient, il passera
  par l'API (authentification, validation, limitation de débit), pas par une
  écriture anonyme directe en base.
