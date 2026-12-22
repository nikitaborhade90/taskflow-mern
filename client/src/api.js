async function request(path, options = {}) {
  let response;
  try {
    response = await fetch('/api/tasks' + path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new Error('Cannot reach the API. Check that the server is running.');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || 'The request could not be completed.');
  return data;
}

export const taskApi = {
  list: () => request(''),
  create: (task) => request('', { method: 'POST', body: JSON.stringify(task) }),
  update: (id, task) => request('/' + id, { method: 'PATCH', body: JSON.stringify(task) }),
  remove: (id) => request('/' + id, { method: 'DELETE' }),
};
