import { asyncHandler } from '../utils/asyncHandler.js';
import * as workoutService from '../services/workout.service.js';

export const list = asyncHandler(async (req, res) => res.json(await workoutService.list(req.query, req.user)));
export const get = asyncHandler(async (req, res) => res.json(await workoutService.get(req.params.id, req.user)));
export const create = asyncHandler(async (req, res) => res.status(201).json(await workoutService.create(req.body, req.user)));
export const update = asyncHandler(async (req, res) => res.json(await workoutService.update(req.params.id, req.body, req.user)));
export const remove = asyncHandler(async (req, res) => {
  await workoutService.remove(req.params.id, req.user);
  res.status(204).send();
});
export const addExercise = asyncHandler(async (req, res) => res.status(201).json(await workoutService.addExercise(req.params.id, req.body, req.user)));
export const completeExercise = asyncHandler(async (req, res) => res.json(await workoutService.completeExercise(req.params.exerciseId, req.body.completed)));
