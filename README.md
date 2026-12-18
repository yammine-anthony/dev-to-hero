# Dev to Hero

Extension de navigateur qui affiche un badge de difficulté (débutant, intermédiaire,
avancé) et la liste des prérequis directement sur les pages de documentation
(MDN en anglais et en français, DevDocs, javascript.info).

- Chrome Web Store et addons.mozilla.org
- Site et blog : [devtohero.com](https://devtohero.com)

## Contenu du dépôt

| Dossier | Contenu | État |
|---|---|---|
| `extension/` | Extension Manifest V3, JavaScript sans framework ni dépendance. `extension/firefox/` contient le manifeste et le popup propres à Firefox. | En production (v2.1.0) |
| `site/` | Site vitrine et blog, pages statiques hébergées sur Netlify | En production, migration vers l'API en cours |
| `api/` | API Node.js / Express en couches et PostgreSQL | En développement |
| `docs/adr/` | Décisions d'architecture (Architecture Decision Records) | — |

## Lancer l'API en local

Prérequis : Docker Desktop.

```bash
cd api
cp .env.example .env        # puis remplacer le mot de passe
docker compose up --build -d
docker compose exec api npm run migrate
curl http://localhost:3000/health
```

## Conventions

- `main` est protégée : toute modification passe par une pull request.
- Branches préfixées : `feature/`, `fix/`, `chore/`, `docs/`, `test/`.
- Messages de commit au format Conventional Commits (`feat:`, `fix:`, `docs:`…).
