import { Router } from 'express';
import * as categoriesController from '../controllers/categories.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { createCategorySchema } from '../validators/articles.schemas.js';

export const publicCategoriesRouter = Router();
publicCategoriesRouter.get('/', categoriesController.list);

export const manageCategoriesRouter = Router();
manageCategoriesRouter.post(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  validateBody(createCategorySchema),
  categoriesController.create,
);
