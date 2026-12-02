import { NextResponse } from 'next/server';

interface TicketRec {
  ticketId: string;
  subject: string;
  category: string;
  status: string;
  updatedAt: string;
}

const ticketStore = (globalThis as Record<string, unknown>).__mstoreTickets as TicketRec[] || [
  { ticketId: 'TKT-301', subject: 'Order delivery ETA inquiry', category: 'Logistics', status: 'OPEN', updatedAt: '2026-12-02 12:00 PKT' }
];
(globalThis as Record<string, unknown>).__mstoreTickets = ticketStore;

export async function GET() {
  return NextResponse.json({ tickets: ticketStore });
}

export async function POST(req: Request) {
  const { subject, category } = await req.json();
  if (!subject || String(subject).trim().length < 4) {
    return NextResponse.json({ message: 'Please provide a clear ticket subject.' }, { status: 400 });
  }
  const rec: TicketRec = {
    ticketId: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
    subject: String(subject).trim(),
    category: String(category || 'General Support'),
    status: 'OPEN_ASSIGNED',
    updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
  };
  ticketStore.unshift(rec);
  return NextResponse.json({ ticket: rec, message: 'Support ticket created.' });
}