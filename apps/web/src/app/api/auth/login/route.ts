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
    const existing = usersStore.get(cleanEmail);

    if (!existing) {
      return NextResponse.json({ message: 'Account not found on server cache.' }, { status: 404 });
    }

    const [salt, key] = existing.hash.split(':');
    const verifyKey = crypto.scryptSync(password, salt, 64).toString('hex');
    if (key !== verifyKey) {
      return NextResponse.json({ message: 'Invalid password.' }, { status: 401 });
    }

    const token = crypto.randomBytes(32).toString('hex');
    return NextResponse.json({
      user: {
        id: existing.id,
        name: existing.name,
        fullName: existing.fullName,
        email: existing.email,
        phone: existing.phone,
        role: existing.role,
      },
      token,
      accessToken: token,
    });
  } catch {
    return NextResponse.json({ message: 'Authentication error.' }, { status: 500 });
  }
}
