import { z } from 'zod';

const dueDateField = z.preprocess(
  (val) => (val === '' ? null : val),
  z.coerce.date().nullable().optional()
);

export const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(255, 'Title must not exceed 255 characters'),
  description: z.string().trim().max(1000).optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  dueDate: dueDateField,
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1, 'Title cannot be empty').max(255).optional(),
    description: z.string().trim().max(1000).optional(),
    status: z.enum(['active', 'inactive']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    dueDate: dueDateField,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export const taskQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z.enum(['all', 'active', 'inactive']).optional().default('all'),
  priority: z.enum(['all', 'high', 'medium', 'low']).optional().default('all'),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQueryInput = z.infer<typeof taskQuerySchema>;
