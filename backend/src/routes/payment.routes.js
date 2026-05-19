import { Router } from 'express';
import * as controller from '../controllers/payment.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { paymentSchema, paymentUpdateSchema } from '../validators/schemas.js';

export const paymentRoutes = Router();

paymentRoutes.use(authenticate);
paymentRoutes.get('/stats/summary', controller.stats);
paymentRoutes.get('/', controller.list);
paymentRoutes.post('/', authorize('admin', 'coach'), validate(paymentSchema), controller.create);
paymentRoutes.get('/:id', controller.get);
paymentRoutes.put('/:id', authorize('admin', 'coach'), validate(paymentUpdateSchema), controller.update);
paymentRoutes.delete('/:id', authorize('admin'), controller.remove);
