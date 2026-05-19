import bcrypt from 'bcryptjs';
import { ApiError } from '../utils/ApiError.js';
import { signToken } from '../utils/jwt.js';
import * as userRepository from '../repositories/user.repository.js';
import * as memberRepository from '../repositories/member.repository.js';
import * as coachRepository from '../repositories/coach.repository.js';

async function profileFor(user) {
  if (user.role === 'member') {
    return memberRepository.findByUserId(user.id);
  }
  if (user.role === 'coach') {
    return coachRepository.findByUserId(user.id);
  }
  return null;
}

export async function register(data) {
  const existing = await userRepository.findByEmail(data.email);
  if (existing) throw new ApiError(409, 'Email is already registered');

  const passwordHash = await bcrypt.hash(data.password, 10);
  const member = await memberRepository.create({
    ...data,
    passwordHash,
    joinedAt: new Date(),
    status: 'active'
  });
  const user = await userRepository.findById(member.user_id);
  return { user, profile: member, token: signToken(user) };
}

export async function login({ email, password }) {
  const record = await userRepository.findByEmail(email);
  if (!record || record.status !== 'active') throw new ApiError(401, 'Invalid credentials');

  let matches = false;
  try {
    matches = await bcrypt.compare(password, record.password_hash);
  } catch {
    matches = false;
  }
  if (!matches && record.password_hash === password) {
    matches = true;
    await userRepository.updatePassword(record.id, await bcrypt.hash(password, 10));
  }
  if (!matches) throw new ApiError(401, 'Invalid credentials');

  const user = await userRepository.findById(record.id);
  return { user, profile: await profileFor(user), token: signToken(user) };
}

export async function me(userId) {
  const user = await userRepository.findById(userId);
  return { user, profile: await profileFor(user) };
}

export async function updateMe(userId, data) {
  const user = await userRepository.update(userId, data);
  return { user, profile: await profileFor(user) };
}

export async function changePassword(userId, data) {
  const record = await userRepository.findPasswordById(userId);
  const matches = record && (await bcrypt.compare(data.currentPassword, record.password_hash));
  if (!matches) throw new ApiError(422, 'Current password is incorrect');
  await userRepository.updatePassword(userId, await bcrypt.hash(data.newPassword, 10));
}
