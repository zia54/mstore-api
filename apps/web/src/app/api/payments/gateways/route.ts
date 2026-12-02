import { NextResponse } from 'next/server';

export async function GET() {
  const gateways = [
    { id: 'cod', name: 'Cash on Delivery (COD)', region: 'Pakistan', mode: 'ACTIVE_READY', requiresKeys: false },
    { id: 'raast', name: 'Raast Instant Bank Transfer', region: 'Pakistan', mode: 'SANDBOX_ADAPTER', requiresKeys: true },
    { id: 'jazzcash', name: 'JazzCash Merchant Gateway', region: 'Pakistan', mode: 'PENDING_MERCHANT_KEYS', requiresKeys: true },
    { id: 'easypaisa', name: 'EasyPaisa Merchant Gateway', region: 'Pakistan', mode: 'PENDING_MERCHANT_KEYS', requiresKeys: true },
    { id: 'stripe', name: 'Stripe / Visa / Mastercard / Apple Pay', region: 'International', mode: 'PENDING_MERCHANT_KEYS', requiresKeys: true }
  ];
  return NextResponse.json({ gateways, pciTokenization: true });
}