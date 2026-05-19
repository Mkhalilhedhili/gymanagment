import { Router } from 'express';
import * as controller from '../controllers/settings.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { passwordChangeSchema, settingsSchema } from '../validators/schemas.js';

export const settingsRoutes = Router();

settingsRoutes.use(authenticate);
settingsRoutes.get('/', controller.get);
settingsRoutes.put('/', authorize('admin'), validate(settingsSchema), controller.update);
settingsRoutes.put('/password', validate(passwordChangeSchema), controller.changePassword);
