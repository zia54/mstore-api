import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderRef = String(searchParams.get('orderRef') || 'ORD-8812').trim().toUpperCase();

  return NextResponse.json({
    orderRef,
    currentStage: 'DISPATCHED_TO_HUB',
    timeline: [
      { stage: 'ORDER_CONFIRMED', completed: true, note: 'Stock reserved atomically on server' },
      { stage: 'ESCROW_LEDGER_POSTED', completed: true, note: 'Double-entry Debit = Credit verified' },
      { stage: 'DISPATCHED_TO_HUB', completed: true, note: 'Handed over to regional fulfillment hub' },
      { stage: 'OUT_FOR_DELIVERY', completed: false, note: 'Awaiting courier rider scan' },
      { stage: 'DELIVERED_SETTLED', completed: false, note: 'Seller net payout eligible upon delivery' }
    ]
  });
}