import { Settings } from '../models/index.js';
import { id } from './mongo.helpers.js';

function serialize(settings) {
  if (!settings) return null;
  const plain = settings.toObject ? settings.toObject() : settings;
  return {
    id: id(plain),
    gym_name: plain.gym_name,
    email: plain.email || null,
    phone: plain.phone || null,
    address: plain.address || null,
    timezone: plain.timezone,
    currency: plain.currency,
    theme: plain.theme,
    created_at: plain.created_at,
    updated_at: plain.updated_at
  };
}

export async function getSettings() {
  const settings = await Settings.findOne({ key: 'default' }).lean();
  return serialize(settings);
}

export async function updateSettings(data) {
  const settings = await Settings.findOneAndUpdate(
    { key: 'default' },
    {
      ...(data.gymName !== undefined ? { gym_name: data.gymName } : {}),
      ...(data.email !== undefined ? { email: data.email } : {}),
      ...(data.phone !== undefined ? { phone: data.phone || null } : {}),
      ...(data.address !== undefined ? { address: data.address || null } : {}),
      ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
      ...(data.currency !== undefined ? { currency: data.currency } : {}),
      ...(data.theme !== undefined ? { theme: data.theme } : {})
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).lean();
  return serialize(settings);
}
