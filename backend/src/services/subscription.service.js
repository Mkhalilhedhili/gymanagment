import { ApiError } from '../utils/ApiError.js';
import { getMeta, getPagination } from '../utils/pagination.js';
import * as subscriptionRepository from '../repositories/subscription.repository.js';
import * as memberRepository from '../repositories/member.repository.js';

function addMonths(dateValue, months) {
  const date = new Date(dateValue);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
}

function statusFor(endDate) {
  return new Date(endDate) < new Date(new Date().toISOString().slice(0, 10)) ? 'expired' : 'active';
}

export async function plans() {
  return subscriptionRepository.listPlans();
}

export async function list(query, user) {
  await subscriptionRepository.expireOldSubscriptions();
  const filters = { ...getPagination(query), search: query.search, status: query.status, memberId: query.memberId };
  if (user.role === 'member') {
    const member = await memberRepository.findByUserId(user.id);
    filters.memberId = member?.id || -1;
  }
  const result = await subscriptionRepository.list(filters);
  return { data: result.rows, meta: getMeta(result.total, filters.page, filters.limit) };
}

export async function get(id) {
  const subscription = await subscriptionRepository.findById(id);
  if (!subscription) throw new ApiError(404, 'Subscription not found');
  return subscription;
}

export async function create(data, user) {
  const plan = (await plans()).find((item) => item.id === String(data.planId));
  if (!plan) throw new ApiError(422, 'Subscription plan not found');
  const endDate = data.endDate || addMonths(data.startDate, plan.duration_months);
  return subscriptionRepository.create({
    ...data,
    endDate,
    status: data.status || statusFor(endDate),
    createdBy: user.id
  });
}

export async function update(id, data) {
  await get(id);
  return subscriptionRepository.update(id, data);
}

export async function renew(id) {
  const subscription = await get(id);
  const plan = (await plans()).find((item) => item.id === String(subscription.plan_id));
  const today = new Date().toISOString().slice(0, 10);
  const start = new Date(subscription.end_date) > new Date(today) ? subscription.end_date : today;
  const endDate = addMonths(start, plan.duration_months);
  return subscriptionRepository.update(id, { startDate: start, endDate, status: 'active' });
}

export async function remove(id) {
  await get(id);
  await subscriptionRepository.remove(id);
}
