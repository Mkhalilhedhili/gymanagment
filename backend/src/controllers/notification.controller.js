import { asyncHandler } from '../utils/asyncHandler.js';
import * as notificationService from '../services/notification.service.js';

export const list = asyncHandler(async (req, res) => res.json(await notificationService.list(req.query, req.user)));
export const create = asyncHandler(async (req, res) => res.status(201).json(await notificationService.create(req.body)));
export const markRead = asyncHandler(async (req, res) => res.json(await notificationService.markRead(req.params.id)));
export const remove = asyncHandler(async (req, res) => {
  await notificationService.remove(req.params.id);
  res.status(204).send();
});
