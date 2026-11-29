import { Body, Controller, Get, Headers, Post, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import * as crypto from 'crypto';

type Role = 'SUPER_ADMIN' | 'ADMIN' | 'SELLER' | 'AFFILIATE' | 'CUSTOMER' | 'SUPPORT_AGENT' | 'FINANCE_OFFICER';

const DEMO_USERS: Record<string, { id: string; email: string; name: string; role: Role; passHash: string }> = {
  'superadmin@mstore.pk': { id: 'USR-01', email: 'superadmin@mstore.pk', name: 'Zia Shahid (Super Admin)', role: 'SUPER_ADMIN', passHash: crypto.createHash('sha256').update('MStore@2026').digest('hex') },
  'admin@mstore.pk': { id: 'USR-02', email: 'admin@mstore.pk', name: 'Marketplace Admin', role: 'ADMIN', passHash: crypto.createHash('sha256').update('Admin@2026').digest('hex') },
  'seller@mstore.pk': { id: 'USR-03', email: 'seller@mstore.pk', name: 'Aurelia Flagship Seller', role: 'SELLER', passHash: crypto.createHash('sha256').update('Seller@2026').digest('hex') },
  'affiliate@mstore.pk': { id: 'USR-04', email: 'affiliate@mstore.pk', name: 'M Store Partner Affiliate', role: 'AFFILIATE', passHash: crypto.createHash('sha256').update('Aff@2026').digest('hex') },
  'finance@mstore.pk': { id: 'USR-05', email: 'finance@mstore.pk', name: 'Chief Finance Officer', role: 'FINANCE_OFFICER', passHash: crypto.createHash('sha256').update('Fin@2026').digest('hex') },
  'support@mstore.pk': { id: 'USR-06', email: 'support@mstore.pk', name: 'Customer Support Lead', role: 'SUPPORT_AGENT', passHash: crypto.createHash('sha256').update('Sup@2026').digest('hex') },
  'customer@mstore.pk': { id: 'USR-07', email: 'customer@mstore.pk', name: 'Verified Buyer', role: 'CUSTOMER', passHash: crypto.createHash('sha256').update('Cust@2026').digest('hex') },
};

const AUDIT_LOGS: { id: string; actor: string; role: Role; action: string; timestamp: string }[] = [
  { id: 'LOG-1001', actor: 'superadmin@mstore.pk', role: 'SUPER_ADMIN', action: 'Initialized RBAC & Double-Entry Ledger Security', timestamp: new Date().toISOString() },
];

@Controller('api/v1/portals')
export class PortalsController {
  @Post('auth/login')
  login(@Body() body: { email?: string; password?: string }) {
    const email = (body.email || '').toLowerCase().trim();
    const user = DEMO_USERS[email];
    const hash = crypto.createHash('sha256').update(body.password || '').digest('hex');
    if (!user || user.passHash !== hash) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const token = Buffer.from(JSON.stringify({ id: user.id, email: user.email, role: user.role, exp: Date.now() + 86400000 })).toString('base64');
    AUDIT_LOGS.unshift({ id: `LOG-${Date.now().toString().slice(-4)}`, actor: user.email, role: user.role, action: 'Portal Login Success', timestamp: new Date().toISOString() });
    return { status: 'authenticated', token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
  }

  @Get('dashboard')
  getDashboard(@Headers('x-portal-role') roleHeader?: string) {
    const role = (roleHeader || 'CUSTOMER') as Role;
    const metricsByRole: Record<Role, any> = {
      SUPER_ADMIN: { portal: 'Super Admin Portal', gmv: 'PKR 48,920,000', activeSellers: 142, pendingKyc: 9, securityAlerts: 0, auditLogs: AUDIT_LOGS.slice(0, 10) },
      ADMIN: { portal: 'Admin Operations Portal', totalOrders: 3840, pendingProductApprovals: 14, openDisputes: 3, auditLogs: AUDIT_LOGS.slice(0, 5) },
      SELLER: { portal: 'Seller Central Portal', storeName: 'Aurelia Couture PK', totalSales: 'PKR 4,250,000', pendingSettlement: 'PKR 640,000', sellerRating: 4.9 },
      AFFILIATE: { portal: 'Affiliate Partner Portal', referralCode: 'MSTORE-PRO10', clicks: 12480, conversions: 418, approvedCommission: 'PKR 312,500' },
      FINANCE_OFFICER: { portal: 'Finance & Double-Entry Ledger', escrowHeld: 'PKR 6,120,000', settledPayouts: 'PKR 39,400,000', codReconciled: '98.4%', gateways: ['Raast', 'JazzCash', 'Easypaisa', 'Visa/MC', 'Stripe'] },
      SUPPORT_AGENT: { portal: 'Customer Support Desk', openTickets: 18, slaCompliance: '99.1%', refundRequests: 4 },
      CUSTOMER: { portal: 'Customer Account Portal', activeOrders: 2, loyaltyPoints: 1450, escrowProtectedTotal: 'PKR 32,500' },
    };
    if (!metricsByRole[role]) throw new ForbiddenException('Unauthorized portal role');
    return metricsByRole[role];
  }
}