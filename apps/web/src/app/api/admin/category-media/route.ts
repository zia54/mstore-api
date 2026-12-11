import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { checkRateLimit, hasRequiredRole, sanitizeInput } from '@/lib/security-guard';
import { readMarketplaceDB, writeMarketplaceDB } from '@/lib/persistent-store';

export interface CategoryMediaConfig {
  categoryImages: Record<string, string[]>;
  allCategoriesCarousel: string[];
}

const DEFAULT_CATEGORY_IMAGES: Record<string, string[]> = {
  electronics: [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1200&q=85',
  ],
  fashion: [
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=85',
  ],
  watches: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1200&q=85',
  ],
  home: [
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
  ],
  beauty: [
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=1200&q=85',
  ],
  sports: [
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85',
  ],
};

const DEFAULT_ALL_CATEGORIES_CAROUSEL: string[] = [
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=85',
];

export async function GET() {
  const db = readMarketplaceDB() as ReturnType<typeof readMarketplaceDB> & {
    media?: CategoryMediaConfig;
  };
  const categoryImages = {
    ...DEFAULT_CATEGORY_IMES,
    ...(db.media?.categoryImages || {}),
  };
  const allCategoriesCarousel =
    Array.isArray(db.media?.allCategoriesCarousel) && db.media.allCategoriesCarousel.length > 0
      ? db.media.allCategoriesCarousel
      : DEFAULT_ALL_CATEGORIES_CAROUSEL;

  return NextResponse.json({
    ok: true,
    categoryImages,
    allCategoriesCarousel,
  });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`admin-media:${ip}`, 40, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: 'Rate limit exceeded.' }, { status: 429 });
  }

  const contentType = req.headers.get('content-type') || '';

  // Handle direct image file upload (multipart/form-data)
  if (contentType.includes('multipart/form-data')) {
    try {
      const formData = await req.formData();
      const role = sanitizeInput(String(formData.get('role') || ''), 32);
      if (!hasRequiredRole(role, 'admin')) {
        return NextResponse.json({ ok: false, error: 'Admin privileges required.' }, { status: 403 });
      }
      const file = formData.get('file');
      if (!file || typeof file === 'string') {
        return NextResponse.json({ ok: false, error: 'No image file provided.' }, { status: 400 });
      }
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
      if (!allowedTypes.includes(file.type)) {
        return NextResponse.json({ ok: false, error: 'Only JPG, PNG, WEBP, or AVIF images allowed.' }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const ext = file.type.split('/')[1] === 'jpeg' ? 'jpg' : file.type.split('/')[1];
      const safeName = `cat-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}.${ext}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'categories');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadDir, safeName), buffer);

      return NextResponse.json({
        ok: true,
        url: `/uploads/categories/${safeName}`,
      });
    } catch {
      return NextResponse.json({ ok: false, error: 'Image upload failed.' }, { status: 500 });
    }
  }

  // Handle JSON media gallery updates (add, replace, remove, reorder, cover image, all-categories)
  try {
    const body = await req.json();
    const role = sanitizeInput(body?.role || '', 32);
    if (!hasRequiredRole(role, 'admin')) {
      return NextResponse.json({ ok: false, error: 'Admin privileges required.' }, { status: 403 });
    }

    const db = readMarketplaceDB() as ReturnType<typeof readMarketplaceDB> & {
      media?: CategoryMediaConfig;
    };
    if (!db.media) {
      db.media = {
        categoryImages: { ...DEFAULT_CATEGORY_IMAGES },
        allCategoriesCarousel: [...DEFAULT_ALL_CATEGORIES_CAROUSEL],
      };
    }

    if (body?.categoryId && Array.isArray(body?.images)) {
      const catId = sanitizeInput(body.categoryId, 60);
      db.media.categoryImages[catId] = body.images
        .map((u: unknown) => sanitizeInput(String(u || ''), 500))
        .filter(Boolean);
    }

    if (Array.isArray(body?.allCategoriesCarousel)) {
      db.media.allCategoriesCarousel = body.allCategoriesCarousel
        .map((u: unknown) => sanitizeInput(String(u || ''), 500))
        .filter(Boolean);
    }

    db.auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      actor: sanitizeInput(body?.actor || 'Zia Shahid (Executive Admin)', 60),
      action: sanitizeInput(body?.auditNote || 'Updated category carousel imagery', 180),
      timestamp: new Date().toISOString(),
    });

    writeMarketplaceDB(db);

    return NextResponse.json({
      ok: true,
      categoryImages: { ...DEFAULT_CATEGORY_IMAGES, ...db.media.categoryImages },
      allCategoriesCarousel: db.media.allCategoriesCarousel,
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid media payload.' }, { status: 400 });
  }
}
