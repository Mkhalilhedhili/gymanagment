import { asyncHandler } from '../utils/asyncHandler.js';
import * as memberService from '../services/member.service.js';

export const list = asyncHandler(async (req, res) => res.json(await memberService.list(req.query, req.user)));
export const get = asyncHandler(async (req, res) => res.json(await memberService.get(req.params.id, req.user)));
export const create = asyncHandler(async (req, res) => res.status(201).json(await memberService.create(req.body, req.user)));
export const update = asyncHandler(async (req, res) => res.json(await memberService.update(req.params.id, req.body, req.user)));
export const remove = asyncHandler(async (req, res) => res.json(await memberService.remove(req.params.id)));
export const uploadAvatar = asyncHandler(async (req, res) => res.json(await memberService.uploadAvatar(req.params.id, req.file, req.user)));
