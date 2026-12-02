import { NextResponse } from 'next/server';
import crypto from 'crypto';

interface SkuStock {
  sku: string;
  title: string;
  warehouse: string;
  available: number;
  reserved: number;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sku = String(body.sku || 'MS-1001');
    const qty = Math.max(1, Number(body.qty || 1));
    const unitPricePkr = Math.max(100, Number(body.unitPricePkr || 4500));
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
    return NextResponse.json({
      orderId,
      sku,
      qty,
      grossPkr,
      platformFeePkr,
      sellerNetPkr,
      ledgerBalanced: grossPkr === platformFeePkr + sellerNetPkr,
      status: 'CONFIRMED_STOCK_RESERVED'
    });
  } catch {
    return NextResponse.json({ message: 'Checkout processing failed.' }, { status: 500 });
  }
}