import { NextResponse } from 'next/server';

interface SellerApp {
  id: string;
  businessName: string;
  ntnOrReg: string;
  city: string;
  commissionPct: number;
  status: 'PENDING_KYC' | 'APPROVED' | 'SUSPENDED';
}

interface AuditItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

const sellers = (globalThis as Record<string, unknown>).__mstoreSellers as SellerApp[] || [
  { id: 'SLR-101', businessName: 'Royal Leather & Apparel House', ntnOrReg: 'NTN-4489210-7', city: 'Lahore', commissionPct: 10, status: 'APPROVED' },
  { id: 'SLR-102', businessName: 'TechPulse Global Electronics', ntnOrReg: 'NTN-7731094-2', city: 'Islamabad', commissionPct: 8, status: 'PENDING_KYC' },
  { id: 'SLR-103', businessName: 'Jhang Heritage Textiles & Crafts', ntnOrReg: 'NTN-9920145-1', city: 'Jhang', commissionPct: 7, status: 'PENDING_KYC' }
];
(globalThis as Record<string, unknown>).__mstoreSellers = sellers;

const auditLogs = (globalThis as Record<string, unknown>).__mstoreAudit as AuditItem[] || [
  { id: 'AUD-5001', actor: 'SUPER_ADMIN', action: 'SYSTEM_INITIALIZED', target: 'M Store Governance Engine', timestamp: '2026-12-02 18:00 PKT' }
];
(globalThis as Record<string, unknown>).__mstoreAudit = auditLogs;

export async function GET() {
  return NextResponse.json({ sellers, auditLogs });
}

export async function POST(req: Request) {
  const { sellerId, status, commissionPct, actor } = await req.json();
  const target = sellers.find((s) => s.id === sellerId);
  if (!target) {
    return NextResponse.json({ message: 'Seller record not found.' }, { status: 404 });
  }
  if (status) target.status = status;
  if (typeof commissionPct === 'number') target.commissionPct = commissionPct;

  auditLogs.unshift({
    id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
    actor: String(actor || 'SUPER_ADMIN'),
    action: `SELLER_${target.status} (Commission: ${target.commissionPct}%)`,
    target: `${target.businessName} (${target.id})`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
  });

  return NextResponse.json({ seller: target, auditLogs, message: 'Action committed to immutable audit log.' });
}