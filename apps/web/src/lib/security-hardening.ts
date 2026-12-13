import crypto from 'crypto';

// Secure scrypt password hashing with random salt (Section 8 Security Audit)
export function hashPasswordSecure(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordSecure(plainPassword: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

// In-memory sliding-window Brute-Force Rate Limiter (5 failed attempts -> 15 min block)
const attemptTracker = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(identifier: string, maxAttempts = 5, windowMs = 15 * 60 * 1000): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = attemptTracker.get(identifier);
  if (!entry || now > entry.resetAt) {
    return { allowed: true };
  }
  if (entry.count >= maxAttempts) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

export function recordFailedAttempt(identifier: string, windowMs = 15 * 60 * 1000): void {
  const now = Date.now();
  const entry = attemptTracker.get(identifier);
  if (!entry || now > entry.resetAt) {
    attemptTracker.set(identifier, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
    attemptTracker.set(identifier, entry);
  }
}

export function clearFailedAttempts(identifier: string): void {
  attemptTracker.delete(identifier);
}

// Payment & Order Idempotency Registry (prevents duplicate payments/orders - Sections 7 & 9)
const processedIdempotencyKeys = new Set<string>();

export function claimIdempotencyKey(key: string): boolean {
  const clean = String(key || '').trim();
  if (!clean) return false;
  if (processedIdempotencyKeys.has(clean)) return false;
  processedIdempotencyKeys.add(clean);
  return true;
}
