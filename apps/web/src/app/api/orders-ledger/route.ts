import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, sanitizeInput } from '@/lib/security-guard';
import { readMarketplaceDB, writeMarketplaceDB } from '@/lib/persistent-store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderId = sanitizeInput(searchParams.get('orderId') || '', 60);
  const db = readMarketplaceDB() as ReturnType<typeof readMarketplaceDB> & { orders?: Array<Record<string, unknown>> };
  const orders = Array.isArray(db.orders) ? db.orders : [];

  if (orderId) {
    const found = orders.find((o) => String(o.id || '').toUpperCase() === orderId.toUpperCase());
    return NextResponse.json({ ok: true, order: found || null });
  }

  return NextResponse.json({ ok: true, orders: orders.slice(0, 100) });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`orders-ledger:${ip}`, 50, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many requests.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const action = sanitizeInput(body?.action || 'CREATE_ORDER', 40);
    const db = readMarketplaceDB() as ReturnType<typeof readMarketplaceDB> & { orders?: Array<Record<string, unknown>> };
    if (!Array.isArray(db.orders)) db.orders = [];

    if (action === 'UPDATE_ORDER_STATUS') {
      const orderId = sanitizeInput(body?.orderId || '', 60);
      const idx = db.orders.findIndex((o) => String(o.id || '') === orderId);
      if (idx === -1) {
        return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
      }
      if (body?.status) db.orders[idx].status = sanitizeInput(body.status, 80);
      if (body?.courierProvider !== undefined) db.orders[idx].courierProvider = sanitizeInput(body.courierProvider, 80);
      if (body?.trackingNumber !== undefined) db.orders[idx].trackingNumber = sanitizeInput(body.trackingNumber, 80);
      db.orders[idx].updatedAt = new Date().toISOString();

      writeMarketplaceDB(db);
      return NextResponse.json({ ok: true, order: db.orders[idx], orders: db.orders });
    }

    const orderId = sanitizeInput(body?.id || `MST-${Date.now()}`, 60);
    const fullName = sanitizeInput(body?.fullName || 'Verified Customer', 80);
    const phone = sanitizeInput(body?.phone || '', 40);
    const city = sanitizeInput(body?.city || '', 120);
    const address = sanitizeInput(body?.address || '', 220);
    const paymentMethod = sanitizeInput(body?.paymentMethod || 'Escrow Protected', 80);
    const total = Number(body?.total || 0);
    const items = Array.isArray(body?.items) ? body.items : [];

    const record = {
      id: orderId,
      fullName,
      phone,
      city,
      address,
      paymentMethod,
      total,
      items,
      courierProvider: 'M STORE Express Insured',
      trackingNumber: `TRK-${Math.floor(10000000 + Math.random() * 90000000)}`,
      status: 'Confirmed • Escrow Protected',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(record);
    writeMarketplaceDB(db);

    return NextResponse.json({ ok: true, order: record });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid order payload.' }, { status: 400 });
  }
}
