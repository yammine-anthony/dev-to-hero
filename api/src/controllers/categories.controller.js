import * as categoriesService from '../services/categories.service.js';

export async function list(req, res) {
  res.json({ items: await categoriesService.listAll() });
}

export async function create(req, res) {
  res.status(201).json(await categoriesService.create(req.body));
}
