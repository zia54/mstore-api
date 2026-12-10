import crypto from 'crypto';

export type MarketplaceRole = 'customer' | 'seller' | 'affiliate' | 'admin';

const ROLE_HIERARCHY: Record<MarketplaceRole, number> = {
  customer: 1,
  affiliate: 2,
  seller: 2,
  admin: 10,
};

/**
 * Verifies whether a given role meets the required permission tier.
 */
export function hasRequiredRole(
  userRole: string | undefined | null,
  requiredRole: MarketplaceRole
): boolean {
  const normalized = String(userRole || '').toLowerCase() as MarketplaceRole;
  if (!(normalized in ROLE_HIERARCHY)) return false;
  if (normalized === 'admin') return true;
  return normalized === requiredRole;
}

/**
 * Prevents IDOR by verifying resource ownership or administrative privileges.
 */
export function canAccessOwnerResource(
  actorId: string | undefined | null,
  actorRole: string | undefined | null,
  resourceOwnerId: string | undefined | null
): boolean {
  if (String(actorRole || '').toLowerCase() === 'admin') return true;
  if (!actorId || !resourceOwnerId) return false;
  return String(actorId).trim() === String(resourceOwnerId).trim();
}

/**
 * Sanitizes string input against XSS vectors and path traversal sequences.
 */
export function sanitizeInput(value: unknown, maxLength = 500): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\0/g, '')
    .replace(/\.\.\//g, '')
    .replace(/\.\.\\/g, '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Sliding-window rate limiter to protect sensitive API and authentication routes.
 */
const rateBucket = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  identifier: string,
  limit = 60,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = rateBucket.get(identifier);

  if (!entry || entry.resetAt <= now) {
    const next = { count: 1, resetAt: now + windowMs };
    rateBucket.set(identifier, next);
    return { allowed: true, remaining: limit - 1, resetAt: next.resetAt };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count, resetAt: entry.resetAt };
}

/**
 * Verifies HMAC-SHA256 webhook signatures using timing-safe comparison.
 */
export function verifyWebhookSignature(
  rawPayload: string,
  providedSignature: string | null | undefined,
  secret: string | undefined
): boolean {
  if (!providedSignature || !secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawPayload, 'utf8')
    .digest('hex');

  const a = Buffer.from(providedSignature.replace(/^sha256=/, ''), 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Tracks idempotency keys to prevent duplicate payment or order submissions.
 */
const processedIdempotencyKeys = new Map<string, number>();

export function claimIdempotencyKey(key: string | null | undefined, ttlMs = 300_000): boolean {
  if (!key) return true;
  const now = Date.now();
  for (const [k, expiry] of processedIdempotencyKeys.entries()) {
    if (expiry <= now) processedIdempotencyKeys.delete(k);
  }
  if (processedIdempotencyKeys.has(key)) return false;
  processedIdempotencyKeys.set(key, now + ttlMs);
  return true;
}
