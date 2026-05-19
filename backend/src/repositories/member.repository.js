import { Member, Subscription } from '../models/index.js';
import * as userRepository from './user.repository.js';
import { byCreatedDesc, dateOnly, hasText, id, isId, paginate } from './mongo.helpers.js';

async function latestSubscription(memberId) {
  return Subscription.findOne({ member_id: memberId }).sort({ end_date: -1 }).lean();
}

async function serialize(member) {
  if (!member) return null;
  const plain = member.toObject ? member.toObject() : member;
  const user = plain.user_id || {};
  const coach = plain.coach_id || null;
  const coachUser = coach?.user_id || null;
  const subscription = await latestSubscription(plain._id);
  return {
    id: id(plain),
    user_id: id(user),
    coach_id: id(coach),
    name: user.name,
    email: user.email,
    phone: user.phone || null,
    avatar_url: user.avatar_url || null,
    user_status: user.status,
    coach_name: coachUser?.name || null,
    dob: dateOnly(plain.dob),
    gender: plain.gender || null,
    emergency_contact: plain.emergency_contact || null,
    joined_at: dateOnly(plain.joined_at),
    goal: plain.goal || null,
    height_cm: plain.height_cm || null,
    weight_kg: plain.weight_kg || null,
    status: plain.status,
    subscription_status: subscription?.status || null,
    subscription_end: dateOnly(subscription?.end_date),
    created_at: plain.created_at,
    updated_at: plain.updated_at
  };
}

function baseQuery() {
  return Member.find().populate('user_id').populate({ path: 'coach_id', populate: { path: 'user_id' } }).lean();
}

export async function list(filters) {
  let rows = await baseQuery();
  if (filters.search) {
    rows = rows.filter((member) => hasText(member.user_id?.name, filters.search) || hasText(member.user_id?.email, filters.search) || hasText(member.user_id?.phone, filters.search));
  }
  if (filters.status) rows = rows.filter((member) => member.status === filters.status);
  if (filters.coachId) rows = rows.filter((member) => id(member.coach_id) === String(filters.coachId));
  rows.sort(byCreatedDesc);
  const total = rows.length;
  return { rows: await Promise.all(paginate(rows, filters).map(serialize)), total };
}

export async function findById(memberId) {
  if (!isId(memberId)) return null;
  return serialize(await Member.findById(memberId).populate('user_id').populate({ path: 'coach_id', populate: { path: 'user_id' } }).lean());
}

export async function findByUserId(userId) {
  if (!isId(userId)) return null;
  return serialize(await Member.findOne({ user_id: userId }).populate('user_id').populate({ path: 'coach_id', populate: { path: 'user_id' } }).lean());
}

export async function create(data) {
  const user = await userRepository.create({
    name: data.name,
    email: data.email,
    passwordHash: data.passwordHash,
    phone: data.phone,
    role: 'member',
    status: data.status === 'inactive' ? 'inactive' : 'active'
  });
  const member = await Member.create({
    user_id: user.id,
    coach_id: data.coachId || null,
    dob: data.dob || null,
    gender: data.gender || null,
    emergency_contact: data.emergencyContact || null,
    joined_at: data.joinedAt || new Date(),
    goal: data.goal || null,
    height_cm: data.heightCm || null,
    weight_kg: data.weightKg || null,
    status: data.status || 'active'
  });
  return findById(member._id);
}

export async function update(memberId, data) {
  const current = await findById(memberId);
  if (!current) return null;
  await userRepository.update(current.user_id, {
    name: data.name,
    phone: data.phone,
    avatarUrl: data.avatarUrl,
    status: data.userStatus
  });
  await Member.findByIdAndUpdate(memberId, {
    ...(data.coachId !== undefined ? { coach_id: data.coachId || null } : {}),
    ...(data.dob !== undefined ? { dob: data.dob || null } : {}),
    ...(data.gender !== undefined ? { gender: data.gender || null } : {}),
    ...(data.emergencyContact !== undefined ? { emergency_contact: data.emergencyContact || null } : {}),
    ...(data.goal !== undefined ? { goal: data.goal || null } : {}),
    ...(data.heightCm !== undefined ? { height_cm: data.heightCm || null } : {}),
    ...(data.weightKg !== undefined ? { weight_kg: data.weightKg || null } : {}),
    ...(data.status !== undefined ? { status: data.status } : {})
  });
  return findById(memberId);
}

export async function softDelete(memberId) {
  const current = await findById(memberId);
  if (!current) return null;
  await Member.findByIdAndUpdate(memberId, { status: 'inactive' });
  await userRepository.update(current.user_id, { status: 'inactive' });
  return findById(memberId);
}

export async function assignCoach(memberIds, coachId) {
  await Member.updateMany({ _id: { $in: memberIds } }, { coach_id: coachId });
  return Promise.all(memberIds.map(findById));
}
