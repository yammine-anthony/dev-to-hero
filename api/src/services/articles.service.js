// Règles métier des articles : cycle de vie, droits, catégories, slug.
// Le service orchestre : il interroge la politique d'accès, puis les modèles.

import { withTransaction } from '../db/transaction.js';
import { AppError } from '../errors/AppError.js';
import * as articlesModel from '../models/articles.model.js';
import * as categoriesModel from '../models/categories.model.js';
import * as policy from '../policies/articles.policy.js';
import { slugify } from '../utils/slugify.js';
import { logger } from '../utils/logger.js';

const PAGE_SIZE = 10;

// ---------- Lecture publique ----------

export async function listPublished({ page, categorySlug }) {
  const { items, total } = await articlesModel.listPublished({
    categorySlug,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
  return { items: items.map(toPublic), page, pageSize: PAGE_SIZE, total };
}

export async function getPublishedBySlug(slug) {
  const article = await articlesModel.findPublishedBySlug(slug);
  if (!article) throw AppError.notFound('Article introuvable');
  return toPublic(article);
}

// ---------- Espace de gestion ----------

export async function listForManagement(user, { status }) {
  // Un auteur ne voit que ses articles ; l'administrateur voit tout.
  const authorId = user.role === 'ADMIN' ? null : user.id;
  return articlesModel.listForManagement({ authorId, status });
}

export async function getForManagement(user, id) {
  const article = await loadOr404(id);
  // 404 plutôt que 403 : on ne confirme pas l'existence d'un article
  // à quelqu'un qui n'a pas le droit de le voir.
  if (!policy.canView(user, article)) {
    deny(user, article, 'view');
    throw AppError.notFound('Article introuvable');
  }
  return article;
}

export async function create(user, { title, excerpt, content, categoryIds }) {
  // Tout article naît en BROUILLON : le statut n'est pas un champ accepté
  // à la création (le schéma de validation le refuse).
  const id = await withTransaction(async (db) => {
    await assertCategoriesExist(categoryIds, db);
    const slug = await uniqueSlug(title, db);
    const articleId = await articlesModel.insert({ authorId: user.id, title, slug, excerpt, content }, db);
    await articlesModel.replaceCategories(articleId, categoryIds, db);
    return articleId;
  });
  logger.info('articles.created', { articleId: id, userId: user.id });
  return articlesModel.findById(id);
}

export async function update(user, id, changes) {
  const article = await getForManagement(user, id);
  if (!policy.canEdit(user, article)) {
    deny(user, article, 'edit');
    if (article.status === 'RELECTURE') {
      throw AppError.forbidden('Seul un brouillon peut être modifié. Retirez-le de la relecture pour le modifier.');
    }
    throw AppError.forbidden('Un article publié ne peut être modifié que par un administrateur.');
  }

  // Les champs absents de la requête gardent leur valeur actuelle : on part
  // de l'article et on écrase avec ce qui a été envoyé. Un chapô envoyé à
  // null est donc bien effacé.
  const updated = { ...article, ...changes };

  await withTransaction(async (db) => {
    await articlesModel.updateContent(id, updated, db);
    if (changes.categoryIds) {
      await assertCategoriesExist(changes.categoryIds, db);
      await articlesModel.replaceCategories(id, changes.categoryIds, db);
    }
  });
  // Le slug n'est pas recalculé : une URL publiée ne doit pas changer.
  return articlesModel.findById(id);
}

export async function changeStatus(user, id, targetStatus) {
  const article = await getForManagement(user, id);
  if (article.status === targetStatus) return article;

  if (!policy.canChangeStatus(user, article, targetStatus)) {
    deny(user, article, `status:${article.status}->${targetStatus}`);
    if (targetStatus === 'PUBLIE' && user.role !== 'ADMIN') {
      throw AppError.forbidden('Seul un administrateur peut publier un article');
    }
    throw AppError.forbidden(`Passage de ${article.status} à ${targetStatus} non autorisé`);
  }

  // Publier pose la date du jour ; tout autre statut efface la date (la base
  // refuse un article non publié qui aurait une date de publication).
  let publishedAt = null;
  if (targetStatus === 'PUBLIE') publishedAt = new Date();

  await articlesModel.updateStatus(id, targetStatus, publishedAt);
  logger.info('articles.status_changed', {
    articleId: id, userId: user.id, from: article.status, to: targetStatus,
  });
  return articlesModel.findById(id);
}

export async function remove(user, id) {
  const article = await getForManagement(user, id);
  if (!policy.canDelete(user, article)) {
    deny(user, article, 'delete');
    throw AppError.forbidden('Seul un brouillon peut être supprimé par son auteur');
  }
  await articlesModel.remove(id);
  logger.info('articles.deleted', { articleId: id, userId: user.id });
}

// ---------- Outils internes ----------

async function loadOr404(id) {
  const article = await articlesModel.findById(id);
  if (!article) throw AppError.notFound('Article introuvable');
  return article;
}

async function assertCategoriesExist(categoryIds, db) {
  if (categoryIds.length === 0) return;
  const found = await categoriesModel.countExisting(categoryIds, db);
  if (found !== new Set(categoryIds).size) throw AppError.badRequest('Catégorie inconnue');
}

async function uniqueSlug(title, db) {
  const base = slugify(title);
  // « mon-titre », puis « mon-titre-2 », « mon-titre-3 »… jusqu'à en trouver un libre.
  let candidate = base;
  let n = 2;
  while (await articlesModel.slugExists(candidate, db)) {
    candidate = `${base}-${n}`;
    n += 1;
  }
  return candidate;
}

// Une tentative refusée est tracée : c'est ce qui permet de voir
// une requête forgée, que l'interface n'aurait jamais envoyée.
function deny(user, article, action) {
  logger.warn('articles.access_denied', {
    userId: user.id, role: user.role, articleId: article.id, status: article.status, action,
  });
}

// Ce que voit le public : ni identifiant d'auteur, ni statut, ni dates internes.
function toPublic(article) {
  return {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.content, // absent des listes (undefined → non sérialisé)
    author: article.author_pseudo,
    publishedAt: article.published_at,
    categories: article.categories.map(({ name, slug }) => ({ name, slug })),
  };
}
