'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { clearActiveSession, getActiveSession, MStoreUser } from '@/lib/session';

export default function AccountDashboardPage() {
  const [user, setUser] = useState<MStoreUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getActiveSession());
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center">
        <div className="animate-pulse text-amber-400 font-bold tracking-widest uppercase text-xs">
          Loading M-Store Dashboard...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 space-y-4">
        <h1 className="text-2xl font-black text-white">Sign In Required</h1>
        <p className="text-sm text-slate-400">Please sign in to access your account dashboard.</p>
        <Link
          href="/login"
          className="rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3 font-black text-slate-950"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  const initials = (user.fullName || user.name || 'ZS')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.12),_rgba(2,6,23,1)_65%)] text-slate-100">
      <header className="sticky top-0 z-30 border-b border-amber-400/20 bg-slate-950/85 backdrop-blur-xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center font-black text-slate-950 shadow-lg">
            {initials}
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-amber-400 font-bold">
              RBAC Protected • {user.role}
            </span>
            <h1 className="text-lg font-black text-white">M-Store Dashboard</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/track"
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold hover:border-amber-400 transition"
          >
            Track Shipment
          </Link>
          <Link
            href="/"
            className="rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2 text-xs font-black text-slate-950 hover:brightness-110 transition"
          >
            ← Back to Store
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-6 space-y-6">
        <div className="rounded-3xl border border-amber-400/30 bg-slate-900/75 backdrop-blur-xl p-6 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-xl font-black text-slate-950">
              {initials}
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                ● Active Session • {user.role}
              </span>
              <h2 className="text-2xl font-black text-white capitalize mt-1">{user.fullName}</h2>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
          </div>
          <button
            onClick={() => {
              clearActiveSession();
              window.location.href = '/login';
            }}
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-500/20 transition"
          >
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-2">
            <p className="text-xs text-amber-400 font-bold uppercase">Customer RBAC</p>
            <h3 className="text-base font-bold text-white">Marketplace & Orders</h3>
            <p className="text-xs text-slate-400">Shop nationwide with Cash on Delivery and live order tracking.</p>
            <Link href="/" className="inline-block pt-2 text-xs font-bold text-amber-300 hover:underline">
              Explore Storefront →
            </Link>
          </div>

          {(user.role === 'SELLER' || user.role === 'ADMIN') && (
            <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/75 p-5 space-y-2">
              <p className="text-xs text-emerald-400 font-bold uppercase">Seller RBAC Active</p>
              <h3 className="text-base font-bold text-white">Seller Portal & Wallet</h3>
              <p className="text-xs text-slate-400">Manage product catalog, store visibility, and payouts.</p>
              <Link href="/seller" className="inline-block pt-2 text-xs font-bold text-emerald-300 hover:underline">
                Open Seller Portal →
              </Link>
            </div>
          )}

          {user.role === 'ADMIN' && (
            <div className="rounded-2xl border border-purple-500/30 bg-slate-900/75 p-5 space-y-2">
              <p className="text-xs text-purple-400 font-bold uppercase">Admin RBAC Active</p>
              <h3 className="text-base font-bold text-white">Governance & Audit Logs</h3>
              <p className="text-xs text-slate-400">Review KYC, finance ledger, and system security controls.</p>
              <Link href="/admin-governance" className="inline-block pt-2 text-xs font-bold text-purple-300 hover:underline">
                Open Admin Governance →
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
