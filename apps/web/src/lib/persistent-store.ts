import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'seller';
  passwordHash: string;
  storeName?: string;
  createdAt: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  rating: number;
  comment: string;
  verifiedBuyer: boolean;
  createdAt: string;
}

export interface CategoryBannerOverride {
  title?: string;
  subtitle?: string;
  image?: string;
}

export interface MarketplaceDatabase {
  users: StoredUser[];
  reviews: ProductReview[];
  config: {
    sellerCommissionPercent: number;
    affiliateCommissionPercent: number;
    minPayoutPKR: number;
    freeShippingThresholdPKR: number;
    escrowAutoReleaseHours: number;
    announcementBar: string;
    categoryBanners: Record<string, CategoryBannerOverride>;
  };
  auditLogs: Array<{ id: string; actor: string; action: string; timestamp: string }>;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'marketplace-db.json');

const DEFAULT_DB: MarketplaceDatabase = {
  users: [],
  reviews: [
    {
      id: 'REV-2027-01',
      productId: 'm27-watch-01',
      author: 'Zia Shahid',
      rating: 5,
      comment: 'Exceptional sapphire finishing, authentic packaging, and smooth escrow delivery.',
      verifiedBuyer: true,
      createdAt: '2026-12-01T10:00:00.000Z',
    },
  ],
  config: {
    sellerCommissionPercent: 5,
    affiliateCommissionPercent: 10,
    minPayoutPKR: 5000,
    freeShippingThresholdPKR: 5000,
    escrowAutoReleaseHours: 48,
    announcementBar: 'Global Escrow Protected Marketplace • Free Insured Shipping Above PKR 5,000',
    categoryBanners: {},
  },
  auditLogs: [
    {
      id: 'AUD-2027-01',
      actor: 'Zia Shahid (Executive Admin)',
      action: 'Initialized Persistent 2027 Global Marketplace Governance Store',
      timestamp: new Date().toISOString(),
    },
  ],
};

export function readMarketplaceDB(): MarketplaceDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
      return structuredClone(DEFAULT_DB);
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed?.users) ? parsed.users : [],
      reviews: Array.isArray(parsed?.reviews) ? parsed.reviews : DEFAULT_DB.reviews,
      config: {
        ...DEFAULT_DB.config,
        ...(parsed?.config || {}),
        categoryBanners: parsed?.config?.categoryBanners || {},
      },
      auditLogs: Array.isArray(parsed?.auditLogs) ? parsed.auditLogs : DEFAULT_DB.auditLogs,
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

export function writeMarketplaceDB(db: MarketplaceDatabase): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch {}
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, key] = parts;
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}
