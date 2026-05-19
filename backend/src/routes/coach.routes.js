import { Router } from 'express';
import * as controller from '../controllers/coach.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { assignMembersSchema, coachSchema, coachUpdateSchema } from '../validators/schemas.js';

export const coachRoutes = Router();

coachRoutes.use(authenticate);
coachRoutes.get('/', controller.list);
coachRoutes.post('/', authorize('admin'), validate(coachSchema), controller.create);
coachRoutes.get('/:id', controller.get);
coachRoutes.put('/:id', authorize('admin'), validate(coachUpdateSchema), controller.update);
coachRoutes.delete('/:id', authorize('admin'), controller.remove);
coachRoutes.post('/:id/assign-members', authorize('admin'), validate(assignMembersSchema), controller.assignMembers);
