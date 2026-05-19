import { asyncHandler } from '../utils/asyncHandler.js';
import * as paymentService from '../services/payment.service.js';

export const stats = asyncHandler(async (req, res) => res.json(await paymentService.stats()));
export const list = asyncHandler(async (req, res) => res.json(await paymentService.list(req.query, req.user)));
export const get = asyncHandler(async (req, res) => res.json(await paymentService.get(req.params.id)));
export const create = asyncHandler(async (req, res) => res.status(201).json(await paymentService.create(req.body)));
export const update = asyncHandler(async (req, res) => res.json(await paymentService.update(req.params.id, req.body)));
export const remove = asyncHandler(async (req, res) => {
  await paymentService.remove(req.params.id);
  res.status(204).send();
});
