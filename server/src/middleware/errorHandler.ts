import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    const details = err.errors.map((e) =>
      e.path.length ? `${e.path.join('.')}: ${e.message}` : e.message
    );
    res.status(400).json({ success: false, error: 'Validation failed', details });
    return;
  }

  console.error('[Unhandled Error]', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
}
