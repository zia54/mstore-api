import { NextResponse } from 'next/server';

const sellerProfiles = [
  {
    sellerId: 'SLR-101',
    businessName: 'Royal Leather & Apparel House',
    city: 'Lahore',
    kycStatus: 'VERIFIED_APPROVED',
    commissionRatePercent: 10,
    rating: 4.9
  },
  {
    sellerId: 'SLR-102',
    businessName: 'TechPulse Global Electronics',
    city: 'Islamabad',
    kycStatus: 'PENDING_DOCUMENTS',
    commissionRatePercent: 8,
    rating: 4.7
  },
  {
    sellerId: 'SLR-103',
    businessName: 'Heritage Timepieces & Accessories',
    city: 'Karachi',
    kycStatus: 'VERIFIED_APPROVED',
    commissionRatePercent: 12,
    rating: 4.8
  }
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const statusFilter = String(searchParams.get('kycStatus') || '').trim().toUpperCase();
  const list = statusFilter
    ? sellerProfiles.filter((s) => s.kycStatus.toUpperCase() === statusFilter)
    : sellerProfiles;
  return NextResponse.json({ count: list.length, sellers: list });
}