import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, hasRequiredRole, sanitizeInput } from '@/lib/security-guard';

let platformConfig = {
  sellerCommissionPercent: 5,
  affiliateCommissionPercent: 10,
  minPayoutPKR: 5000,
  freeShippingThresholdPKR: 5000,
  escrowAutoReleaseHours: 48,
  announcementBar: 'Global Escrow Protected Marketplace • Free Insured Shipping Above PKR 5,000',
};

const auditLogs: Array<{ id: string; actor: string; action: string; timestamp: string }> = [
  {
    id: 'AUD-2027-01',
    actor: 'Zia Shahid (Executive Admin)',
    action: 'Initialized 2027 Global Marketplace Security & Escrow Governance',
    timestamp: new Date().toISOString(),
  },
];

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`admin-cfg-get:${ip}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: 'Rate limit exceeded.' }, { status: 429 });
  }

  return NextResponse.json({
    ok: true,
    config: platformConfig,
    auditLogs: auditLogs.slice(0, 20),
  });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`admin-cfg-post:${ip}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many admin updates.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const role = sanitizeInput(body?.role || '', 32);
    if (!hasRequiredRole(role, 'admin')) {
      return NextResponse.json(
        { ok: false, error: 'Unauthorized: Verified Administrator permissions required.' },
        { status: 403 }
      );
    }

    if (typeof body?.sellerCommissionPercent === 'number') {
      platformConfig.sellerCommissionPercent = Math.max(0, Math.min(50, body.sellerCommissionPercent));
    }
    if (typeof body?.affiliateCommissionPercent === 'number') {
      platformConfig.affiliateCommissionPercent = Math.max(0, Math.min(50, body.affiliateCommissionPercent));
    }
    if (typeof body?.minPayoutPKR === 'number') {
      platformConfig.minPayoutPKR = Math.max(500, body.minPayoutPKR);
    }
    if (typeof body?.announcementBar === 'string' && body.announcementBar.trim()) {
      platformConfig.announcementBar = sanitizeInput(body.announcementBar, 200);
    }

    auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      actor: sanitizeInput(body?.actor || 'Executive Admin', 60),
      action: sanitizeInput(body?.auditNote || 'Updated platform governance configuration', 160),
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      config: platformConfig,
      auditLogs: auditLogs.slice(0, 20),
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 });
  }
}
