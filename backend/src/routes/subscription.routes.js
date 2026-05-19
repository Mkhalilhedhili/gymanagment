import { Router } from 'express';
import * as controller from '../controllers/subscription.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { subscriptionSchema, subscriptionUpdateSchema } from '../validators/schemas.js';

export const subscriptionRoutes = Router();

subscriptionRoutes.use(authenticate);
subscriptionRoutes.get('/plans', controller.plans);
subscriptionRoutes.get('/', controller.list);
subscriptionRoutes.post('/', authorize('admin', 'coach'), validate(subscriptionSchema), controller.create);
subscriptionRoutes.get('/:id', controller.get);
subscriptionRoutes.put('/:id', authorize('admin', 'coach'), validate(subscriptionUpdateSchema), controller.update);
subscriptionRoutes.post('/:id/renew', authorize('admin', 'coach'), controller.renew);
subscriptionRoutes.delete('/:id', authorize('admin'), controller.remove);
