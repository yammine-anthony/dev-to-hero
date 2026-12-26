// Accès aux données des articles. Uniquement du SQL paramétré, aucune règle métier.
// Les fonctions d'écriture acceptent un paramètre `db` : le pool par défaut,
// ou le client d'une transaction en cours (voir db/transaction.js).

import { pool } from '../db/pool.js';

// Catégories d'un article, agrégées en tableau JSON ([] si aucune).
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

export async function listPublished({ categorySlug, limit, offset }) {
  const filter = `a.status = 'PUBLIE'
    and ($1::text is null or exists (
      select 1 from articles_categories ac
        join categories c on c.id = ac.category_id
       where ac.article_id = a.id and c.slug = $1))`;

  const [items, count] = await Promise.all([
    pool.query(
      `select ${SUMMARY_COLUMNS}
         from articles a join users u on u.id = a.author_id
        where ${filter}
        order by a.published_at desc
        limit $2 offset $3`,
      [categorySlug ?? null, limit, offset],
    ),
    pool.query(`select count(*) as total from articles a where ${filter}`, [categorySlug ?? null]),
  ]);

  return { items: items.rows, total: count.rows[0].total };
}

export async function findPublishedBySlug(slug) {
  const { rows } = await pool.query(
    `select ${FULL_COLUMNS}
       from articles a join users u on u.id = a.author_id
      where a.slug = $1 and a.status = 'PUBLIE'`,
    [slug],
  );
  return rows[0] ?? null;
}

// ---------- Espace de gestion ----------

// authorId à null : tous les articles (administrateur).
export async function listForManagement({ authorId, status }) {
  const { rows } = await pool.query(
    `select ${SUMMARY_COLUMNS}
       from articles a join users u on u.id = a.author_id
      where ($1::bigint is null or a.author_id = $1)
        and ($2::article_status is null or a.status = $2)
      order by a.updated_at desc`,
    [authorId ?? null, status ?? null],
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
  return rows[0] ?? null;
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
    [authorId, title, slug, excerpt ?? null, content],
  );
  return rows[0].id;
}

// Ne met à jour que les champs fournis (coalesce garde l'ancienne valeur).
// excerpt peut être volontairement vidé : on distingue « absent » de « null ».
export async function updateContent(id, { title, content, excerpt, excerptProvided }, db = pool) {
  await db.query(
    `update articles
        set title   = coalesce($2, title),
            content = coalesce($3, content),
            excerpt = case when $4::boolean then $5 else excerpt end
      where id = $1`,
    [id, title ?? null, content ?? null, excerptProvided, excerpt ?? null],
  );
}

// published_at suit le statut : la contrainte articles_published_at_coherent
// garantit en base qu'aucune ligne ne peut sortir de cette règle.
// $2 est typé explicitement : utilisé deux fois, PostgreSQL ne peut pas
// déduire seul s'il s'agit d'un texte ou d'une valeur de l'ENUM.
export async function updateStatus(id, status, db = pool) {
  await db.query(
    `update articles
        set status = $2::article_status,
            published_at = case
              when $2::article_status = 'PUBLIE' then coalesce(published_at, now())
              else null
            end
      where id = $1`,
    [id, status],
  );
}

export async function replaceCategories(articleId, categoryIds, db = pool) {
  await db.query('delete from articles_categories where article_id = $1', [articleId]);
  if (categoryIds.length > 0) {
    await db.query(
      `insert into articles_categories (article_id, category_id)
       select $1, unnest($2::bigint[])`,
      [articleId, categoryIds],
    );
  }
}

export async function remove(id, db = pool) {
  await db.query('delete from articles where id = $1', [id]);
}
