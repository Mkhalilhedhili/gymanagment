import { asyncHandler } from '../utils/asyncHandler.js';
import * as subscriptionService from '../services/subscription.service.js';

export const plans = asyncHandler(async (req, res) => res.json(await subscriptionService.plans()));
export const list = asyncHandler(async (req, res) => res.json(await subscriptionService.list(req.query, req.user)));
export const get = asyncHandler(async (req, res) => res.json(await subscriptionService.get(req.params.id)));
export const create = asyncHandler(async (req, res) => res.status(201).json(await subscriptionService.create(req.body, req.user)));
export const update = asyncHandler(async (req, res) => res.json(await subscriptionService.update(req.params.id, req.body)));
export const renew = asyncHandler(async (req, res) => res.json(await subscriptionService.renew(req.params.id)));
export const remove = asyncHandler(async (req, res) => {
  await subscriptionService.remove(req.params.id);
  res.status(204).send();
});
