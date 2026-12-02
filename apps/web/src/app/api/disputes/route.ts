import { NextResponse } from 'next/server';
import crypto from 'crypto';

interface DisputeRec {
  disputeId: string;
  orderRef: string;
  reason: string;
  requestedRefundPkr: number;
  status: 'OPEN_UNDER_REVIEW' | 'RESOLVED_REFUNDED' | 'REJECTED_POLICY_CHECK';
  createdAt: string;
}

const disputeStore = (globalThis as Record<string, unknown>).__mstoreDisputes as DisputeRec[] || [
  { disputeId: 'DSP-901', orderRef: 'ORD-8812', reason: 'Size exchange requested', requestedRefundPkr: 4500, status: 'OPEN_UNDER_REVIEW', createdAt: '2026-12-02 14:10 PKT' }
];
(globalThis as Record<string, unknown>).__mstoreDisputes = disputeStore;

export async function GET() {
  return NextResponse.json({ disputes: disputeStore });
}

export async function POST(req: Request) {
  const { orderRef, reason, requestedRefundPkr, decision } = await req.json();
  if (decision && orderRef) {
    const existing = disputeStore.find((d) => d.orderRef === orderRef || d.disputeId === orderRef);
    if (existing) {
      existing.status = decision;
      return NextResponse.json({ dispute: existing, message: `Dispute updated to ${decision}.` });
    }
  }
  const rec: DisputeRec = {
    disputeId: `DSP-${crypto.randomInt(1000, 9999)}`,
    orderRef: String(orderRef || `ORD-${crypto.randomInt(1000, 9999)}`),
    reason: String(reason || 'Item return / quality check'),
    requestedRefundPkr: Math.max(0, Number(requestedRefundPkr || 0)),
    status: 'OPEN_UNDER_REVIEW',
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
  };
  disputeStore.unshift(rec);
  return NextResponse.json({ dispute: rec, message: 'Return/dispute case opened.' });
}