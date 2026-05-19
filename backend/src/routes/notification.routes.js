import { Router } from 'express';
import * as controller from '../controllers/notification.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { notificationSchema } from '../validators/schemas.js';

export const notificationRoutes = Router();

notificationRoutes.use(authenticate);
notificationRoutes.get('/', controller.list);
notificationRoutes.post('/', authorize('admin', 'coach'), validate(notificationSchema), controller.create);
notificationRoutes.patch('/:id/read', controller.markRead);
notificationRoutes.delete('/:id', authorize('admin'), controller.remove);
