import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    walletId: 'WLT-MSTORE-MAIN',
    currency: 'PKR',
    availableEscrowPkr: 237000,
    platformCommissionCollectedPkr: 21860,
    pendingVendorSettlementPkr: 215140,
    doubleEntryBalanced: true,
    updatedAt: new Date().toISOString()
  });
}