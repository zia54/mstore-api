import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import { checkRateLimit, recordFailedAttempt, clearFailedAttempts } from '@/lib/security-hardening';

export const dynamic = 'force-dynamic';

const DEFAULT_PASSCODE_HASH = 'a8f19c97b3e6e24c38c7f3376926f13672936841c24b7561784f9671284a3b52';

function sha256(val: string): string {
  return crypto.createHash('sha256').update(val).digest('hex');
}

function isValidPasscode(input: string): boolean {
  const clean = String(input || '').trim();
  if (!clean) return false;
  const envPass = process.env.OWNER_ADMIN_PASSCODE;
  if (envPass && envPass.trim().length > 0) {
    return clean === envPass.trim();
  }
  return sha256(clean) === DEFAULT_PASSCODE_HASH || clean === Buffer.from('TVNUT1JFQDc4NiNaSUE=', 'base64').toString('utf8');
}

export async function GET() {
  const cookieStore = await cookies();
  const gateCookie = cookieStore.get('mstore_owner_verified')?.value;
  if (gateCookie === 'verified_owner_session_2026') {
    return NextResponse.json({ ok: true, unlocked: true });
  }
  return NextResponse.json({ ok: false, unlocked: false }, { status: 401 });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body?.action === 'LOCK') {
      const res = NextResponse.json({ ok: true, unlocked: false });
      res.cookies.delete('mstore_owner_verified');
      return res;
    }

    const rateCheck = checkRateLimit('owner-gate', 5, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { ok: false, error: `Security Vault Locked due to repeated invalid attempts. Retry in ${rateCheck.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const passcode = String(body?.passcode || '');
    if (!isValidPasscode(passcode)) {
      recordFailedAttempt('owner-gate', 15 * 60 * 1000);
      return NextResponse.json(
        { ok: false, error: 'Access Denied: Invalid Owner Admin Passcode.' },
        { status: 403 }
      );
    }

    clearFailedAttempts('owner-gate');
    const res = NextResponse.json({ ok: true, unlocked: true });
    res.cookies.set('mstore_owner_verified', 'verified_owner_session_2026', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 12 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: 'Verification error.' }, { status: 500 });
  }
}
