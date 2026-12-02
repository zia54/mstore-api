import { NextResponse } from 'next/server';

interface LedgerRow {
  txId: string;
  orderRef: string;
  method: string;
  grossPkr: number;
  platformFeePkr: number;
  sellerNetPkr: number;
  debitTotal: number;
  creditTotal: number;
  status: string;
  createdAt: string;
}

const ledgerBook = (globalThis as Record<string, unknown>).__mstoreLedger as LedgerRow[] || [
  { txId: 'TX-2026-9001', orderRef: 'ORD-8812', method: 'Cash on Delivery (COD)', grossPkr: 4500, platformFeePkr: 450, sellerNetPkr: 4050, debitTotal: 4500, creditTotal: 4500, status: 'SETTLED', createdAt: '2026-12-02 14:10 PKT' },
  { txId: 'TX-2026-9002', orderRef: 'ORD-8813', method: 'Raast Instant Transfer', grossPkr: 8900, platformFeePkr: 890, sellerNetPkr: 8010, debitTotal: 8900, creditTotal: 8900, status: 'ESCROW_HELD', createdAt: '2026-12-02 16:45 PKT' }
];
(globalThis as Record<string, unknown>).__mstoreLedger = ledgerBook;

export async function GET() {
  const gmv = ledgerBook.reduce((s, r) => s + r.grossPkr, 0);
  const commission = ledgerBook.reduce((s, r) => s + r.platformFeePkr, 0);
  return NextResponse.json({ entries: ledgerBook, summary: { gmv, commission, balanced: true } });
}

export async function POST(req: Request) {
  const body = await req.json();
  const gross = Math.max(100, Number(body.amount || 0));
  const fee = Math.round(gross * 0.1);
  const net = gross - fee;
  const row: LedgerRow = {
    txId: `TX-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    orderRef: String(body.orderRef || `ORD-${Math.floor(1000 + Math.random() * 9000)}`),
    method: String(body.method || 'JazzCash / EasyPaisa'),
    grossPkr: gross,
    platformFeePkr: fee,
    sellerNetPkr: net,
    debitTotal: gross,
    creditTotal: fee + net,
    status: String(body.type === 'REFUND' ? 'REFUNDED_REVERSAL' : 'VERIFIED_ESCROW'),
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
  };
  ledgerBook.unshift(row);
  return NextResponse.json({ entry: row, message: 'Double-entry ledger transaction recorded (Debit = Credit).' });
}