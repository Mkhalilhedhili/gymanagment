import mongoose from 'mongoose';

export function id(value) {
  if (!value) return null;
  return value._id ? value._id.toString() : value.toString();
}

export function isId(value) {
  return mongoose.isValidObjectId(value);
}

export function dateOnly(value) {
  if (!value) return null;
  return new Date(value).toISOString().slice(0, 10);
}

export function dateTime(value) {
  if (!value) return null;
  return new Date(value).toISOString();
}

export function paginate(rows, { offset = 0, limit = 10 }) {
  return rows.slice(offset, offset + limit);
}

export function byCreatedDesc(a, b) {
  return new Date(b.created_at || 0) - new Date(a.created_at || 0);
}

export function byEndDateDesc(a, b) {
  return new Date(b.end_date || 0) - new Date(a.end_date || 0);
}

export function hasText(value, term) {
  return String(value || '').toLowerCase().includes(String(term || '').toLowerCase());
}
