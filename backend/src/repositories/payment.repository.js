import { Payment, Subscription } from '../models/index.js';
import { dateOnly, dateTime, hasText, id, isId, paginate } from './mongo.helpers.js';

function serialize(payment) {
  if (!payment) return null;
  const plain = payment.toObject ? payment.toObject() : payment;
  const member = plain.member_id || {};
  const user = member.user_id || {};
  const subscription = plain.subscription_id || null;
  const plan = subscription?.plan_id || null;
  return {
    id: id(plain),
    member_id: id(member),
    subscription_id: id(subscription),
    amount: plain.amount,
    method: plain.method,
    status: plain.status,
    paid_at: dateTime(plain.paid_at),
    due_date: dateOnly(plain.due_date),
    invoice_number: plain.invoice_number,
    notes: plain.notes || null,
    member_name: user.name,
    member_email: user.email,
    plan_name: plan?.name || null,
    created_at: plain.created_at,
    updated_at: plain.updated_at
  };
}

function populated() {
  return Payment.find()
    .populate({ path: 'member_id', populate: { path: 'user_id' } })
    .populate({ path: 'subscription_id', populate: { path: 'plan_id' } })
    .lean();
}

export async function list(filters) {
  let rows = await populated();
  if (filters.status) rows = rows.filter((row) => row.status === filters.status);
  if (filters.memberId) rows = rows.filter((row) => id(row.member_id) === String(filters.memberId));
  if (filters.from) {
    const from = new Date(filters.from);
    rows = rows.filter((row) => new Date(row.paid_at || row.due_date) >= from);
  }
  if (filters.to) {
    const to = new Date(filters.to);
    to.setHours(23, 59, 59, 999);
    rows = rows.filter((row) => new Date(row.paid_at || row.due_date) <= to);
  }
  if (filters.search) {
    rows = rows.filter((row) => hasText(row.member_id?.user_id?.name, filters.search) || hasText(row.invoice_number, filters.search));
  }
  rows.sort((a, b) => new Date(b.paid_at || b.due_date || 0) - new Date(a.paid_at || a.due_date || 0));
  const total = rows.length;
  return { rows: paginate(rows, filters).map(serialize), total };
}

export async function findById(paymentId) {
  if (!isId(paymentId)) return null;
  const row = await Payment.findById(paymentId)
    .populate({ path: 'member_id', populate: { path: 'user_id' } })
    .populate({ path: 'subscription_id', populate: { path: 'plan_id' } })
    .lean();
  return serialize(row);
}

export async function create(data) {
  const row = await Payment.create({
    member_id: data.memberId,
    subscription_id: data.subscriptionId || null,
    amount: data.amount,
    method: data.method,
    status: data.status,
    paid_at: data.paidAt || null,
    due_date: data.dueDate || null,
    invoice_number: data.invoiceNumber,
    notes: data.notes || null
  });
  return findById(row._id);
}

export async function update(paymentId, data) {
  if (!isId(paymentId)) return null;
  await Payment.findByIdAndUpdate(paymentId, {
    ...(data.amount !== undefined ? { amount: data.amount } : {}),
    ...(data.method !== undefined ? { method: data.method } : {}),
    ...(data.status !== undefined ? { status: data.status } : {}),
    ...(data.paidAt !== undefined ? { paid_at: data.paidAt || null } : {}),
    ...(data.dueDate !== undefined ? { due_date: data.dueDate || null } : {}),
    ...(data.notes !== undefined ? { notes: data.notes || null } : {})
  });
  return findById(paymentId);
}

export async function remove(paymentId) {
  if (!isId(paymentId)) return;
  await Payment.findByIdAndDelete(paymentId);
}

export async function stats() {
  const payments = await Payment.find().lean();
  const subscriptions = await Subscription.find().lean();
  const summary = payments.reduce(
    (acc, payment) => {
      if (payment.status === 'paid') {
        acc.revenue += payment.amount;
        acc.paid_count += 1;
      }
      if (payment.status === 'unpaid') {
        acc.outstanding += payment.amount;
        acc.unpaid_count += 1;
      }
      return acc;
    },
    { revenue: 0, outstanding: 0, paid_count: 0, unpaid_count: 0 }
  );

  const monthlyMap = new Map();
  for (const payment of payments) {
    if (payment.status !== 'paid' || !payment.paid_at) continue;
    const month = new Date(payment.paid_at).toISOString().slice(0, 7);
    monthlyMap.set(month, (monthlyMap.get(month) || 0) + payment.amount);
  }

  const membershipMap = new Map();
  for (const subscription of subscriptions) {
    membershipMap.set(subscription.status, (membershipMap.get(subscription.status) || 0) + 1);
  }

  return {
    summary,
    monthlyRevenue: [...monthlyMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, revenue]) => ({ month, revenue })),
    memberships: [...membershipMap.entries()].map(([status, count]) => ({ status, count }))
  };
}
