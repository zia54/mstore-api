import { NextResponse } from 'next/server';

interface AffRecord {
  code: string;
  clicks: number;
  conversions: number;
  approvedPkr: number;
  pendingPkr: number;
}

const affStore = (globalThis as Record<string, unknown>).__mstoreAff as Map<string, AffRecord> || new Map([
  ['MSTORE-VIP26', { code: 'MSTORE-VIP26', clicks: 1480, conversions: 94, approvedPkr: 34200, pendingPkr: 8650 }]
]);
(globalThis as Record<string, unknown>).__mstoreAff = affStore;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = String(searchParams.get('code') || 'MSTORE-VIP26').toUpperCase();
  const rec = affStore.get(code) || { code, clicks: 0, conversions: 0, approvedPkr: 0, pendingPkr: 0 };
  affStore.set(code, rec);
  return NextResponse.json({ affiliate: rec });
}

export async function POST(req: Request) {
  const { code, orderAmountPkr, buyerEmail, affiliateEmail } = await req.json();
  const cleanCode = String(code || 'MSTORE-VIP26').toUpperCase();
  if (buyerEmail && affiliateEmail && String(buyerEmail).toLowerCase() === String(affiliateEmail).toLowerCase()) {
    return NextResponse.json({ message: 'Anti-fraud rule: Self-referral commission blocked.' }, { status: 403 });
  }
  const rec = affStore.get(cleanCode) || { code: cleanCode, clicks: 1, conversions: 0, approvedPkr: 0, pendingPkr: 0 };
  const amount = Math.max(0, Number(orderAmountPkr || 0));
  const comm = Math.round(amount * 0.08);
  rec.clicks += 1;
  if (amount > 0) {
    rec.conversions += 1;
    rec.pendingPkr += comm;
  }
  affStore.set(cleanCode, rec);
  return NextResponse.json({ affiliate: rec, earnedCommission: comm, message: `Server-verified 8% commission (PKR ${comm}) logged.` });
}