// Accès aux données des articles. Uniquement du SQL paramétré ($1, $2…),
// aucune règle métier.
// Les fonctions d'écriture acceptent un paramètre `db` : le pool par défaut,
// ou le client d'une transaction en cours (voir db/transaction.js).

import { pool } from '../db/pool.js';

// Catégories de l'article, regroupées par PostgreSQL en un tableau JSON
// ([] si l'article n'en a aucune). Évite une requête par article.
const CATEGORIES_JSON = `
  coalesce(
    (select json_agg(json_build_object('id', c.id, 'name', c.name, 'slug', c.slug) order by c.name)
       from articles_categories ac
       join categories c on c.id = ac.category_id
      where ac.article_id = a.id),
    '[]'::json
  ) as categories`;

const SUMMARY_COLUMNS = `a.id, a.title, a.slug, a.excerpt, a.status, a.published_at,
  a.created_at, a.updated_at, a.author_id, u.pseudo as author_pseudo, ${CATEGORIES_JSON}`;

const FULL_COLUMNS = `${SUMMARY_COLUMNS}, a.content`;

// ---------- Lecture publique : articles publiés uniquement ----------

// Filtre facultatif par catégorie : quand $1 vaut null, la condition est
// toujours vraie. Le « ::text » indique à PostgreSQL le type de $1, qu'il ne
// peut pas deviner quand la valeur envoyée est null.
const PUBLISHED_FILTER = `a.status = 'PUBLIE'
  and ($1::text is null or exists (
    select 1 from articles_categories ac
      join categories c on c.id = ac.category_id
     where ac.article_id = a.id and c.slug = $1))`;

export async function listPublished({ categorySlug, limit, offset }) {
  const category = categorySlug || null;
  const items = await pool.query(
    `select ${SUMMARY_COLUMNS}
       from articles a join users u on u.id = a.author_id
      where ${PUBLISHED_FILTER}
      order by a.published_at desc
      limit $2 offset $3`,
    [category, limit, offset],
  );
  const count = await pool.query(`select count(*) as total from articles a where ${PUBLISHED_FILTER}`, [category]);
  return { items: items.rows, total: count.rows[0].total };
}

export async function findPublishedBySlug(slug) {
  const { rows } = await pool.query(
    `select ${FULL_COLUMNS}
       from articles a join users u on u.id = a.author_id
      where a.slug = $1 and a.status = 'PUBLIE'`,
    [slug],
  );
  return rows[0] || null;
}

// ---------- Espace de gestion ----------

// Deux filtres facultatifs, sur le même principe que PUBLISHED_FILTER :
// authorId à null → tous les auteurs (administrateur) ; status à null → tous les statuts.
export async function listForManagement({ authorId, status }) {
  const { rows } = await pool.query(
    `select ${SUMMARY_COLUMNS}
       from articles a join users u on u.id = a.author_id
      where ($1::bigint is null or a.author_id = $1)
        and ($2::article_status is null or a.status = $2)
      order by a.updated_at desc`,
    [authorId || null, status || null],
  );
  return rows;
}

export async function findById(id, db = pool) {
  const { rows } = await db.query(
    `select ${FULL_COLUMNS}
       from articles a join users u on u.id = a.author_id
      where a.id = $1`,
    [id],
  );
  return rows[0] || null;
}

export async function slugExists(slug, db = pool) {
  const { rows } = await db.query('select 1 from articles where slug = $1', [slug]);
  return rows.length > 0;
}

export async function insert({ authorId, title, slug, excerpt, content }, db = pool) {
  const { rows } = await db.query(
    `insert into articles (author_id, title, slug, excerpt, content)
     values ($1, $2, $3, $4, $5)
     returning id`,
    [authorId, title, slug, excerpt || null, content],
  );
  return rows[0].id;
}

// Le service fournit toujours les trois valeurs (anciennes ou modifiées).
export async function updateContent(id, { title, excerpt, content }, db = pool) {
  await db.query(
    'update articles set title = $2, excerpt = $3, content = $4 where id = $1',
    [id, title, excerpt, content],
  );
}

// published_at est calculé par le service. La contrainte
// articles_published_at_coherent garantit en base qu'un article PUBLIE a
// toujours une date, et qu'un article non publié n'en a pas.
export async function updateStatus(id, status, publishedAt, db = pool) {
  await db.query(
    'update articles set status = $2, published_at = $3 where id = $1',
    [id, status, publishedAt],
  );
}

// Remplace toutes les catégories de l'article (10 au plus, voir le validateur).
export async function replaceCategories(articleId, categoryIds, db = pool) {
  await db.query('delete from articles_categories where article_id = $1', [articleId]);
  for (const categoryId of categoryIds) {
    await db.query(
      'insert into articles_categories (article_id, category_id) values ($1, $2)',
      [articleId, categoryId],
    );
  }
}

export async function remove(id, db = pool) {
  await db.query('delete from articles where id = $1', [id]);
}
