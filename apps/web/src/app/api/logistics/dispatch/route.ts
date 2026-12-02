import { NextResponse } from 'next/server';
import crypto from 'crypto';

interface ShipmentRec {
  trackingId: string;
  orderRef: string;
  courier: string;
  hub: string;
  status: string;
  createdAt: string;
}

const shipStore = (globalThis as Record<string, unknown>).__mstoreShips as ShipmentRec[] || [
  { trackingId: 'MS-TRK-90412', orderRef: 'ORD-8812', courier: 'TCS Express', hub: 'Lahore Central Hub', status: 'IN_TRANSIT', createdAt: '2026-12-02 10:15 PKT' }
];
(globalThis as Record<string, unknown>).__mstoreShips = shipStore;

export async function GET() {
  return NextResponse.json({ shipments: shipStore });
}

export async function POST(req: Request) {
  const { orderRef, courier, hub } = await req.json();
  const code = `MS-TRK-${crypto.randomInt(10000, 99999)}`;
  const item: ShipmentRec = {
    trackingId: code,
    orderRef: String(orderRef || `ORD-${crypto.randomInt(1000, 9999)}`),
    courier: String(courier || 'TCS Express'),
    hub: String(hub || 'Lahore Central Hub'),
    status: 'BOOKED_READY_FOR_PICKUP',
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
  };
  shipStore.unshift(item);
  return NextResponse.json({ shipment: item, message: 'Shipment label generated and dispatched.' });
}