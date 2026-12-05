'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export default function CustomerAccountPage() {
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      let resolvedUser: any = null;
      const cookieMatch = document.cookie.match(/(?:^|;\s*)mstore_auth=([^;]+)/);
      if (cookieMatch) {
        const parsed = JSON.parse(decodeURIComponent(cookieMatch[1]));
        resolvedUser = parsed?.user || parsed;
      }
      if (!resolvedUser) {
        const lsRaw = localStorage.getItem('mstore_user');
        if (lsRaw) {
          resolvedUser = JSON.parse(lsRaw);
        }
      }
      if (resolvedUser && resolvedUser.email) {
        setUser(resolvedUser);
      }
    } catch {}
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <p className="text-slate-400">Loading your dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 space-y-4">
        <h1 className="text-2xl font-bold text-white">Sign In Required</h1>
        <p className="text-sm text-slate-400">Please sign in on the Storefront first to view your Customer Dashboard.</p>
        <Link href="/login" className="rounded-xl bg-amber-500 px-6 py-3 font-bold text-slate-950">
          Go to Sign In / Register
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-widest text-amber-400">Buyer Portal</span>
          <h1 className="text-xl font-bold text-white">My Orders & Account Dashboard</h1>
        </div>
        <div className="flex gap-3">
          <Link href="/track" className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800">
            Track Shipment
          </Link>
          <Link href="/" className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950">
            Back to Store
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-6 space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 flex flex-wrap justify-between items-center gap-4">
          <div>
            <p className="text-xs text-slate-400">Logged In Account</p>
            <h2 className="text-xl font-bold text-white">{user.fullName || user.name || 'Member'}</h2>
            <p className="text-sm text-slate-400">{user.email} | Role: {user.role || 'CUSTOMER'}</p>
          </div>
          <button
            onClick={() => {
              document.cookie = 'mstore_auth=; path=/; max-age=0';
              localStorage.removeItem('mstore_user');
              localStorage.removeItem('mstore_token');
              window.location.href = '/login';
            }}
            className="rounded-lg border border-rose-500/40 px-4 py-2 text-sm text-rose-300 hover:bg-rose-500/10"
          >
            Sign Out
          </button>
        </div>

        <section className="space-y-3">
          <h3 className="text-lg font-bold text-white">Order History ({orders.length})</h3>
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
              No orders placed yet. Browse products on the storefront to place your first order.
            </div>
          ) : (
            orders.map((order: any) => (
              <div key={order.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <span className="font-mono font-bold text-amber-400">{order.orderNumber}</span>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
