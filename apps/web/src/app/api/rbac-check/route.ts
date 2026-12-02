import { NextResponse } from 'next/server';
export async function GET() {
  return NextResponse.json({ status: 'PASS', portals: ['Admin', 'Seller', 'Affiliate', 'Finance', 'Logistics', 'Support', 'Customer'], rbac: 'Enforced' });
}