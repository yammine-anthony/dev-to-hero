# Dev to Hero

Extension de navigateur qui affiche un badge de difficulté (débutant, intermédiaire,
avancé) et la liste des prérequis directement sur les pages de documentation
(MDN en anglais et en français, DevDocs, javascript.info).

- Chrome Web Store et addons.mozilla.org
- Site et blog : [devtohero.com](https://devtohero.com)

## Contenu du dépôt

| Dossier | Contenu | État |
|---|---|---|
| `extension/` | Extension Manifest V3, JavaScript sans framework ni dépendance. `extension/firefox/` contient le manifeste et le popup propres à Firefox. | v2.1.0 en production ; v2.2.0 (permissions réduites) soumise aux stores |
| `site/` | Site vitrine et blog, pages statiques hébergées sur Netlify, qui appellent l'API | En production (blog encore sur Supabase jusqu'à la mise en ligne de l'API) |
| `api/` | API Node.js / Express en couches et PostgreSQL | En développement |
| `extension/scripts/` | Scripts qui ont construit les données de niveau (`page-data.js`), et leur limite | Historique, non publiés dans le paquet |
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

La base est publiée sur `127.0.0.1:5433`, pour ne pas entrer en conflit avec un PostgreSQL déjà installé sur la machine.

## Tests

| Commande | Ce qu'elle lance |
|---|---|
| `npm run lint` (dans `api/`) | ESLint, zéro avertissement toléré |
| `npm run test:unit` (dans `api/`) | Tests unitaires seuls, sans base de données |
| `npm test` (dans `api/`) | Tests unitaires et d'intégration, sur une base PostgreSQL de test |
| `node --test "extension/test/*.test.mjs"` (à la racine) | Tests de l'extension (manifeste, recherche des sections, prérequis, interface) |

Préparer la base de test une seule fois :

```bash
cd api
cp .env.test.example .env.test   # puis adapter le mot de passe
docker compose up -d db
docker compose exec db psql -U devtohero -d devtohero -c "create database devtohero_test"
```

Les tests d'intégration suppriment et recréent le schéma : ils refusent de tourner sur une base dont le nom ne finit pas par `_test`.

Le pipeline GitHub Actions (`.github/workflows/ci.yml`) lance le lint, puis les tests, puis `npm audit`, à chaque push et à chaque pull request. Une PR ne peut pas être fusionnée tant qu'il n'est pas vert.

## Conventions

- `main` est protégée : toute modification passe par une pull request.
- Branches préfixées : `feature/`, `fix/`, `chore/`, `docs/`, `test/`.
- Messages de commit au format Conventional Commits (`feat:`, `fix:`, `docs:`…).
