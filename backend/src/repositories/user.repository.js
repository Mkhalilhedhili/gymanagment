import { User } from '../models/index.js';
import { id, isId } from './mongo.helpers.js';

function serialize(user, includePassword = false) {
  if (!user) return null;
  const plain = user.toObject ? user.toObject() : user;
  const result = {
    id: id(plain),
    name: plain.name,
    email: plain.email,
    phone: plain.phone || null,
    role: plain.role,
    avatar_url: plain.avatar_url || null,
    status: plain.status,
    created_at: plain.created_at,
    updated_at: plain.updated_at
  };
  if (includePassword) result.password_hash = plain.password_hash;
  return result;
}

export async function findByEmail(email) {
  const user = await User.findOne({ email: String(email).toLowerCase() }).lean();
  return serialize(user, true);
}

export async function findById(userId) {
  if (!isId(userId)) return null;
  const user = await User.findById(userId).lean();
  return serialize(user);
}

export async function findPasswordById(userId) {
  if (!isId(userId)) return null;
  const user = await User.findById(userId).select('_id password_hash').lean();
  return user ? { id: id(user), password_hash: user.password_hash } : null;
}

export async function create(data) {
  const user = await User.create({
    name: data.name,
    email: String(data.email).toLowerCase(),
    password_hash: data.passwordHash,
    phone: data.phone || null,
    role: data.role,
    status: data.status || 'active'
  });
  return findById(user._id);
}

export async function update(userId, data) {
  if (!isId(userId)) return null;
  await User.findByIdAndUpdate(userId, {
    ...(data.name !== undefined ? { name: data.name } : {}),
    ...(data.email !== undefined ? { email: String(data.email).toLowerCase() } : {}),
    ...(data.phone !== undefined ? { phone: data.phone || null } : {}),
    ...(data.avatarUrl !== undefined ? { avatar_url: data.avatarUrl || null } : {}),
    ...(data.status !== undefined ? { status: data.status } : {})
  });
  return findById(userId);
}

export async function updatePassword(userId, passwordHash) {
  if (!isId(userId)) return;
  await User.findByIdAndUpdate(userId, { password_hash: passwordHash });
}
