import { PRIORITIES, STATUSES } from '../models/task.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateTask(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Request body must be an object.');
  }
  const allowed = ['title', 'description', 'status', 'priority', 'dueDate'];
  const keys = Object.keys(body);
  if (keys.some((key) => !allowed.includes(key))) throw new HttpError(400, 'Unknown task field.');
  if (partial && keys.length === 0) throw new HttpError(400, 'Provide at least one field.');
  const result = {};
  if (!partial || 'title' in body) {
    if (typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 120) {
      throw new HttpError(400, 'Title must contain 1–120 characters.');
    }
    result.title = body.title.trim();
  }
  if ('description' in body) {
    if (typeof body.description !== 'string' || body.description.trim().length > 1000) {
      throw new HttpError(400, 'Description must be at most 1000 characters.');
    }
    result.description = body.description.trim();
  }
  if ('status' in body) {
    if (!STATUSES.includes(body.status)) throw new HttpError(400, 'Invalid status.');
    result.status = body.status;
  }
  if ('priority' in body) {
    if (!PRIORITIES.includes(body.priority)) throw new HttpError(400, 'Invalid priority.');
    result.priority = body.priority;
  }
  if ('dueDate' in body) {
    if (body.dueDate !== null && !validDate(body.dueDate)) throw new HttpError(400, 'Due date must be a valid YYYY-MM-DD date or null.');
    result.dueDate = body.dueDate;
  }
  return result;
}

export function validateId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new HttpError(400, 'Invalid task ID.');
}
