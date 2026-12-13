import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  getRoleDashboardPath,
  signSessionToken,
  verifySessionToken,
  MarketplaceRole,
  AccountStatus,
} from '@/lib/rbac-security';
import {
  checkRateLimit,
  recordFailedAttempt,
  clearFailedAttempts,
} from '@/lib/security-hardening';
import { readEnterpriseDB } from '@/lib/enterprise-erp-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('mstore_rbac_session')?.value;
  const user = verifySessionToken(token);
  if (!user) {
    return NextResponse.json({ ok: false, authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    authenticated: true,
    user,
    redirectTo: getRoleDashboardPath(user.role),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = String(body?.action || 'LOGIN');

    if (action === 'LOGOUT') {
      const res = NextResponse.json({ ok: true, redirectTo: '/login' });
      res.cookies.delete('mstore_rbac_session');
      res.cookies.delete('mstore_owner_verified');
      return res;
    }

    const email = String(body?.email || '').trim().toLowerCase();
    const rateKey = `login:${email || 'unknown'}`;
    const rateCheck = checkRateLimit(rateKey, 5, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { ok: false, error: `Too many login attempts. Please try again in ${rateCheck.retryAfterSec} seconds.` },
        { status: 429 }
      );
    }

    const requestedRole = String(body?.role || '').toUpperCase() as MarketplaceRole;
    const name = String(body?.name || email.split('@')[0] || 'M STORE Member').trim();

    if (!email || !email.includes('@')) {
      recordFailedAttempt(rateKey);
      return NextResponse.json({ ok: false, error: 'Valid email address is required.' }, { status: 400 });
    }

    const db: any = readEnterpriseDB();
    let resolvedRole: MarketplaceRole = 'CUSTOMER';
    let status: AccountStatus = 'active';
    let sellerId: string | undefined;
    let affiliateCode: string | undefined;

    const matchedSeller = (db.sellers || []).find((s: any) => String(s.email || '').toLowerCase() === email);
    const matchedAffiliate = (db.affiliates || []).find((a: any) => String(a.email || '').toLowerCase() === email);

    if (email === 'owner@mstore.pk' || requestedRole === 'OWNER_ADMIN') {
      resolvedRole = 'OWNER_ADMIN';
    } else if (email.endsWith('@mstore.pk') || requestedRole === 'ADMIN') {
      resolvedRole = 'ADMIN';
    } else if (matchedSeller || requestedRole === 'SELLER') {
      resolvedRole = 'SELLER';
      sellerId = matchedSeller?.id || `seller-${Buffer.from(email).toString('hex').slice(0, 8)}`;
      status = (matchedSeller?.status || body?.sellerStatus || 'active') as AccountStatus;
    } else if (matchedAffiliate || requestedRole === 'AFFILIATE') {
      resolvedRole = 'AFFILIATE';
      affiliateCode = matchedAffiliate?.code || `AFF-${Buffer.from(email).toString('hex').slice(0, 6).toUpperCase()}`;
      status = (matchedAffiliate?.status || 'active') as AccountStatus;
    } else {
      resolvedRole = 'CUSTOMER';
    }

    if (resolvedRole === 'SELLER' && status !== 'active') {
      recordFailedAttempt(rateKey);
      const msg =
        status === 'pending'
          ? 'Your Seller application is currently Pending Admin Approval. You will be redirected to the Seller Dashboard once approved.'
          : 'Your Seller account is currently Suspended or Blocked. Contact M STORE Compliance Support.';
      return NextResponse.json({ ok: false, error: msg, status, role: resolvedRole }, { status: 403 });
    }

    clearFailedAttempts(rateKey);

    const sessionUser = {
      id: `usr-${Buffer.from(email).toString('hex').slice(0, 10)}`,
      email,
      name,
      role: resolvedRole,
      status,
      sellerId,
      affiliateCode,
    };

    const token = signSessionToken(sessionUser);
    const redirectTo = getRoleDashboardPath(resolvedRole);

    const res = NextResponse.json({
      ok: true,
      user: sessionUser,
      redirectTo,
    });

    res.cookies.set('mstore_rbac_session', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return res;
  } catch {
    return NextResponse.json({ ok: false, error: 'Authentication verification failed.' }, { status: 500 });
  }
}
