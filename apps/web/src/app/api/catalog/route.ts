import { NextResponse } from 'next/server';

const catalogItems = [
  { sku: 'MS-1001', title: "Men's Winter Casual Jacket", category: 'Men Fashion', pricePkr: 4500, sellerId: 'SLR-101', featured: true },
  { sku: 'MS-1002', title: "Women's Luxury Trench Coat", category: 'Women Fashion', pricePkr: 6200, sellerId: 'SLR-101', featured: true },
  { sku: 'MS-1003', title: 'Wireless Studio Headphones', category: 'Electronics', pricePkr: 8900, sellerId: 'SLR-102', featured: true },
  { sku: 'MS-1004', title: 'Royal Chronograph Watch', category: 'Accessories', pricePkr: 7400, sellerId: 'SLR-103', featured: false }
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = String(searchParams.get('q') || '').trim().toLowerCase();
  const items = q
    ? catalogItems.filter((i) => i.title.toLowerCase().includes(q) || i.category.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q))
    : catalogItems;
  return NextResponse.json({ count: items.length, items });
}