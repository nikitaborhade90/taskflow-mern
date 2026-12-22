import { describe, expect, it } from 'vitest';
import { filterTasks, formatDate, taskPayload, emptyTask } from './taskUtils.js';

describe('task utilities', () => {
  const tasks = [
    { title: 'Review PR', description: 'Backend changes', priority: 'high' },
    { title: 'Plan sprint', description: '', priority: 'low' },
  ];
  it('searches title and description without case sensitivity', () => {
    expect(filterTasks(tasks, ' BACKEND ', 'all')).toEqual([tasks[0]]);
    expect(filterTasks(tasks, 'SPRINT', 'all')).toEqual([tasks[1]]);
  });
  it('combines search and priority filters', () => {
    expect(filterTasks(tasks, 'review', 'low')).toEqual([]);
    expect(filterTasks(tasks, '', 'high')).toEqual([tasks[0]]);
  });
  it('normalizes form values for the API', () => {
    expect(taskPayload({ ...emptyTask, title: '  Test  ', description: '  detail ' })).toEqual({
      title: 'Test', description: 'detail', status: 'todo', priority: 'medium', dueDate: null,
    });
  });
  it('handles missing and valid due dates', () => {
    expect(formatDate(null)).toBe('No due date');
    expect(formatDate('2026-12-25')).toContain('2026');
  });
});
