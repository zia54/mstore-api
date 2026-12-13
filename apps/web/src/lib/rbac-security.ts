import crypto from 'crypto';

export type MarketplaceRole = 'CUSTOMER' | 'SELLER' | 'AFFILIATE' | 'ADMIN' | 'OWNER_ADMIN';
export type AccountStatus = 'active' | 'pending' | 'suspended' | 'blocked';

export interface VerifiedSessionUser {
  id: string;
  email: string;
  name: string;
  role: MarketplaceRole;
  status: AccountStatus;
  sellerId?: string;
  affiliateCode?: string;
}

const SESSION_SECRET = process.env.AUTH_SESSION_SECRET || 'mstore-rbac-server-signing-key-2026';

export function getRoleDashboardPath(role: MarketplaceRole): string {
  switch (role) {
    case 'OWNER_ADMIN':
    case 'ADMIN':
      return '/admin';
    case 'SELLER':
      return '/seller';
    case 'AFFILIATE':
      return '/affiliate';
    case 'CUSTOMER':
    default:
      return '/account';
  }
}

export function signSessionToken(user: VerifiedSessionUser): string {
  const payload = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token?: string | null): VerifiedSessionUser | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return {
      id: String(parsed.id),
      email: String(parsed.email),
      name: String(parsed.name),
      role: parsed.role as MarketplaceRole,
      status: (parsed.status || 'active') as AccountStatus,
      sellerId: parsed.sellerId,
      affiliateCode: parsed.affiliateCode,
    };
  } catch {
    return null;
  }
}

export function canAccessRoute(role: MarketplaceRole, pathname: string): boolean {
  if (pathname.startsWith('/admin-governance')) {
    return role === 'OWNER_ADMIN';
  }
  if (pathname.startsWith('/admin')) {
    return role === 'ADMIN' || role === 'OWNER_ADMIN';
  }
  if (pathname.startsWith('/seller')) {
    return role === 'SELLER' || role === 'OWNER_ADMIN';
  }
  if (pathname.startsWith('/affiliate')) {
    return role === 'AFFILIATE' || role === 'OWNER_ADMIN';
  }
  if (pathname.startsWith('/account')) {
    return ['CUSTOMER', 'SELLER', 'AFFILIATE', 'ADMIN', 'OWNER_ADMIN'].includes(role);
  }
  return true;
}

export function assertSellerOwnership(user: VerifiedSessionUser, targetSellerId: string): boolean {
  if (user.role === 'OWNER_ADMIN' || user.role === 'ADMIN') return true;
  if (user.role !== 'SELLER') return false;
  return Boolean(user.sellerId && user.sellerId === targetSellerId);
}

export function validateAffiliateConversion(params: {
  affiliateUserId: string;
  buyerUserId: string;
  orderId: string;
  existingOrderIds: string[];
}): { valid: boolean; reason?: string } {
  if (params.affiliateUserId && params.buyerUserId && params.affiliateUserId === params.buyerUserId) {
    return { valid: false, reason: 'Self-referrals are strictly prohibited.' };
  }
  if (params.existingOrderIds.includes(params.orderId)) {
    return { valid: false, reason: 'Duplicate conversion rejected (idempotency protection).' };
  }
  return { valid: true };
}
