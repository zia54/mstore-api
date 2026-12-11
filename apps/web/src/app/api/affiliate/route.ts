import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { checkRateLimit, sanitizeInput } from '@/lib/security-guard';

interface AffiliateRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  referralCode: string;
  status: 'approved' | 'pending';
  clicks: number;
  uniqueVisitors: number;
  conversions: number;
  pendingCommission: number;
  approvedCommission: number;
  paidCommission: number;
  payoutMethod: string;
  createdAt: string;
}

const affiliateStore = new Map<string, AffiliateRecord>();

function hashSecret(password: string): string {
  const salt = 'mstore-2027-affiliate-salt';
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

function seedDemoAffiliate() {
  const email = 'partner@mstore.global';
  if (!affiliateStore.has(email)) {
    affiliateStore.set(email, {
      id: 'AFF-2027-001',
      name: 'M STORE Partner',
      email,
      passwordHash: hashSecret('Partner@2027'),
      referralCode: 'MSTORE-VIP27',
      status: 'approved',
      clicks: 1480,
      uniqueVisitors: 1120,
      conversions: 94,
      pendingCommission: 18500,
      approvedCommission: 64200,
      paidCommission: 42000,
      payoutMethod: 'Raast / IBAN Bank Transfer',
      createdAt: new Date().toISOString(),
    });
  }
}

export async function GET(req: NextRequest) {
  seedDemoAffiliate();
  const { searchParams } = new URL(req.url);
  const email = sanitizeInput(searchParams.get('email') || '', 120).toLowerCase();

  if (email && affiliateStore.has(email)) {
    const rec = affiliateStore.get(email)!;
    const { passwordHash: _ignored, ...safeProfile } = rec;
    return NextResponse.json({ ok: true, affiliate: safeProfile });
  }

  return NextResponse.json({
    ok: true,
    programTerms: {
      commissionRatePercent: 10,
      cookieAttributionDays: 30,
      minimumPayoutPKR: 5000,
      fraudProtection: 'Verified delivered & escrow-settled orders only',
    },
  });
}

export async function POST(req: NextRequest) {
  seedDemoAffiliate();
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`aff:${ip}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many attempts. Please wait 60 seconds.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const action = sanitizeInput(body?.action || 'login', 32);
    const email = sanitizeInput(body?.email || '', 120).toLowerCase();
    const password = String(body?.password || '');

    if (action === 'register') {
      const name = sanitizeInput(body?.name || '', 80);
      const payoutMethod = sanitizeInput(body?.payoutMethod || 'Raast / Bank Transfer', 80);
      if (!name || !email || password.length < 6) {
        return NextResponse.json(
          { ok: false, error: 'Full name, valid email, and password (min 6 chars) are required.' },
          { status: 400 }
        );
      }
      if (affiliateStore.has(email)) {
        return NextResponse.json({ ok: false, error: 'An affiliate account with this email already exists.' }, { status: 409 });
      }

      const code = `MSTORE-${name.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 5)}${Math.floor(100 + Math.random() * 900)}`;
      const record: AffiliateRecord = {
        id: `AFF-${Date.now()}`,
        name,
        email,
        passwordHash: hashSecret(password),
        referralCode: code,
        status: 'approved',
        clicks: 0,
        uniqueVisitors: 0,
        conversions: 0,
        pendingCommission: 0,
        approvedCommission: 0,
        paidCommission: 0,
        payoutMethod,
        createdAt: new Date().toISOString(),
      };
      affiliateStore.set(email, record);
      const { passwordHash: _ignored, ...safeProfile } = record;
      return NextResponse.json({ ok: true, affiliate: safeProfile }, { status: 201 });
    }

    if (action === 'login') {
      const existing = affiliateStore.get(email);
      if (!existing || existing.passwordHash !== hashSecret(password)) {
        return NextResponse.json({ ok: false, error: 'Invalid affiliate email or password.' }, { status: 401 });
      }
      const { passwordHash: _ignored, ...safeProfile } = existing;
      return NextResponse.json({ ok: true, affiliate: safeProfile });
    }

    if (action === 'track-click') {
      const target = affiliateStore.get(email);
      if (target) {
        target.clicks += 1;
        target.uniqueVisitors += 1;
      }
      return NextResponse.json({ ok: true });
    }

    if (action === 'request-payout') {
      const target = affiliateStore.get(email);
      if (!target) return NextResponse.json({ ok: false, error: 'Affiliate session not found.' }, { status: 404 });
      if (target.approvedCommission < 5000) {
        return NextResponse.json(
          { ok: false, error: 'Minimum approved balance of PKR 5,000 is required for payout.' },
          { status: 400 }
        );
      }
      const amount = target.approvedCommission;
      target.paidCommission += amount;
      target.approvedCommission = 0;
      const { passwordHash: _ignored, ...safeProfile } = target;
      return NextResponse.json({ ok: true, payoutAmount: amount, affiliate: safeProfile });
    }

    return NextResponse.json({ ok: false, error: 'Unsupported action.' }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
  }
}
