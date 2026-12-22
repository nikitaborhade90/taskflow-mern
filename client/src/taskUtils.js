export const statuses = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Completed' },
];
export const priorities = ['low', 'medium', 'high'];
export const emptyTask = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' };

export function filterTasks(tasks, query, priority) {
  const search = query.trim().toLowerCase();
  return tasks.filter((task) =>
    (!search || (task.title + ' ' + (task.description || '')).toLowerCase().includes(search)) &&
    (priority === 'all' || task.priority === priority));
}

export function formatDate(value) {
  if (!value) return 'No due date';
  const date = new Date(value + 'T12:00:00');
  return Number.isNaN(date.getTime()) ? 'Invalid date' : date.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function taskPayload(form) {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    status: form.status,
    priority: form.priority,
    dueDate: form.dueDate || null,
  };
}
