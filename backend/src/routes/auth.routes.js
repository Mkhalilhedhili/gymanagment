import { Router } from 'express';
import * as controller from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, profileUpdateSchema, registerSchema } from '../validators/schemas.js';

export const authRoutes = Router();

authRoutes.post('/register', validate(registerSchema), controller.register);
authRoutes.post('/login', validate(loginSchema), controller.login);
authRoutes.get('/me', authenticate, controller.me);
authRoutes.put('/me', authenticate, validate(profileUpdateSchema), controller.updateMe);
