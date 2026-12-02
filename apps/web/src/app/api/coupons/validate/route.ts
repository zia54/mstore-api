import { NextResponse } from 'next/server';

const promoCodes: Record<string, { discountPercent: number; maxCapPkr: number; active: boolean }> = {
  MSTORE10: { discountPercent: 10, maxCapPkr: 1500, active: true },
  WELCOME20: { discountPercent: 20, maxCapPkr: 3000, active: true },
  VIP500: { discountPercent: 5, maxCapPkr: 500, active: true }
};

export async function POST(req: Request) {
  const { code, orderAmountPkr } = await req.json();
  const cleanCode = String(code || '').trim().toUpperCase();
  const rule = promoCodes[cleanCode];
  if (!rule || !rule.active) {
    return NextResponse.json({ valid: false, discountPkr: 0, message: 'Invalid or expired promo code.' }, { status: 400 });
  }
  const amount = Math.max(0, Number(orderAmountPkr || 0));
  const rawDiscount = Math.round((amount * rule.discountPercent) / 100);
  const discountPkr = Math.min(rawDiscount, rule.maxCapPkr);
  return NextResponse.json({
    valid: true,
    code: cleanCode,
    discountPercent: rule.discountPercent,
    discountPkr,
    finalPayablePkr: Math.max(0, amount - discountPkr),
    message: `Promo ${cleanCode} applied: saved PKR ${discountPkr}.`
  });
}