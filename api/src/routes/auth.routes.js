// Routes d'authentification. Il n'y a pas d'inscription publique :
// les comptes sont créés par l'administrateur (scripts/create-user.js).

import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { loginRateLimit } from '../middlewares/security.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { loginSchema } from '../validators/auth.schemas.js';

export const authRouter = Router();

authRouter.post('/login', loginRateLimit, validateBody(loginSchema), authController.login);
authRouter.post('/logout', authController.logout);
authRouter.get('/me', requireAuth, authController.me);
