import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { prisma } from '../db/database';
import type { CreateTaskInput, UpdateTaskInput, TaskQueryInput } from '../schemas/taskSchema';

export async function getAllTasks(query: TaskQueryInput) {
  const { search, status, priority } = query;

  return prisma.task.findMany({
    where: {
      ...(search ? { title: { contains: search, mode: 'insensitive' as const } } : {}),
      ...(status && status !== 'all' ? { status } : {}),
      ...(priority && priority !== 'all' ? { priority } : {}),
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getTaskStats(search?: string) {
  const where = search ? { title: { contains: search, mode: 'insensitive' as const } } : {};

  const [total, active, inactive, high, medium, low] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.count({ where: { ...where, status: 'active' } }),
    prisma.task.count({ where: { ...where, status: 'inactive' } }),
    prisma.task.count({ where: { ...where, priority: 'high' } }),
    prisma.task.count({ where: { ...where, priority: 'medium' } }),
    prisma.task.count({ where: { ...where, priority: 'low' } }),
  ]);

  return { total, active, inactive, high, medium, low };
}

export async function getTaskById(id: number) {
  return prisma.task.findUnique({ where: { id } });
}

export async function createTask(input: CreateTaskInput) {
  return prisma.task.create({
    data: {
      title: input.title,
      description: input.description ?? null,
      priority: input.priority,
      dueDate: input.dueDate ?? null,
    },
  });
}

export async function updateTask(id: number, input: UpdateTaskInput) {
  try {
    return await prisma.task.update({
      where: { id },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.description !== undefined && { description: input.description || null }),
        ...(input.status !== undefined && { status: input.status }),
        ...(input.priority !== undefined && { priority: input.priority }),
        ...(input.dueDate !== undefined && { dueDate: input.dueDate }),
      },
    });
  } catch (err) {
    if (err instanceof PrismaClientKnownRequestError && err.code === 'P2025') return null;
    throw err;
  }
}

export async function toggleTaskStatus(id: number) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) return null;
  return prisma.task.update({
    where: { id },
    data: { status: task.status === 'active' ? 'inactive' : 'active' },
  });
}

export async function deleteTask(id: number): Promise<boolean> {
  try {
    await prisma.task.delete({ where: { id } });
    return true;
  } catch (err) {
    if (err instanceof PrismaClientKnownRequestError && err.code === 'P2025') return false;
    throw err;
  }
}
