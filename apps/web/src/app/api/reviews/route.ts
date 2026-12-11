import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, sanitizeInput } from '@/lib/security-guard';
import { readMarketplaceDB, writeMarketplaceDB } from '@/lib/persistent-store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const productId = sanitizeInput(searchParams.get('productId') || '', 80);
  const db = readMarketplaceDB();
  const filtered = productId
    ? db.reviews.filter((r) => r.productId === productId)
    : db.reviews;

  return NextResponse.json({ ok: true, reviews: filtered });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`reviews:${ip}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many review submissions.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const productId = sanitizeInput(body?.productId || '', 80);
    const author = sanitizeInput(body?.author || 'Verified Customer', 60);
    const comment = sanitizeInput(body?.comment || '', 400);
    const rating = Math.max(1, Math.min(5, Number(body?.rating || 5)));

    if (!productId || !comment) {
      return NextResponse.json({ ok: false, error: 'Product ID and review comment are required.' }, { status: 400 });
    }

    const db = readMarketplaceDB();
    const review = {
      id: `REV-${Date.now()}`,
      productId,
      author,
      rating,
      comment,
      verifiedBuyer: true,
      createdAt: new Date().toISOString(),
    };

    db.reviews.unshift(review);
    writeMarketplaceDB(db);

    return NextResponse.json({ ok: true, review });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid review payload.' }, { status: 400 });
  }
}
