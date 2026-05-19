import { asyncHandler } from '../utils/asyncHandler.js';
import * as coachService from '../services/coach.service.js';

export const list = asyncHandler(async (req, res) => res.json(await coachService.list(req.query)));
export const get = asyncHandler(async (req, res) => res.json(await coachService.get(req.params.id)));
export const create = asyncHandler(async (req, res) => res.status(201).json(await coachService.create(req.body)));
export const update = asyncHandler(async (req, res) => res.json(await coachService.update(req.params.id, req.body)));
export const remove = asyncHandler(async (req, res) => res.json(await coachService.remove(req.params.id)));
export const assignMembers = asyncHandler(async (req, res) => res.json(await coachService.assignMembers(req.params.id, req.body.memberIds)));
