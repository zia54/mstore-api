import { NextResponse } from 'next/server';
import crypto from 'crypto';

const usersStore = (globalThis as Record<string, unknown>).__mstoreUsers as Map<string, { name: string; email: string; phone: string; role: string; hash: string }> || new Map();
(globalThis as Record<string, unknown>).__mstoreUsers = usersStore;
const attempts = new Map<string, number>();

export async function POST(req: Request) {
  try {
    const { email, password, role } = await req.json();
    const cleanEmail = String(email || '').toLowerCase().trim();
    const count = attempts.get(cleanEmail) || 0;
    if (count >= 5) {
      return NextResponse.json({ message: 'Too many login attempts. Account temporarily locked for security.' }, { status: 429 });
    }
    const existing = usersStore.get(cleanEmail);
    if (!existing) {
      attempts.set(cleanEmail, count + 1);
      return NextResponse.json({ message: 'No account found with this email. Please register first.' }, { status: 401 });
    }
    const [salt, key] = existing.hash.split(':');
    const verifyKey = crypto.scryptSync(String(password || ''), salt, 64).toString('hex');
    if (key !== verifyKey) {
      attempts.set(cleanEmail, count + 1);
      return NextResponse.json({ message: 'Invalid password. Brute-force protection active.' }, { status: 401 });
    }
    attempts.delete(cleanEmail);
    const token = crypto.randomBytes(32).toString('hex');
    return NextResponse.json({ user: { name: existing.name, email: existing.email, role: role || existing.role }, token });
  } catch {
    return NextResponse.json({ message: 'Authentication error.' }, { status: 500 });
  }
}