import { NextResponse } from 'next/server';
import crypto from 'crypto';

const usersStore = (globalThis as Record<string, unknown>).__mstoreUsers as Map<string, { name: string; email: string; phone: string; role: string; hash: string }> || new Map();
(globalThis as Record<string, unknown>).__mstoreUsers = usersStore;

export async function POST(req: Request) {
  try {
    const { name, email, phone, password, role } = await req.json();
    if (!email || !password || password.length < 8) {
      return NextResponse.json({ message: 'Valid email and min 8-char password required.' }, { status: 400 });
    }
    const cleanEmail = String(email).toLowerCase().trim();
    if (usersStore.has(cleanEmail)) {
      return NextResponse.json({ message: 'Account already exists. Please sign in.' }, { status: 409 });
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
    const userRecord = { name: String(name || 'M Store User'), email: cleanEmail, phone: String(phone || ''), role: String(role || 'CUSTOMER'), hash: `${salt}:${derived}` };
    usersStore.set(cleanEmail, userRecord);
    const token = crypto.randomBytes(32).toString('hex');
    return NextResponse.json({ user: { name: userRecord.name, email: userRecord.email, role: userRecord.role }, token, security: 'scrypt-hashed-rbac' });
  } catch {
    return NextResponse.json({ message: 'Registration validation failed.' }, { status: 500 });
  }
}