import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';

function memoryRepository() {
  const tasks = new Map();
  return {
    list: async () => [...tasks.values()],
    find: async (id) => tasks.get(id) || null,
    create: async (data) => {
      const task = { _id: randomBytes(12).toString('hex'), description: '', status: 'todo', priority: 'medium', dueDate: null, ...data };
      tasks.set(task._id, task);
      return task;
    },
    update: async (id, data) => {
      if (!tasks.has(id)) return null;
      const task = { ...tasks.get(id), ...data };
      tasks.set(id, task);
      return task;
    },
    remove: async (id) => {
      const task = tasks.get(id) || null;
      tasks.delete(id);
      return task;
    },
  };
}

test('task lifecycle through the HTTP API', async () => {
  const api = request(createApp({ repository: memoryRepository() }));
  assert.equal((await api.get('/api/health').expect(200)).body.status, 'ok');
  assert.deepEqual((await api.get('/api/tasks').expect(200)).body, []);
  const { body: created } = await api.post('/api/tasks').send({ title: '  Review PR  ', priority: 'high', dueDate: '2026-12-25' }).expect(201);
  assert.equal(created.title, 'Review PR');
  assert.equal(created.status, 'todo');
  assert.equal((await api.get('/api/tasks/' + created._id).expect(200)).body.title, 'Review PR');
  const { body: updated } = await api.patch('/api/tasks/' + created._id).send({ status: 'done', dueDate: null }).expect(200);
  assert.equal(updated.status, 'done');
  assert.equal(updated.dueDate, null);
  assert.equal((await api.get('/api/tasks').expect(200)).body.length, 1);
  await api.delete('/api/tasks/' + created._id).expect(204);
  await api.get('/api/tasks/' + created._id).expect(404);
  await api.delete('/api/tasks/' + created._id).expect(404);
});

test('rejects invalid task input and IDs', async () => {
  const api = request(createApp({ repository: memoryRepository() }));
  for (const body of [
    {}, { title: '   ' }, { title: 'x'.repeat(121) },
    { title: 'Task', status: 'unknown' }, { title: 'Task', priority: 2 },
    { title: 'Task', dueDate: '2026-02-30' }, { title: 'Task', description: 'x'.repeat(1001) },
    { title: 'Task', unexpected: true },
  ]) {
    const response = await api.post('/api/tasks').send(body).expect(400);
    assert.equal(typeof response.body.message, 'string');
  }
  await api.get('/api/tasks/not-an-id').expect(400);
  await api.patch('/api/tasks/' + 'a'.repeat(24)).send({}).expect(400);
  await api.patch('/api/tasks/' + 'a'.repeat(24)).send({ title: 'Missing' }).expect(404);
  await api.post('/api/tasks').set('Content-Type', 'application/json').send('{').expect(400);
  await api.get('/api/unknown').expect(404);
});

test('unexpected repository errors return a generic response', async () => {
  const api = request(createApp({ repository: { list: async () => { throw new Error('database unavailable'); } } }));
  const { body } = await api.get('/api/tasks').expect(500);
  assert.equal(body.message, 'An unexpected server error occurred.');
});
