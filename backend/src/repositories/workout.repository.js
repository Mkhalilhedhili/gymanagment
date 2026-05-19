import { WorkoutPlan } from '../models/index.js';
import { byCreatedDesc, dateOnly, dateTime, hasText, id, isId, paginate } from './mongo.helpers.js';

function exerciseSerialize(exercise) {
  if (!exercise) return null;
  const plain = exercise.toObject ? exercise.toObject() : exercise;
  return {
    id: id(plain),
    workout_plan_id: id(plain.workout_plan_id),
    name: plain.name,
    sets: plain.sets || null,
    reps: plain.reps || null,
    weight: plain.weight || null,
    rest_seconds: plain.rest_seconds || null,
    day_order: plain.day_order || 1,
    completed: Boolean(plain.completed),
    completed_at: dateTime(plain.completed_at),
    created_at: plain.created_at,
    updated_at: plain.updated_at
  };
}

function serialize(plan, includeExercises = false) {
  if (!plan) return null;
  const plain = plan.toObject ? plan.toObject() : plan;
  const coach = plain.coach_id || {};
  const coachUser = coach.user_id || {};
  const member = plain.member_id || {};
  const memberUser = member.user_id || {};
  const exercises = (plain.exercises || []).sort((a, b) => (a.day_order || 1) - (b.day_order || 1)).map((exercise) => ({
    ...exercise,
    workout_plan_id: plain._id
  }));
  const base = {
    id: id(plain),
    coach_id: id(coach),
    member_id: id(member),
    title: plain.title,
    description: plain.description || null,
    level: plain.level,
    start_date: dateOnly(plain.start_date),
    end_date: dateOnly(plain.end_date),
    status: plain.status,
    coach_name: coachUser.name,
    member_name: memberUser.name,
    exercise_count: exercises.length,
    completed_count: exercises.filter((exercise) => exercise.completed).length,
    created_at: plain.created_at,
    updated_at: plain.updated_at
  };
  if (includeExercises) base.exercises = exercises.map(exerciseSerialize);
  return base;
}

function populated() {
  return WorkoutPlan.find()
    .populate({ path: 'coach_id', populate: { path: 'user_id' } })
    .populate({ path: 'member_id', populate: { path: 'user_id' } })
    .lean();
}

export async function list(filters) {
  let rows = await populated();
  if (filters.coachId) rows = rows.filter((row) => id(row.coach_id) === String(filters.coachId));
  if (filters.memberId) rows = rows.filter((row) => id(row.member_id) === String(filters.memberId));
  if (filters.status) rows = rows.filter((row) => row.status === filters.status);
  if (filters.search) {
    rows = rows.filter((row) => hasText(row.title, filters.search) || hasText(row.member_id?.user_id?.name, filters.search) || hasText(row.coach_id?.user_id?.name, filters.search));
  }
  rows.sort(byCreatedDesc);
  const total = rows.length;
  return { rows: paginate(rows, filters).map((row) => serialize(row)), total };
}

export async function findById(planId) {
  if (!isId(planId)) return null;
  const row = await WorkoutPlan.findById(planId)
    .populate({ path: 'coach_id', populate: { path: 'user_id' } })
    .populate({ path: 'member_id', populate: { path: 'user_id' } })
    .lean();
  return serialize(row, true);
}

export async function create(data) {
  const row = await WorkoutPlan.create({
    coach_id: data.coachId,
    member_id: data.memberId,
    title: data.title,
    description: data.description || null,
    level: data.level,
    start_date: data.startDate || null,
    end_date: data.endDate || null,
    status: data.status || 'active',
    exercises: (data.exercises || []).map((exercise) => ({
      name: exercise.name,
      sets: exercise.sets || null,
      reps: exercise.reps || null,
      weight: exercise.weight || null,
      rest_seconds: exercise.restSeconds || null,
      day_order: exercise.dayOrder || 1
    }))
  });
  return findById(row._id);
}

export async function update(planId, data) {
  if (!isId(planId)) return null;
  await WorkoutPlan.findByIdAndUpdate(planId, {
    ...(data.title !== undefined ? { title: data.title } : {}),
    ...(data.description !== undefined ? { description: data.description || null } : {}),
    ...(data.level !== undefined ? { level: data.level } : {}),
    ...(data.startDate !== undefined ? { start_date: data.startDate || null } : {}),
    ...(data.endDate !== undefined ? { end_date: data.endDate || null } : {}),
    ...(data.status !== undefined ? { status: data.status } : {})
  });
  return findById(planId);
}

export async function remove(planId) {
  if (!isId(planId)) return;
  await WorkoutPlan.findByIdAndDelete(planId);
}

export async function addExercise(planId, exercise) {
  if (!isId(planId)) return null;
  const plan = await WorkoutPlan.findById(planId);
  if (!plan) return null;
  plan.exercises.push({
    name: exercise.name,
    sets: exercise.sets || null,
    reps: exercise.reps || null,
    weight: exercise.weight || null,
    rest_seconds: exercise.restSeconds || null,
    day_order: exercise.dayOrder || 1
  });
  await plan.save();
  const created = plan.exercises[plan.exercises.length - 1].toObject();
  return exerciseSerialize({ ...created, workout_plan_id: plan._id });
}

export async function completeExercise(exerciseId, completed) {
  if (!isId(exerciseId)) return null;
  const plan = await WorkoutPlan.findOne({ 'exercises._id': exerciseId });
  if (!plan) return null;
  const exercise = plan.exercises.id(exerciseId);
  if (!exercise) return null;
  exercise.completed = Boolean(completed);
  exercise.completed_at = completed ? new Date() : null;
  await plan.save();
  return exerciseSerialize({ ...exercise.toObject(), workout_plan_id: plan._id });
}
