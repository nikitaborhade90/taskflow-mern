import { Router } from 'express';
import { HttpError, validateId, validateTask } from '../validation/task.js';

export function taskRoutes(repository) {
  const router = Router();
  router.get('/', async (_req, res) => res.json(await repository.list()));
  router.post('/', async (req, res) => {
    const task = await repository.create(validateTask(req.body));
    res.status(201).json(task);
  });
  router.param('id', (req, _res, next, id) => {
    try { validateId(id); next(); } catch (error) { next(error); }
  });
  const found = (task) => {
    if (!task) throw new HttpError(404, 'Task not found.');
    return task;
  };
  router.get('/:id', async (req, res) => res.json(found(await repository.find(req.params.id))));
  router.patch('/:id', async (req, res) => {
    const data = validateTask(req.body, true);
    res.json(found(await repository.update(req.params.id, data)));
  });
  router.delete('/:id', async (req, res) => {
    found(await repository.remove(req.params.id));
    res.status(204).end();
  });
  return router;
}
