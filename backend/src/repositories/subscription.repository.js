import { Subscription, SubscriptionPlan } from '../models/index.js';
import { byEndDateDesc, dateOnly, hasText, id, isId, paginate } from './mongo.helpers.js';

function serializePlan(plan) {
  if (!plan) return null;
  const plain = plan.toObject ? plan.toObject() : plan;
  return {
    id: id(plain),
    name: plain.name,
    duration_months: plain.duration_months,
    price: plain.price,
    status: plain.status,
    created_at: plain.created_at,
    updated_at: plain.updated_at
  };
}

function serialize(subscription) {
  if (!subscription) return null;
  const plain = subscription.toObject ? subscription.toObject() : subscription;
  const member = plain.member_id || {};
  const user = member.user_id || {};
  const plan = plain.plan_id || {};
  return {
    id: id(plain),
    member_id: id(member),
    plan_id: id(plan),
    start_date: dateOnly(plain.start_date),
    end_date: dateOnly(plain.end_date),
    status: plain.status,
    auto_renew: Boolean(plain.auto_renew),
    created_by: id(plain.created_by),
    member_name: user.name,
    plan_name: plan.name,
    price: plan.price,
    duration_months: plan.duration_months,
    created_at: plain.created_at,
    updated_at: plain.updated_at
  };
}

function populated() {
  return Subscription.find()
    .populate({ path: 'member_id', populate: { path: 'user_id' } })
    .populate('plan_id')
    .populate('created_by')
    .lean();
}

export async function expireOldSubscriptions() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  await Subscription.updateMany({ end_date: { $lt: today }, status: 'active' }, { status: 'expired' });
}

export async function listPlans() {
  const rows = await SubscriptionPlan.find({ status: 'active' }).sort({ duration_months: 1 }).lean();
  return rows.map(serializePlan);
}

export async function list(filters) {
  let rows = await populated();
  if (filters.status) rows = rows.filter((row) => row.status === filters.status);
  if (filters.memberId) rows = rows.filter((row) => id(row.member_id) === String(filters.memberId));
  if (filters.search) {
    rows = rows.filter((row) => hasText(row.member_id?.user_id?.name, filters.search) || hasText(row.plan_id?.name, filters.search));
  }
  rows.sort(byEndDateDesc);
  const total = rows.length;
  return { rows: paginate(rows, filters).map(serialize), total };
}

export async function findById(subscriptionId) {
  if (!isId(subscriptionId)) return null;
  const row = await Subscription.findById(subscriptionId)
    .populate({ path: 'member_id', populate: { path: 'user_id' } })
    .populate('plan_id')
    .populate('created_by')
    .lean();
  return serialize(row);
}

export async function create(data) {
  const row = await Subscription.create({
    member_id: data.memberId,
    plan_id: data.planId,
    start_date: data.startDate,
    end_date: data.endDate,
    status: data.status,
    auto_renew: Boolean(data.autoRenew),
    created_by: data.createdBy
  });
  return findById(row._id);
}

export async function update(subscriptionId, data) {
  if (!isId(subscriptionId)) return null;
  await Subscription.findByIdAndUpdate(subscriptionId, {
    ...(data.planId !== undefined ? { plan_id: data.planId } : {}),
    ...(data.startDate !== undefined ? { start_date: data.startDate } : {}),
    ...(data.endDate !== undefined ? { end_date: data.endDate } : {}),
    ...(data.status !== undefined ? { status: data.status } : {}),
    ...(data.autoRenew !== undefined ? { auto_renew: Boolean(data.autoRenew) } : {})
  });
  return findById(subscriptionId);
}

export async function remove(subscriptionId) {
  if (!isId(subscriptionId)) return;
  await Subscription.findByIdAndDelete(subscriptionId);
}
