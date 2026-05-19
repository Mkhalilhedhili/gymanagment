import { asyncHandler } from '../utils/asyncHandler.js';
import * as settingsService from '../services/settings.service.js';

export const get = asyncHandler(async (req, res) => res.json(await settingsService.get()));
export const update = asyncHandler(async (req, res) => res.json(await settingsService.update(req.body)));
export const changePassword = asyncHandler(async (req, res) => {
  await settingsService.changePassword(req.user.id, req.body);
  res.json({ message: 'Password changed successfully' });
});
