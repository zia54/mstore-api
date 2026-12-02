import { NextResponse } from 'next/server';

export async function GET() {
  const g = globalThis as Record<string, unknown>;
  const stockCount = Array.isArray(g.__mstoreStock) ? g.__mstoreStock.length : 4;
  const ledgerCount = Array.isArray(g.__mstoreLedger) ? g.__mstoreLedger.length : 0;
  const shipCount = Array.isArray(g.__mstoreShips) ? g.__mstoreShips.length : 1;
  const ticketCount = Array.isArray(g.__mstoreTickets) ? g.__mstoreTickets.length : 1;
  const disputeCount = Array.isArray(g.__mstoreDisputes) ? g.__mstoreDisputes.length : 1;

  return NextResponse.json({
    platform: 'M Store Enterprise Marketplace',
    databaseConnected: Boolean(process.env.DATABASE_URL),
    counts: {
      trackedSkus: stockCount,
      ledgerEntriesInSession: ledgerCount,
      activeShipments: shipCount,
      supportTickets: ticketCount,
      openDisputes: disputeCount
    },
    generatedAt: new Date().toISOString()
  });
}