import { NextResponse } from 'next/server';
import crypto from 'crypto';

const usersStore =
  (globalThis as Record<string, unknown>).__mstoreUsers as Map<
    string,
    { id: string; name: string; fullName: string; email: string; phone: string; role: string; hash: string }
  > || new Map();
(globalThis as Record<string, unknown>).__mstoreUsers = usersStore;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const cleanEmail = String(body.email || '').toLowerCase().trim();
    const password = String(body.password || '');
    const fullName = String(body.fullName || body.name || cleanEmail.split('@')[0] || 'M Store Member').trim();
    const role = String(body.role || 'CUSTOMER').toUpperCase();
    const phone = String(body.phone || '').trim();

    if (!cleanEmail || !cleanEmail.includes('@') || password.length < 6) {
      return NextResponse.json({ message: 'Valid email and at least 6-character password required.' }, { status: 400 });
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    const id = usersStore.get(cleanEmail)?.id || crypto.randomUUID();

    const record = {
      id,
      name: fullName,
      fullName,
      email: cleanEmail,
      phone,
      role,
      hash: `${salt}:${derived}`,
    };
    usersStore.set(cleanEmail, record);

    const token = crypto.randomBytes(32).toString('hex');
    return NextResponse.json({
      user: { id: record.id, name: record.name, fullName: record.fullName, email: record.email, phone: record.phone, role: record.role },
      token,
      accessToken: token,
    });
  } catch {
    return NextResponse.json({ message: 'Registration failed.' }, { status: 500 });
  }
}
