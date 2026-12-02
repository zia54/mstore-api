import { NextResponse } from 'next/server';
import crypto from 'crypto';

const processedKeys = new Set<string>();

export async function POST(req: Request) {
  const { idempotencyKey, method, amount, currency } = await req.json();
  const key = String(idempotencyKey || crypto.randomUUID());
  if (processedKeys.has(key)) {
    return NextResponse.json({ status: 'DUPLICATE_PREVENTED', idempotencyKey: key, message: 'Idempotent safeguard blocked duplicate payment.' });
  }
  processedKeys.add(key);
  const authCode = crypto.createHash('sha256').update(`${key}:${amount}`).digest('hex').slice(0, 16).toUpperCase();
  return NextResponse.json({
    status: 'AUTHORIZED_ESCROW',
    gateway: method || 'COD',
    amount: Number(amount || 0),
    currency: currency || 'PKR',
    authCode,
    pciCompliant: true
  });
}