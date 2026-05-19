import bcrypt from 'bcryptjs';
import { ApiError } from '../utils/ApiError.js';
import { getMeta, getPagination } from '../utils/pagination.js';
import * as memberRepository from '../repositories/member.repository.js';
import * as coachRepository from '../repositories/coach.repository.js';
import * as userRepository from '../repositories/user.repository.js';

async function scopedFilters(query, user) {
  const pagination = getPagination(query);
  const filters = { ...pagination, search: query.search, status: query.status, coachId: query.coachId };
  if (user.role === 'coach') {
    const coach = await coachRepository.findByUserId(user.id);
    filters.coachId = coach?.id || -1;
  }
  if (user.role === 'member') {
    const member = await memberRepository.findByUserId(user.id);
    filters.memberId = member?.id;
  }
  return filters;
}

export async function list(query, user) {
  const filters = await scopedFilters(query, user);
  if (user.role === 'member') {
    const row = await memberRepository.findById(filters.memberId);
    return { data: row ? [row] : [], meta: getMeta(row ? 1 : 0, 1, 1) };
  }
  const result = await memberRepository.list(filters);
  return { data: result.rows, meta: getMeta(result.total, filters.page, filters.limit) };
}

export async function get(id, user) {
  const member = await memberRepository.findById(id);
  if (!member) throw new ApiError(404, 'Member not found');
  if (user.role === 'member' && String(member.user_id) !== String(user.id)) throw new ApiError(403, 'Forbidden');
  if (user.role === 'coach') {
    const coach = await coachRepository.findByUserId(user.id);
    if (String(member.coach_id) !== String(coach?.id)) throw new ApiError(403, 'Forbidden');
  }
  return member;
}

export async function create(data, user) {
  const existing = await userRepository.findByEmail(data.email);
  if (existing) throw new ApiError(409, 'Email is already registered');
  if (user.role === 'coach') {
    const coach = await coachRepository.findByUserId(user.id);
    data.coachId = coach?.id;
  }
  return memberRepository.create({
    ...data,
    passwordHash: await bcrypt.hash(data.password || 'Member123!', 10)
  });
}

export async function update(id, data, user) {
  await get(id, user);
  if (user.role === 'member') {
    data = { name: data.name, phone: data.phone, goal: data.goal, heightCm: data.heightCm, weightKg: data.weightKg };
  }
  return memberRepository.update(id, data);
}

export async function remove(id) {
  const member = await memberRepository.softDelete(id);
  if (!member) throw new ApiError(404, 'Member not found');
  return member;
}

export async function uploadAvatar(id, file, user) {
  if (!file) throw new ApiError(422, 'Profile picture is required');
  const member = await get(id, user);
  return memberRepository.update(member.id, { avatarUrl: `/uploads/${file.filename}` });
}
