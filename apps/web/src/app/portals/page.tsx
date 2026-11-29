'use client';
import React, { useState } from 'react';

type Role = 'SUPER_ADMIN' | 'ADMIN' | 'SELLER' | 'AFFILIATE' | 'CUSTOMER' | 'SUPPORT_AGENT' | 'FINANCE_OFFICER';

const PORTAL_ACCOUNTS: { role: Role; title: string; email: string; pass: string; desc: string }[] = [
  { role: 'SUPER_ADMIN', title: 'Super Admin Portal', email: 'superadmin@mstore.pk', pass: 'MStore@2026', desc: 'Full system governance, GMV, KYC approvals & immutable security audit logs' },
  { role: 'ADMIN', title: 'Admin Operations Portal', email: 'admin@mstore.pk', pass: 'Admin@2026', desc: 'Order management, product moderation, seller oversight & dispute handling' },
  { role: 'SELLER', title: 'Seller Central Portal', email: 'seller@mstore.pk', pass: 'Seller@2026', desc: 'Storefront management, inventory SKUs, packaging labels & payouts' },
  { role: 'AFFILIATE', title: 'Affiliate Partner Portal', email: 'affiliate@mstore.pk', pass: 'Aff@2026', desc: 'Referral link generator, click/conversion analytics & commission withdrawals' },
  { role: 'FINANCE_OFFICER', title: 'Finance & Accounting Ledger', email: 'finance@mstore.pk', pass: 'Fin@2026', desc: 'Double-entry ledger, Escrow balances, Raast/JazzCash/Stripe & COD reconciliation' },
  { role: 'SUPPORT_AGENT', title: 'Customer Support Portal', email: 'support@mstore.pk', pass: 'Sup@2026', desc: 'Ticket resolution, return/refund approvals & SLA compliance monitoring' },
  { role: 'CUSTOMER', title: 'Customer Account Portal', email: 'customer@mstore.pk', pass: 'Cust@2026', desc: 'Order tracking, saved addresses, escrow protection & loyalty rewards' },
];

export default function EnterprisePortalsPage() {
  const [selectedRole, setSelectedRole] = useState<Role>('SUPER_ADMIN');
  const [email, setEmail] = useState('superadmin@mstore.pk');
  const [password, setPassword] = useState('MStore@2026');
  const [sessionUser, setSessionUser] = useState<{ id: string; email: string; name: string; role: Role } | null>(null);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://mstore-api-srzk.vercel.app/api/v1';

  const selectPreset = (acc: typeof PORTAL_ACCOUNTS[0]) => {
    setSelectedRole(acc.role);
    setEmail(acc.email);
    setPassword(acc.pass);
    setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiBase}/portals/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Authentication failed');
      setSessionUser(data.user);

      const dashRes = await fetch(`${apiBase}/portals/dashboard`, {
        headers: { 'x-portal-role': data.user.role, Authorization: `Bearer ${data.token}` },
      });
      const dashData = await dashRes.json();
      setMetrics(dashData);
    } catch (err: any) {
      setError(err.message || 'Unable to connect to portal security server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans">
      <header className="bg-[#0B1120] border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-400 text-slate-950 font-black flex items-center justify-center">M</div>
          <div>
            <h1 className="font-extrabold text-white tracking-wide">M STORE ENTERPRISE PORTALS</h1>
            <p className="text-[11px] text-amber-400">Role-Based Access Control (RBAC) & Double-Entry Security</p>
          </div>
        </div>
        <a href="/" className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-400 px-4 py-2 rounded-lg border border-amber-400/30">
          ← Back to Marketplace
        </a>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!sessionUser ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: 7 Portals Selector */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl font-bold text-white">Select Enterprise Portal (7 Dedicated Roles)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PORTAL_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.role}
                    onClick={() => selectPreset(acc)}
                    className={`text-left p-4 rounded-2xl border transition ${
                      selectedRole === acc.role
                        ? 'bg-[#131C31] border-amber-400 shadow-lg'
                        : 'bg-[#0F172A] border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-400 text-sm">{acc.title}</span>
                      <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-300">{acc.role}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-2">{acc.desc}</p>
                    <p className="text-[11px] text-slate-400 mt-2">ID: {acc.email}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Secure Authentication Form */}
            <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-6 h-fit space-y-4">
              <h3 className="text-lg font-bold text-white">Secure Portal Sign-In</h3>
              <p className="text-xs text-slate-400">Credentials auto-filled for selected role. Every login is recorded in the server audit log.</p>
              {error && <div className="bg-red-950/80 border border-red-500/40 text-red-300 text-xs p-3 rounded-xl">{error}</div>}
              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Enterprise Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Security Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-2.5 rounded-xl text-sm transition"
                >
                  {loading ? 'Verifying RBAC Token...' : `Enter ${selectedRole.replace('_', ' ')}`}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs text-emerald-400 font-semibold">● Authenticated Session Active</span>
                <h2 className="text-2xl font-extrabold text-white mt-1">{metrics?.portal || sessionUser.role}</h2>
                <p className="text-xs text-slate-300">Logged in as: {sessionUser.name} ({sessionUser.email})</p>
              </div>
              <button
                onClick={() => { setSessionUser(null); setMetrics(null); }}
                className="bg-red-950 hover:bg-red-900 text-red-300 text-xs font-bold px-4 py-2 rounded-xl border border-red-500/30"
              >
                Secure Logout
              </button>
            </div>

            {metrics && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(metrics)
                  .filter(([k]) => k !== 'portal' && k !== 'auditLogs' && k !== 'gateways')
                  .map(([key, val]) => (
                    <div key={key} className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5">
                      <p className="text-xs uppercase tracking-wider text-slate-400">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="text-xl font-extrabold text-amber-400 mt-2">{String(val)}</p>
                    </div>
                  ))}
              </div>
            )}

            {metrics?.gateways && (
              <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-3">Active Payment Gateways (Pakistan & International)</h3>
                <div className="flex flex-wrap gap-2">
                  {metrics.gateways.map((g: string) => (
                    <span key={g} className="bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-xs px-3 py-1 rounded-full font-semibold">
                      ✓ {g} Verified
                    </span>
                  ))}
                </div>
              </div>
            )}

            {metrics?.auditLogs && (
              <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">Immutable Security Audit Log</h3>
                <div className="space-y-2">
                  {metrics.auditLogs.map((log: any) => (
                    <div key={log.id} className="text-xs bg-slate-950 p-3 rounded-xl flex flex-wrap justify-between gap-2 border border-slate-800">
                      <span className="text-amber-400 font-mono">{log.id}</span>
                      <span className="text-white font-semibold">{log.action}</span>
                      <span className="text-slate-400">{log.actor} ({log.role})</span>
                      <span className="text-slate-500">{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}