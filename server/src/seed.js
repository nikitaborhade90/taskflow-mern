import 'dotenv/config';
import mongoose from 'mongoose';
import { Task } from './models/task.js';

if (!process.env.MONGODB_URI) {
  console.error('Set MONGODB_URI in server/.env first.');
  process.exit(1);
}
try {
  await mongoose.connect(process.env.MONGODB_URI);
  if (await Task.countDocuments()) {
    console.log('Database already has tasks. No sample data inserted.');
  } else {
    const offset = (days) => {
      const date = new Date();
      date.setDate(date.getDate() + days);
      return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
    };
    await Task.insertMany([
      { title: 'Review onboarding notes', description: 'Collect feedback from the team.', priority: 'high', status: 'todo', dueDate: offset(2) },
      { title: 'Plan sprint priorities', description: 'Prepare the next sprint backlog.', priority: 'medium', status: 'todo', dueDate: offset(4) },
      { title: 'Design dashboard layout', description: 'Refine the workspace navigation.', priority: 'high', status: 'in-progress', dueDate: offset(1) },
      { title: 'Write API tests', description: 'Cover validation and task updates.', priority: 'medium', status: 'in-progress', dueDate: offset(3) },
      { title: 'Set up project repository', priority: 'low', status: 'done', dueDate: offset(-1) },
      { title: 'Define task fields', priority: 'low', status: 'done', dueDate: offset(-2) },
    ]);
    console.log('Inserted six sample tasks.');
  }
} catch (error) {
  console.error('Seeding failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
