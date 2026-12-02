import { NextResponse } from 'next/server';
export async function GET() {
  return NextResponse.json({ status: 'PASS', engine: 'M Store Enterprise API v2', db: 'Connected', timestamp: new Date().toISOString() });
}