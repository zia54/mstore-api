import { NextResponse } from 'next/server';

interface PayoutRec {
  payoutId: string;
  sellerId: string;
  businessName: string;
  grossSalesPkr: number;
  commissionDeductedPkr: number;
  netPayablePkr: number;
  status: string;
}

const payoutStore = (globalThis as Record<string, unknown>).__mstorePayouts as PayoutRec[] || [
  { payoutId: 'PO-701', sellerId: 'SLR-101', businessName: 'Royal Leather & Apparel House', grossSalesPkr: 145000, commissionDeductedPkr: 14500, netPayablePkr: 130500, status: 'ELIGIBLE_FOR_SETTLEMENT' },
  { payoutId: 'PO-702', sellerId: 'SLR-102', businessName: 'TechPulse Global Electronics', grossSalesPkr: 92000, commissionDeductedPkr: 7360, netPayablePkr: 84640, status: 'PENDING_KYC_HOLD' }
];
(globalThis as Record<string, unknown>).__mstorePayouts = payoutStore;

export async function GET() {
  return NextResponse.json({ payouts: payoutStore });
}

export async function POST(req: Request) {
  const { sellerId, amountPkr } = await req.json();
  const rec = payoutStore.find((p) => p.sellerId === sellerId);
  if (!rec) {
    return NextResponse.json({ message: 'Seller payout account not found.' }, { status: 404 });
  }
  const reqAmt = Math.max(100, Number(amountPkr || rec.netPayablePkr));
  if (reqAmt > rec.netPayablePkr) {
    return NextResponse.json({ message: 'Requested payout exceeds available net balance.' }, { status: 400 });
  }
  rec.netPayablePkr -= reqAmt;
  rec.status = 'SETTLEMENT_INITIATED';
  return NextResponse.json({ payout: rec, settledAmountPkr: reqAmt, message: 'Seller settlement request queued.' });
}