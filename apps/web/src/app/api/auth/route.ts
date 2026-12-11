import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, sanitizeInput } from '@/lib/security-guard';
import { hashPassword, readMarketplaceDB, verifyPassword, writeMarketplaceDB } from '@/lib/persistent-store';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`auth:${ip}`, 25, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many authentication attempts. Try again shortly.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const action = sanitizeInput(body?.action || 'login', 20);
    const email = sanitizeInput(body?.email || '', 120).toLowerCase();
    const password = String(body?.password || '');

    if (!email || !email.includes('@') || password.length < 6) {
      return NextResponse.json(
        { ok: false, error: 'Valid email and password (minimum 6 characters) are required.' },
        { status: 400 }
      );
    }

    const db = readMarketplaceDB();

    if (action === 'register') {
      const name = sanitizeInput(body?.name || '', 80);
      const role = body?.role === 'seller' ? 'seller' : 'customer';
      const storeName = sanitizeInput(body?.storeName || '', 80);

      if (!name) {
        return NextResponse.json({ ok: false, error: 'Full name is required.' }, { status: 400 });
      }

      if (db.users.some((u) => u.email === email)) {
        return NextResponse.json({ ok: false, error: 'An account with this email already exists.' }, { status: 409 });
      }

      const newUser = {
        id: `USR-${Date.now()}`,
        name,
        email,
        role,
        passwordHash: hashPassword(password),
        ...(role === 'seller' && storeName ? { storeName } : {}),
        createdAt: new Date().toISOString(),
      } as const;

      db.users.push({ ...newUser });
      writeMarketplaceDB(db);

      return NextResponse.json({
        ok: true,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          storeName: newUser.storeName,
        },
      });
    }

    const existing = db.users.find((u) => u.email === email);
    if (!existing || !verifyPassword(password, existing.passwordHash)) {
      return NextResponse.json({ ok: false, error: 'Invalid email or password.' }, { status: 401 });
    }

    return NextResponse.json({
      ok: true,
      user: {
        id: existing.id,
        name: existing.name,
        email: existing.email,
        role: existing.role,
        storeName: existing.storeName,
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
  }
}
