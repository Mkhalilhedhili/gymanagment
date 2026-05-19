import { Notification } from '../models/index.js';
import { byCreatedDesc, dateTime, id, isId, paginate } from './mongo.helpers.js';

function serialize(notification) {
  if (!notification) return null;
  const plain = notification.toObject ? notification.toObject() : notification;
  return {
    id: id(plain),
    user_id: id(plain.user_id),
    role: plain.role || null,
    title: plain.title,
    message: plain.message,
    type: plain.type,
    status: plain.status,
    created_at: dateTime(plain.created_at),
    updated_at: dateTime(plain.updated_at)
  };
}

export async function list(filters) {
  let rows = await Notification.find({
    $or: [{ user_id: filters.userId }, { role: filters.role }, { user_id: null, role: null }]
  }).lean();
  if (filters.status) rows = rows.filter((row) => row.status === filters.status);
  if (filters.type) rows = rows.filter((row) => row.type === filters.type);
  rows.sort(byCreatedDesc);
  const total = rows.length;
  return { rows: paginate(rows, filters).map(serialize), total };
}

export async function create(data) {
  const row = await Notification.create({
    user_id: data.userId || null,
    role: data.role || null,
    title: data.title,
    message: data.message,
    type: data.type || 'system',
    status: data.status || 'unread'
  });
  return serialize(row);
}

export async function markRead(notificationId) {
  if (!isId(notificationId)) return null;
  const row = await Notification.findByIdAndUpdate(notificationId, { status: 'read' }, { new: true }).lean();
  return serialize(row);
}

export async function remove(notificationId) {
  if (!isId(notificationId)) return;
  await Notification.findByIdAndDelete(notificationId);
}
