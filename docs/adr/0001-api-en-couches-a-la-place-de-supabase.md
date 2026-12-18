# ADR 0001 — Remplacer Supabase (Backend as a Service) par une API Node.js en couches

- **Statut** : accepté
- **Date** : 18/12/2026
- **Périmètre** : plateforme devtohero.com (blog). L'extension n'est pas concernée.

## Contexte

Le blog est un site statique (Netlify) dont le JavaScript interroge directement
une base PostgreSQL hébergée chez Supabase, avec la clé publiable. Supabase
fournit trois services à la fois : la base, l'authentification (Supabase Auth)
et une API générée automatiquement. Toute la sécurité repose sur les politiques
RLS (Row Level Security) définies en base.

Une relecture des politiques déployées (18/12/2026) a montré deux failles de
contrôle d'accès (OWASP A01 — Broken Access Control) :

1. La politique `author updates own` ne vérifie que la propriété de l'article
   (`author_id = auth.uid()`) : un auteur peut passer `published = true` sur
   son propre article, et modifier un article déjà publié.
2. La politique `admin or author inserts` laisse un auteur créer un article
   directement publié.

L'interface masque le bouton « Publier », mais une requête forgée depuis la
console du navigateur passe. Rien ne l'aurait signalé : une politique oubliée
ne produit aucune erreur.

Par ailleurs, cette architecture n'offre aucun endroit où valider une entrée,
orchestrer une règle métier sur plusieurs écritures, renvoyer un message
d'erreur utile ou journaliser un échec d'authentification.

## Options étudiées

| Option | Pour | Contre |
|---|---|---|
| A. Garder Supabase, corriger les politiques RLS | Rapide, rien à héberger | La règle métier reste écrite en SQL déclaratif, difficile à tester ; toujours aucune validation, journalisation ni message d'erreur ; l'authentification reste une boîte noire |
| B. Fonctions serverless (Netlify) devant Supabase | Pas de serveur à administrer | Connexions PostgreSQL mal adaptées au serverless ; architecture en couches peu lisible ; dépendance à Supabase Auth maintenue |
| **C. API Node.js / Express en couches + PostgreSQL** | Règles métier dans du code testable ; validation, journalisation, limitation de débit ; authentification maîtrisée et explicable ; le navigateur ne parle plus jamais à la base | Plus de code à écrire et à maintenir ; un serveur à héberger ; l'authentification devient ma responsabilité |

## Décision

Option **C**.

- **API** : Node.js 22 + Express 5, organisée en `routes → contrôleurs → services → modèles`.
- **Accès aux données** : `pg`, requêtes paramétrées, sans ORM (choix pédagogique : maîtriser le SQL).
- **Base** : PostgreSQL 17, schéma versionné par des migrations SQL dans le dépôt.
- **Authentification** : mots de passe hachés (bcrypt), jeton JWT signé transmis dans un cookie `httpOnly`, `Secure`, `SameSite` ; pas d'inscription publique.
- **Hébergement** : PaaS français (API + PostgreSQL managé en France) ; le front reste sur Netlify.
- **Environnement** : Docker Compose en développement, même image Docker en production.

La règle « un auteur ne publie pas » est portée par le service des articles et
couverte par un test d'intégration qui envoie la requête forgée et attend un refus.

## Conséquences

- Le front n'utilise plus `supabase-js` ; il appelle `api.devtohero.com`.
- Supabase reste en service jusqu'à ce que la nouvelle plateforme soit vérifiée
  en production, puis le projet est supprimé (aucune coupure).
- Le hachage, l'expiration des jetons et la limitation des tentatives de
  connexion sont désormais à ma charge : chacun fait l'objet d'un test.
- La défense en profondeur offerte par RLS disparaît : l'API se connecte avec un
  rôle PostgreSQL dédié, aux droits limités aux tables de l'application.
