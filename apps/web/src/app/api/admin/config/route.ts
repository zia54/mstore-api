import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, hasRequiredRole, sanitizeInput } from '@/lib/security-guard';
import { readMarketplaceDB, writeMarketplaceDB } from '@/lib/persistent-store';

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`admin-cfg-get:${ip}`, 90, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: 'Rate limit exceeded.' }, { status: 429 });
  }

  const db = readMarketplaceDB();
  return NextResponse.json({
    ok: true,
    config: db.config,
    auditLogs: db.auditLogs.slice(0, 25),
    registeredUsersCount: db.users.length,
  });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`admin-cfg-post:${ip}`, 40, 60_000);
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

    const db = readMarketplaceDB();

    if (typeof body?.sellerCommissionPercent === 'number') {
      db.config.sellerCommissionPercent = Math.max(0, Math.min(50, body.sellerCommissionPercent));
    }
    if (typeof body?.affiliateCommissionPercent === 'number') {
      db.config.affiliateCommissionPercent = Math.max(0, Math.min(50, body.affiliateCommissionPercent));
    }
    if (typeof body?.minPayoutPKR === 'number') {
      db.config.minPayoutPKR = Math.max(500, body.minPayoutPKR);
    }
    if (typeof body?.announcementBar === 'string' && body.announcementBar.trim()) {
      db.config.announcementBar = sanitizeInput(body.announcementBar, 200);
    }

    if (body?.categoryBanner && typeof body.categoryBanner.categoryId === 'string') {
      const catId = sanitizeInput(body.categoryBanner.categoryId, 60);
      const existing = db.config.categoryBanners[catId] || {};
      db.config.categoryBanners[catId] = {
        ...existing,
        ...(body.categoryBanner.title ? { title: sanitizeInput(body.categoryBanner.title, 120) } : {}),
        ...(body.categoryBanner.subtitle ? { subtitle: sanitizeInput(body.categoryBanner.subtitle, 220) } : {}),
        ...(body.categoryBanner.image ? { image: sanitizeInput(body.categoryBanner.image, 500) } : {}),
      };
    }

    db.auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      actor: sanitizeInput(body?.actor || 'Executive Admin', 60),
      action: sanitizeInput(body?.auditNote || 'Updated persistent marketplace configuration', 180),
      timestamp: new Date().toISOString(),
    });

    writeMarketplaceDB(db);

    return NextResponse.json({
      ok: true,
      config: db.config,
      auditLogs: db.auditLogs.slice(0, 25),
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 });
  }
}
