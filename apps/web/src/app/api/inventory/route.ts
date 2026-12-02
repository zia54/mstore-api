import { NextResponse } from 'next/server';

interface SkuStock {
  sku: string;
  title: string;
  warehouse: string;
  available: number;
  reserved: number;
}

const stockBook = (globalThis as Record<string, unknown>).__mstoreStock as SkuStock[] || [
  { sku: 'MS-1001', title: "Men's Winter Casual Jacket", warehouse: 'Lahore Central Hub', available: 18, reserved: 2 },
  { sku: 'MS-1002', title: "Women's Luxury Trench Coat", warehouse: 'Islamabad North Hub', available: 21, reserved: 1 },
  { sku: 'MS-1003', title: 'Wireless Studio Headphones', warehouse: 'Karachi Port Hub', available: 24, reserved: 3 },
  { sku: 'MS-1004', title: 'Royal Chronograph Watch', warehouse: 'Jhang Dispatch Center', available: 6, reserved: 1 }
];
(globalThis as Record<string, unknown>).__mstoreStock = stockBook;

export async function GET() {
  return NextResponse.json({ items: stockBook, lowStockAlerts: stockBook.filter((x) => x.available <= 8) });
}

export async function POST(req: Request) {
  const { sku, qty, action } = await req.json();
  const item = stockBook.find((x) => x.sku === sku);
  const count = Math.max(1, Number(qty || 1));
  if (!item) return NextResponse.json({ message: 'SKU not found.' }, { status: 404 });

  if (action === 'RESERVE') {
    if (item.available < count) {
      return NextResponse.json({ message: 'Overselling blocked: Insufficient available stock.' }, { status: 409 });
    }
    item.available -= count;
    item.reserved += count;
    return NextResponse.json({ item, message: `Reserved ${count} unit(s) atomically for checkout.` });
  }

  if (action === 'RESTOCK') {
    item.available += count;
    return NextResponse.json({ item, message: `Restocked +${count} unit(s) into ${item.warehouse}.` });
  }

  return NextResponse.json({ item });
}