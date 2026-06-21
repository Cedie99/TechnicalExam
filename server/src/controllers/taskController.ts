import type { Request, Response, NextFunction } from 'express';
import * as taskService from '../services/taskService';
import { createTaskSchema, updateTaskSchema, taskQuerySchema } from '../schemas/taskSchema';

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function getTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = taskQuerySchema.parse(req.query);
    const tasks = await taskService.getAllTasks(query);
    res.json({ success: true, data: tasks });
  } catch (err) {
    next(err);
  }
}

export async function getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const stats = await taskService.getTaskStats(search);
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
}

export async function createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = createTaskSchema.parse(req.body);
    const task = await taskService.createTask(input);
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseId(req.params.id);
    if (!id) { res.status(400).json({ success: false, error: 'Invalid task ID' }); return; }

    const input = updateTaskSchema.parse(req.body);
    const task = await taskService.updateTask(id, input);

    if (!task) { res.status(404).json({ success: false, error: 'Task not found' }); return; }
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}

export async function toggleTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseId(req.params.id);
    if (!id) { res.status(400).json({ success: false, error: 'Invalid task ID' }); return; }

    const task = await taskService.toggleTaskStatus(id);
    if (!task) { res.status(404).json({ success: false, error: 'Task not found' }); return; }
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseId(req.params.id);
    if (!id) { res.status(400).json({ success: false, error: 'Invalid task ID' }); return; }

    const deleted = await taskService.deleteTask(id);
    if (!deleted) { res.status(404).json({ success: false, error: 'Task not found' }); return; }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
