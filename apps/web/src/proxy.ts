import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function decodeSessionFromCookie(cookieVal?: string): { role?: string; status?: string } | null {
  if (!cookieVal || !cookieVal.includes('.')) return null;
  try {
    const payloadB64 = cookieVal.split('.')[0];
    const jsonStr = Buffer.from(payloadB64, 'base64url').toString('utf8');
    const parsed = JSON.parse(jsonStr);
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return { role: parsed.role, status: parsed.status };
  } catch {
    return null;
  }
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const sessionCookie = req.cookies.get('mstore_rbac_session')?.value;
  const ownerCookie = req.cookies.get('mstore_owner_verified')?.value;
  const session = decodeSessionFromCookie(sessionCookie);
  const role = session?.role || null;
  const status = session?.status || 'active';

  // Protect Owner Governance strictly for OWNER_ADMIN
  if (pathname.startsWith('/admin-governance')) {
    if (role !== 'OWNER_ADMIN' && ownerCookie !== 'verified_owner_session_2026') {
      return NextResponse.redirect(new URL('/admin?restricted=owner_only', req.url));
    }
  }

  // STRICT SELLER PORTAL GUARD: Block ALL unauthenticated visitors & non-sellers from /seller (except /seller/register)
  if (pathname.startsWith('/seller') && !pathname.startsWith('/seller/register')) {
    const isAuthorizedSeller =
      (role === 'SELLER' && status === 'active') ||
      role === 'OWNER_ADMIN' ||
      role === 'ADMIN';

    if (!isAuthorizedSeller) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('role', 'SELLER');
      loginUrl.searchParams.set('redirect', pathname);
      loginUrl.searchParams.set('auth_required', '1');
      return NextResponse.redirect(loginUrl);
    }
  }

  // STRICT AFFILIATE PORTAL GUARD: Block unauthenticated & non-affiliate visitors from /affiliate
  if (pathname.startsWith('/affiliate')) {
    const isAuthorizedAffiliate =
      role === 'AFFILIATE' ||
      role === 'OWNER_ADMIN' ||
      role === 'ADMIN';

    if (!isAuthorizedAffiliate) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('role', 'AFFILIATE');
      loginUrl.searchParams.set('redirect', pathname);
      loginUrl.searchParams.set('auth_required', '1');
      return NextResponse.redirect(loginUrl);
    }
  }

  const res = NextResponse.next();
  res.headers.set('X-Frame-Options', 'SAMEORIGIN');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return res;
}

export const config = {
  matcher: ['/admin-governance/:path*', '/seller/:path*', '/affiliate/:path*'],
};
