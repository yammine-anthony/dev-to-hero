// Formats attendus en entrée pour les articles et les catégories.
//
// z.strictObject refuse tout champ inconnu (400) au lieu de l'ignorer.
// Une requête forgée qui glisse { "status": "PUBLIE" } dans une
// modification de contenu est donc rejetée ET visible, pas silencieusement
// nettoyée.

import { z } from 'zod';

const title = z.string().trim().min(3, 'Titre trop court (3 caractères minimum)').max(200);
const excerpt = z.string().trim().max(300, 'Chapô trop long (300 caractères maximum)').nullable();
const content = z.string().trim().min(1, 'Contenu requis').max(50_000);
const categoryIds = z.array(z.number().int().positive()).max(10);

export const ARTICLE_STATUSES = ['BROUILLON', 'RELECTURE', 'PUBLIE'];

export const createArticleSchema = z.strictObject({
  title,
  excerpt: excerpt.optional(),
  content,
  categoryIds: categoryIds.default([]),
});

export const updateArticleSchema = z
  .strictObject({
    title: title.optional(),
    excerpt: excerpt.optional(),
    content: content.optional(),
    categoryIds: categoryIds.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, 'Aucune modification fournie');

export const changeStatusSchema = z.strictObject({
  status: z.enum(ARTICLE_STATUSES),
});

export const createCategorySchema = z.strictObject({
  name: z.string().trim().min(2).max(60),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const publicListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  category: z.string().regex(/^[a-z0-9-]+$/).max(80).optional(),
});

export const managementListQuerySchema = z.object({
  status: z.enum(ARTICLE_STATUSES).optional(),
});
