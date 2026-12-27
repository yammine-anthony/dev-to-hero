# ADR 0003 — Héberger l'API sur Scalingo

- **Statut** : accepté
- **Date** : 27/12/2026

## Contexte

L'API Express et sa base PostgreSQL (ADR 0001) doivent être hébergées. Besoins :

- un hébergeur français, données stockées en France (RGPD, pas de transfert hors UE) ;
- un PaaS : pas de serveur à administrer, déploiement par Git ;
- PostgreSQL géré, avec sauvegardes ;
- un coût faible pour un projet personnel.

Deux candidats étudiés : Scalingo et Clever Cloud.

| Critère | Scalingo | Clever Cloud |
|---|---|---|
| Hébergement en France | oui (`osc-fr1`, Paris) | oui |
| Déploiement | `git push` ou lien GitHub, Procfile | `git push` ou lien GitHub |
| PostgreSQL le moins cher | payant, avec sauvegardes | offre DEV gratuite, sans sauvegarde ni SLA |
| Coût de départ | essai gratuit de 30 jours | crédit offert à l'inscription |

## Décision

Scalingo, région `osc-fr1`. La base de la plus petite offre payante inclut des
sauvegardes, ce que l'offre gratuite de Clever Cloud n'a pas : pour des comptes
et des articles en production, une base sans sauvegarde n'est pas acceptable.

## Conséquences

- Coût mensuel d'environ 15 € HT (application + base) après la période d'essai.
- Configuration décrite dans `docs/deploiement.md` : `Procfile`, migrations en
  `postdeploy`, variables d'environnement.
- L'image Docker reste utilisée en local ; Scalingo construit l'application avec
  son buildpack Node.js. Si l'hébergeur change, l'image permet de redéployer
  ailleurs sans modifier le code.
