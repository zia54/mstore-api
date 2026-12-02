import { NextResponse } from 'next/server';

interface GovernanceItem {
  id: string;
  sellerId: string;
  businessName: string;
  kycStatus: string;
  riskScore: number;
  flagReason: string;
}

const govStore = (globalThis as Record<string, unknown>).__mstoreGov as GovernanceItem[] || [
  { id: 'GOV-101', sellerId: 'SLR-101', businessName: 'Royal Leather & Apparel House', kycStatus: 'APPROVED', riskScore: 12, flagReason: 'Verified business & NTN' },
  { id: 'GOV-102', sellerId: 'SLR-102', businessName: 'TechPulse Global Electronics', kycStatus: 'PENDING_REVIEW', riskScore: 34, flagReason: 'Awaiting bank IBAN verification' }
];
(globalThis as Record<string, unknown>).__mstoreGov = govStore;

export async function GET() {
  return NextResponse.json({ items: govStore });
}

export async function POST(req: Request) {
  const { sellerId, kycStatus, flagReason } = await req.json();
  const target = govStore.find((g) => g.sellerId === sellerId);
  if (!target) {
    return NextResponse.json({ message: 'Seller governance record not found.' }, { status: 404 });
  }
  if (kycStatus) target.kycStatus = String(kycStatus).toUpperCase();
  if (flagReason) target.flagReason = String(flagReason);
  return NextResponse.json({ item: target, message: 'Governance record updated.' });
}