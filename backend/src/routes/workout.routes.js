import { Router } from 'express';
import * as controller from '../controllers/workout.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { completeExerciseSchema, exerciseSchema, workoutPlanSchema, workoutPlanUpdateSchema } from '../validators/schemas.js';

export const workoutRoutes = Router();

workoutRoutes.use(authenticate);
workoutRoutes.get('/', controller.list);
workoutRoutes.post('/', authorize('admin', 'coach'), validate(workoutPlanSchema), controller.create);
workoutRoutes.patch('/exercises/:exerciseId/complete', validate(completeExerciseSchema), controller.completeExercise);
workoutRoutes.get('/:id', controller.get);
workoutRoutes.put('/:id', authorize('admin', 'coach'), validate(workoutPlanUpdateSchema), controller.update);
workoutRoutes.delete('/:id', authorize('admin', 'coach'), controller.remove);
workoutRoutes.post('/:id/exercises', authorize('admin', 'coach'), validate(exerciseSchema), controller.addExercise);
