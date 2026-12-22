import express from 'express';
import cors from 'cors';
import { taskRoutes } from './routes/taskRoutes.js';
import { taskRepository } from './repositories/taskRepository.js';

export function createApp({ repository = taskRepository, origin = 'http://127.0.0.1:5173' } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin }));
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/tasks', taskRoutes(repository));
  app.use('/api', (_req, res) => res.status(404).json({ message: 'Endpoint not found.' }));
  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' });
    if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request too large.' });
    if (error.status && error.status < 500) return res.status(error.status).json({ message: error.message });
    if (error.name === 'ValidationError') return res.status(400).json({ message: 'Invalid task data.' });
    console.error('API error:', error.message);
    return res.status(500).json({ message: 'An unexpected server error occurred.' });
  });
  return app;
}
