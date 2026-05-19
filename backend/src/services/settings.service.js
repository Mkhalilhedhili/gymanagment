import * as settingsRepository from '../repositories/settings.repository.js';
import * as authService from './auth.service.js';

export const get = settingsRepository.getSettings;
export const update = settingsRepository.updateSettings;
export const changePassword = authService.changePassword;
