import { ApiError } from '../utils/ApiError.js';
import { getMeta, getPagination } from '../utils/pagination.js';
import * as workoutRepository from '../repositories/workout.repository.js';
import * as coachRepository from '../repositories/coach.repository.js';
import * as memberRepository from '../repositories/member.repository.js';

async function roleScope(user) {
  if (user.role === 'coach') {
    const coach = await coachRepository.findByUserId(user.id);
    return { coachId: coach?.id || -1 };
  }
  if (user.role === 'member') {
    const member = await memberRepository.findByUserId(user.id);
    return { memberId: member?.id || -1 };
  }
  return {};
}

export async function list(query, user) {
  const filters = { ...getPagination(query), search: query.search, status: query.status, ...(await roleScope(user)) };
  const result = await workoutRepository.list(filters);
  return { data: result.rows, meta: getMeta(result.total, filters.page, filters.limit) };
}

export async function get(id, user) {
  const plan = await workoutRepository.findById(id);
  if (!plan) throw new ApiError(404, 'Workout plan not found');
  const scope = await roleScope(user);
  if (scope.memberId && String(plan.member_id) !== String(scope.memberId)) throw new ApiError(403, 'Forbidden');
  if (scope.coachId && String(plan.coach_id) !== String(scope.coachId)) throw new ApiError(403, 'Forbidden');
  return plan;
}

export async function create(data, user) {
  if (user.role === 'coach') {
    const coach = await coachRepository.findByUserId(user.id);
    data.coachId = coach?.id;
  }
  if (!data.coachId) throw new ApiError(422, 'Coach is required');
  return workoutRepository.create(data);
}

export async function update(id, data, user) {
  await get(id, user);
  return workoutRepository.update(id, data);
}

export async function remove(id, user) {
  await get(id, user);
  await workoutRepository.remove(id);
}

export async function addExercise(id, data, user) {
  await get(id, user);
  return workoutRepository.addExercise(id, data);
}

export async function completeExercise(exerciseId, completed) {
  const exercise = await workoutRepository.completeExercise(exerciseId, completed);
  if (!exercise) throw new ApiError(404, 'Exercise not found');
  return exercise;
}
