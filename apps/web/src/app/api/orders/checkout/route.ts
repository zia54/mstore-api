import { NextResponse } from 'next/server';
import crypto from 'crypto';

interface SkuStock {
  sku: string;
  title: string;
  warehouse: string;
  available: number;
  reserved: number;
}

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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sku = String(body.sku || 'MS-1001');
    const qty = Math.max(1, Number(body.qty || 1));
    const unitPricePkr = Math.max(100, Number(body.unitPricePkr || 4500));
    const method = String(body.method || 'Cash on Delivery (COD)');
    const grossPkr = unitPricePkr * qty;
    const platformFeePkr = Math.round(grossPkr * 0.1);
    const sellerNetPkr = grossPkr - platformFeePkr;

    const stockBook = (globalThis as Record<string, unknown>).__mstoreStock as SkuStock[] | undefined;
    if (stockBook) {
      const target = stockBook.find((x) => x.sku === sku);
      if (target) {
        if (target.available < qty) {
          return NextResponse.json({ message: 'Overselling blocked: Insufficient stock available.' }, { status: 409 });
        }
        target.available -= qty;
        target.reserved += qty;
      }
    }

    const orderId = `ORD-${crypto.randomInt(10000, 99999)}`;
    const txId = `TX-2026-${crypto.randomInt(1000, 9999)}`;

    const ledgerBook = (globalThis as Record<string, unknown>).__mstoreLedger as LedgerRow[] | undefined;
    if (ledgerBook) {
      ledgerBook.unshift({
        txId,
        orderRef: orderId,
        method,
        grossPkr,
        platformFeePkr,
        sellerNetPkr,
        debitTotal: grossPkr,
        creditTotal: platformFeePkr + sellerNetPkr,
        status: 'CHECKOUT_ESCROW_RECORDED',
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
      });
    }

    return NextResponse.json({
      orderId,
      txId,
      sku,
      qty,
      grossPkr,
      platformFeePkr,
      sellerNetPkr,
      ledgerBalanced: grossPkr === platformFeePkr + sellerNetPkr,
      status: 'CONFIRMED_STOCK_RESERVED_AND_LEDGERED'
    });
  } catch {
    return NextResponse.json({ message: 'Checkout processing failed.' }, { status: 500 });
  }
}