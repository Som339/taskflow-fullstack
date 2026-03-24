import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export function notFound(req: Request, res: Response) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    requestId: res.getHeader('X-Request-Id') ?? null,
  });
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: 'Validation failed',
      issues: error.flatten(),
      requestId: res.getHeader('X-Request-Id') ?? null,
    });
  }

  if (error instanceof Error) {
    const message = error.message || 'Internal server error';
    const lower = message.toLowerCase();

    if (lower.includes('record to update not found') || lower.includes('no record was found')) {
      return res.status(404).json({ message: 'Requested resource was not found', requestId: res.getHeader('X-Request-Id') ?? null });
    }

    return res.status(500).json({
      message,
      requestId: res.getHeader('X-Request-Id') ?? null,
    });
  }

  return res.status(500).json({ message: 'Internal server error', requestId: res.getHeader('X-Request-Id') ?? null });
}
