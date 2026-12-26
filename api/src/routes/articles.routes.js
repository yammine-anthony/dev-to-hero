// Deux routeurs distincts :
// - publicArticlesRouter : lecture des articles publiés, sans compte ;
// - manageArticlesRouter : espace auteur / administrateur, authentifié.
// La séparation rend visible, dès la lecture des URL, ce qui est protégé.

import { Router } from 'express';
import * as articlesController from '../controllers/articles.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';
import { validateBody, validateParams, validateQuery } from '../middlewares/validate.middleware.js';
import {
  changeStatusSchema,
  createArticleSchema,
  idParamSchema,
  managementListQuerySchema,
  publicListQuerySchema,
  updateArticleSchema,
} from '../validators/articles.schemas.js';

export const publicArticlesRouter = Router();

publicArticlesRouter.get('/', validateQuery(publicListQuerySchema), articlesController.listPublished);
publicArticlesRouter.get('/:slug', articlesController.getPublished);

export const manageArticlesRouter = Router();

// Toutes les routes de gestion exigent un compte AUTEUR ou ADMIN.
manageArticlesRouter.use(requireAuth, requireRole('AUTEUR', 'ADMIN'));

manageArticlesRouter.get('/', validateQuery(managementListQuerySchema), articlesController.listForManagement);
manageArticlesRouter.post('/', validateBody(createArticleSchema), articlesController.create);
manageArticlesRouter.get('/:id', validateParams(idParamSchema), articlesController.getForManagement);
manageArticlesRouter.patch('/:id', validateParams(idParamSchema), validateBody(updateArticleSchema), articlesController.update);
manageArticlesRouter.post('/:id/status', validateParams(idParamSchema), validateBody(changeStatusSchema), articlesController.changeStatus);
manageArticlesRouter.delete('/:id', validateParams(idParamSchema), articlesController.remove);
