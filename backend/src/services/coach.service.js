import bcrypt from 'bcryptjs';
import { ApiError } from '../utils/ApiError.js';
import { getMeta, getPagination } from '../utils/pagination.js';
import * as coachRepository from '../repositories/coach.repository.js';
import * as memberRepository from '../repositories/member.repository.js';
import * as userRepository from '../repositories/user.repository.js';

export async function list(query) {
  const filters = { ...getPagination(query), search: query.search, status: query.status };
  const result = await coachRepository.list(filters);
  return { data: result.rows, meta: getMeta(result.total, filters.page, filters.limit) };
}

export async function get(id) {
  const coach = await coachRepository.findById(id);
  if (!coach) throw new ApiError(404, 'Coach not found');
  return coach;
}

export async function create(data) {
  const existing = await userRepository.findByEmail(data.email);
  if (existing) throw new ApiError(409, 'Email is already registered');
  return coachRepository.create({
    ...data,
    passwordHash: await bcrypt.hash(data.password || 'Coach123!', 10)
  });
}

export async function update(id, data) {
  const coach = await coachRepository.update(id, data);
  if (!coach) throw new ApiError(404, 'Coach not found');
  return coach;
}

export async function remove(id) {
  const coach = await coachRepository.softDelete(id);
  if (!coach) throw new ApiError(404, 'Coach not found');
  return coach;
}

export async function assignMembers(id, memberIds) {
  await get(id);
  return memberRepository.assignCoach(memberIds, id);
}
