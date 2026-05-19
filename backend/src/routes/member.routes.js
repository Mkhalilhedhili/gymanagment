import { Router } from 'express';
import * as controller from '../controllers/member.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { memberSchema, memberUpdateSchema } from '../validators/schemas.js';

export const memberRoutes = Router();

memberRoutes.use(authenticate);
memberRoutes.get('/', controller.list);
memberRoutes.post('/', authorize('admin', 'coach'), validate(memberSchema), controller.create);
memberRoutes.get('/:id', controller.get);
memberRoutes.put('/:id', validate(memberUpdateSchema), controller.update);
memberRoutes.delete('/:id', authorize('admin'), controller.remove);
memberRoutes.post('/:id/avatar', upload.single('avatar'), controller.uploadAvatar);
