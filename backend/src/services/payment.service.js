import { ApiError } from '../utils/ApiError.js';
import { getMeta, getPagination } from '../utils/pagination.js';
import * as paymentRepository from '../repositories/payment.repository.js';
import * as memberRepository from '../repositories/member.repository.js';

export async function list(query, user) {
  const filters = { ...getPagination(query), search: query.search, status: query.status, from: query.from, to: query.to, memberId: query.memberId };
  if (user.role === 'member') {
    const member = await memberRepository.findByUserId(user.id);
    filters.memberId = member?.id || -1;
  }
  const result = await paymentRepository.list(filters);
  return { data: result.rows, meta: getMeta(result.total, filters.page, filters.limit) };
}

export async function get(id) {
  const payment = await paymentRepository.findById(id);
  if (!payment) throw new ApiError(404, 'Payment not found');
  return payment;
}

export async function create(data) {
  return paymentRepository.create({
    ...data,
    invoiceNumber: `INV-${Date.now().toString().slice(-8)}`
  });
}

export async function update(id, data) {
  await get(id);
  return paymentRepository.update(id, data);
}

export async function remove(id) {
  await get(id);
  await paymentRepository.remove(id);
}

export async function stats() {
  return paymentRepository.stats();
}
