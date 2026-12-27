# Déploiement de l'API sur Scalingo

L'API tourne sur [Scalingo](https://scalingo.com), région `osc-fr1` (Paris).
Le site reste sur Netlify et appelle l'API sur `https://api.devtohero.com`.

## Comment Scalingo lance l'API

| Fichier | Rôle |
|---|---|
| `api/package.json` → `engines.node: "22.x"` | Scalingo installe Node 22, la même version que la CI |
| `api/Procfile` → `web: npm start` | Démarre le serveur Express sur le port fourni par Scalingo (`PORT`) |
| `api/Procfile` → `postdeploy: npm run migrate` | Applique les migrations en attente après chaque déploiement, avant que la nouvelle version reçoive du trafic |

Le dépôt contient aussi le site et l'extension : la variable `PROJECT_DIR=api`
indique à Scalingo de ne construire que le dossier `api/`.

## Variables d'environnement

| Variable | Valeur | Remarque |
|---|---|---|
| `PROJECT_DIR` | `api` | Dossier à déployer |
| `DATABASE_URL` | créée par Scalingo | Ajoutée automatiquement avec l'addon PostgreSQL |
| `JWT_SECRET` | 48 octets aléatoires | Généré sur sa machine, collé dans le tableau de bord, jamais versionné |
| `CORS_ORIGIN` | `https://devtohero.com` | Seule origine autorisée à envoyer le cookie de session |
| `TRUST_PROXY` | `true` | L'IP du client arrive dans `X-Forwarded-For` : sans ça, la limitation de débit verrait tous les visiteurs comme une seule IP |
| `NODE_ENV` | `production` | Défini par Scalingo ; active le cookie `Secure` |

Générer le secret :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

## Première mise en place

1. Créer l'application `devtohero-api` dans la région `osc-fr1`.
2. Ajouter l'addon PostgreSQL (plus petite offre).
3. Renseigner les variables ci-dessus.
4. Relier l'application au dépôt GitHub, branche `main`, déploiement automatique activé.
5. Lancer le premier déploiement, puis vérifier `https://<app>.osc-fr1.scalingo.io/health` :
   la réponse attendue est `{"status":"ok","database":"ok"}`.
6. Créer les comptes (le mot de passe est demandé au clavier, sans écho) :
   `scalingo --app devtohero-api run npm run create-user -- --email … --pseudo … --role ADMIN`.
7. Ajouter le domaine `api.devtohero.com` dans Scalingo, puis l'enregistrement
   CNAME correspondant chez le registraire. Scalingo fournit le certificat TLS.

## Chaîne de livraison

```
PR → CI verte (lint, tests, audit) → fusion sur main → Scalingo construit api/
   → postdeploy : migrations → bascule sans coupure vers la nouvelle version
```

Une PR ne peut être fusionnée que si la CI est verte : le code déployé est
toujours du code testé.

## Revenir en arrière

Dans le tableau de bord Scalingo, onglet *Deployments*, redéployer une version
précédente. Les migrations ne sont pas annulées automatiquement : une migration
qui supprime des données doit être écrite en deux temps (ajouter, migrer, puis
supprimer dans une version suivante).
