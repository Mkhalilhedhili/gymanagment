import { getMeta, getPagination } from '../utils/pagination.js';
import * as notificationRepository from '../repositories/notification.repository.js';

export async function list(query, user) {
  const filters = { ...getPagination(query), status: query.status, type: query.type, userId: user.id, role: user.role };
  const result = await notificationRepository.list(filters);
  return { data: result.rows, meta: getMeta(result.total, filters.page, filters.limit) };
}

export const create = notificationRepository.create;
export const markRead = notificationRepository.markRead;
export const remove = notificationRepository.remove;
