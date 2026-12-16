import type { Request, Response, NextFunction } from 'express';

interface BucketEntry {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 10000;
const buckets = new Map<string, BucketEntry>();
let lastPruneAt = Date.now();

function pruneExpired(now: number): void {
  if (now - lastPruneAt < 60000 && buckets.size < MAX_BUCKETS) return;
  lastPruneAt = now;
  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
  if (buckets.size >= MAX_BUCKETS) {
    const excess = buckets.size - Math.floor(MAX_BUCKETS * 0.8);
    let removed = 0;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

export function getClientIp(req: Request): string {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  return String(ip).slice(0, 64);
}

export function createRateLimiter(options: {
  name: string;
  windowMs: number;
  max: number;
  message?: string;
}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    pruneExpired(now);

    const key = `${options.name}:${getClientIp(req)}`;
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    existing.count += 1;
    if (existing.count > options.max) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error:
          options.message ??
          'Too many requests. Please wait a few minutes and try again.',
      });
      return;
    }

    next();
  };
}

/**
 * Checks hidden honeypot fields that real visitors leave empty.
 */
export function isHoneypotTriggered(body: unknown): boolean {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
  const record = body as Record<string, unknown>;
  const trapFields = ['website', 'companyUrl', 'hp_field'];
  return trapFields.some((field) => {
    const val = record[field];
    return typeof val === 'string' && val.trim().length > 0;
  });
}

export function resetRateLimitsForTest(): void {
  buckets.clear();
}
