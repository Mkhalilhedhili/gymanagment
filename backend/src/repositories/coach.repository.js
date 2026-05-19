import { Coach, Member } from '../models/index.js';
import * as userRepository from './user.repository.js';
import { byCreatedDesc, hasText, id, isId, paginate } from './mongo.helpers.js';

async function serialize(coach) {
  if (!coach) return null;
  const plain = coach.toObject ? coach.toObject() : coach;
  const user = plain.user_id || {};
  const memberCount = await Member.countDocuments({ coach_id: plain._id, status: 'active' });
  return {
    id: id(plain),
    user_id: id(user),
    name: user.name,
    email: user.email,
    phone: user.phone || null,
    avatar_url: user.avatar_url || null,
    user_status: user.status,
    specialty: plain.specialty || null,
    bio: plain.bio || null,
    hourly_rate: plain.hourly_rate || 0,
    status: plain.status,
    member_count: memberCount,
    created_at: plain.created_at,
    updated_at: plain.updated_at
  };
}

async function findPopulated(filter) {
  return Coach.findOne(filter).populate('user_id').lean();
}

export async function list(filters) {
  let rows = await Coach.find().populate('user_id').lean();
  if (filters.search) {
    rows = rows.filter((coach) => hasText(coach.user_id?.name, filters.search) || hasText(coach.user_id?.email, filters.search) || hasText(coach.specialty, filters.search));
  }
  if (filters.status) rows = rows.filter((coach) => coach.status === filters.status);
  rows.sort(byCreatedDesc);
  const total = rows.length;
  return { rows: await Promise.all(paginate(rows, filters).map(serialize)), total };
}

export async function findById(coachId) {
  if (!isId(coachId)) return null;
  return serialize(await findPopulated({ _id: coachId }));
}

export async function findByUserId(userId) {
  if (!isId(userId)) return null;
  return serialize(await findPopulated({ user_id: userId }));
}

export async function create(data) {
  const user = await userRepository.create({
    name: data.name,
    email: data.email,
    passwordHash: data.passwordHash,
    phone: data.phone,
    role: 'coach',
    status: data.status || 'active'
  });
  const coach = await Coach.create({
    user_id: user.id,
    specialty: data.specialty || null,
    bio: data.bio || null,
    hourly_rate: data.hourlyRate || 0,
    status: data.status || 'active'
  });
  return findById(coach._id);
}

export async function update(coachId, data) {
  const current = await findById(coachId);
  if (!current) return null;
  await userRepository.update(current.user_id, {
    name: data.name,
    phone: data.phone,
    avatarUrl: data.avatarUrl,
    status: data.userStatus
  });
  await Coach.findByIdAndUpdate(coachId, {
    ...(data.specialty !== undefined ? { specialty: data.specialty || null } : {}),
    ...(data.bio !== undefined ? { bio: data.bio || null } : {}),
    ...(data.hourlyRate !== undefined ? { hourly_rate: data.hourlyRate || 0 } : {}),
    ...(data.status !== undefined ? { status: data.status } : {})
  });
  return findById(coachId);
}

export async function softDelete(coachId) {
  const current = await findById(coachId);
  if (!current) return null;
  await Coach.findByIdAndUpdate(coachId, { status: 'inactive' });
  await userRepository.update(current.user_id, { status: 'inactive' });
  return findById(coachId);
}
