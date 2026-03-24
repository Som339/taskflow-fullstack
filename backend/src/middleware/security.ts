import { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 300;
const hits = new Map<string, { count: number; resetAt: number }>();

function cleanupExpiredEntries(now: number) {
  for (const [key, entry] of hits.entries()) {
    if (entry.resetAt <= now) hits.delete(key);
  }
}

export function requestId(req: Request, res: Response, next: NextFunction) {
  const id = req.headers['x-request-id']?.toString() || crypto.randomUUID();
  req.headers['x-request-id'] = id;
  res.setHeader('X-Request-Id', id);
  next();
}

export function secureHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  next();
}

export function rateLimit(req: Request, res: Response, next: NextFunction) {
  const now = Date.now();
  if (hits.size > 5000) cleanupExpiredEntries(now);

  const key = `${req.ip}:${req.path}`;
  const current = hits.get(key);

  if (!current || current.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    res.setHeader('X-RateLimit-Limit', MAX_REQUESTS.toString());
    res.setHeader('X-RateLimit-Remaining', String(MAX_REQUESTS - 1));
    return next();
  }

  current.count += 1;
  hits.set(key, current);

  const remaining = Math.max(MAX_REQUESTS - current.count, 0);
  res.setHeader('X-RateLimit-Limit', MAX_REQUESTS.toString());
  res.setHeader('X-RateLimit-Remaining', remaining.toString());
  res.setHeader('X-RateLimit-Reset', String(Math.ceil(current.resetAt / 1000)));

  if (current.count > MAX_REQUESTS) {
    return res.status(429).json({ message: 'Too many requests. Please try again shortly.' });
  }

  next();
}
