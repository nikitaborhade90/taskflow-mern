import { Task } from '../models/task.js';

export const taskRepository = {
  list: () => Task.find().sort({ createdAt: -1 }).lean(),
  find: (id) => Task.findById(id).lean(),
  create: async (data) => (await Task.create(data)).toObject(),
  update: (id, data) => Task.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true }).lean(),
  remove: (id) => Task.findByIdAndDelete(id).lean(),
};
