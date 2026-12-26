// Contrôleurs des articles : traduisent HTTP ↔ service, sans règle métier.

import * as articlesService from '../services/articles.service.js';

// ---------- Public ----------

export async function listPublished(req, res) {
  const { page, category } = req.valid.query;
  res.json(await articlesService.listPublished({ page, categorySlug: category }));
}

export async function getPublished(req, res) {
  res.json(await articlesService.getPublishedBySlug(req.params.slug));
}

// ---------- Gestion (authentifié) ----------

export async function listForManagement(req, res) {
  res.json({ items: await articlesService.listForManagement(req.user, req.valid.query) });
}

export async function getForManagement(req, res) {
  res.json(await articlesService.getForManagement(req.user, req.valid.params.id));
}

export async function create(req, res) {
  const article = await articlesService.create(req.user, req.body);
  res.status(201).json(article);
}

export async function update(req, res) {
  res.json(await articlesService.update(req.user, req.valid.params.id, req.body));
}

export async function changeStatus(req, res) {
  res.json(await articlesService.changeStatus(req.user, req.valid.params.id, req.body.status));
}

export async function remove(req, res) {
  await articlesService.remove(req.user, req.valid.params.id);
  res.status(204).end();
}
