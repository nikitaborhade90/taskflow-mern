import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';

const uri = process.env.MONGODB_TEST_URI;

test('MongoDB persists task changes', { skip: !uri && 'Set MONGODB_TEST_URI to run the MongoDB integration test.' }, async () => {
  // A unique database prevents tests from touching application data.
  const dbName = 'taskflow_test_' + randomBytes(8).toString('hex');
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10000 });
  try {
    const api = request(createApp());
    const { body: task } = await api.post('/api/tasks').send({ title: 'Persist me' }).expect(201);
    assert.equal((await api.get('/api/tasks/' + task._id).expect(200)).body.title, 'Persist me');
    await api.patch('/api/tasks/' + task._id).send({ status: 'done' }).expect(200);
    assert.equal((await api.get('/api/tasks/' + task._id).expect(200)).body.status, 'done');
    await api.delete('/api/tasks/' + task._id).expect(204);
    await api.get('/api/tasks/' + task._id).expect(404);
  } finally {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
