// Règles métier des catégories.

import * as categoriesModel from '../models/categories.model.js';
import { slugify } from '../utils/slugify.js';

export function listAll() {
  return categoriesModel.listAll();
}

export function create({ name }) {
  // Un doublon (nom ou slug) est refusé par la contrainte d'unicité :
  // le gestionnaire d'erreurs le traduit en 409.
  return categoriesModel.insert({ name, slug: slugify(name) });
}
