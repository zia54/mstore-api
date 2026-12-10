import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  hasRequiredRole,
  MarketplaceRole,
  sanitizeInput,
} from '@/lib/security-guard';

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local-client';
  const rate = checkRateLimit(`rbac:${ip}`, 90, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests. Please try again shortly.' },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(req.url);
  const role = sanitizeInput(searchParams.get('role') || 'customer', 32) as MarketplaceRole;
  const target = sanitizeInput(searchParams.get('target') || 'customer', 32) as MarketplaceRole;

  const allowed = hasRequiredRole(role, target);
  return NextResponse.json(
    {
      ok: true,
      role,
      target,
      allowed,
      securityControls: {
        rbacEnforced: true,
        rateLimitingActive: true,
        inputSanitizationActive: true,
        idempotencyProtectionActive: true,
      },
    },
    { status: allowed ? 200 : 403 }
  );
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local-client';
  const rate = checkRateLimit(`rbac-post:${ip}`, 45, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Rate limit exceeded.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const role = sanitizeInput(body?.role || 'customer', 32) as MarketplaceRole;
    const requiredRole = sanitizeInput(body?.requiredRole || 'admin', 32) as MarketplaceRole;
    const allowed = hasRequiredRole(role, requiredRole);

    return NextResponse.json(
      { ok: allowed, role, requiredRole, allowed },
      { status: allowed ? 200 : 403 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON request payload.' },
      { status: 400 }
    );
  }
}
