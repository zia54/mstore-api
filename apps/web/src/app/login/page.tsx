'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

async function syncServerRbacSession(email: string, role?: string) {
  const res = await fetch('/api/auth/rbac-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, role }),
  });
  return res.json();
}


// SELLER_LOGIN_RBAC_FIXED
async function authenticateWithServerRbac(email: string, roleHint?: string, redirectOverride?: string) {
  const res = await fetch('/api/auth/rbac-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, role: roleHint }),
  });
  const data = await res.json();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || 'Sign-in verification failed.');
  }
  const dest = redirectOverride && redirectOverride.startsWith('/') ? redirectOverride : data.redirectTo;
  window.location.href = dest;
  return data;
}

export default function UnifiedLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email, password }),
      });
      const data = await res.json();
      if (!data?.ok) {
        setError(data?.error || 'Sign-in failed.');
        setLoading(false);
        return;
      }
      window.localStorage.setItem('mstore_session', JSON.stringify(data.user));
      router.push(data.user.role === 'seller' ? '/seller' : '/account');
    } catch {
      setError('Unable to connect to authentication server.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      <FuturisticHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="m2027-glass w-full max-w-md rounded-3xl p-8 space-y-6">
          <div className="space-y-1.5">
            <span className="inline-block rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#F5D061]">
              Customer &amp; Seller Sign In
            </span>
            <h1 className="text-2xl font-black text-white">Welcome Back to M STORE</h1>
            <p className="text-xs text-slate-400">
              Sign in to access your customer orders, wishlist, or verified merchant dashboard.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 py-3.5 text-sm font-black text-slate-950"
            >
              {loading ? 'Authenticating...' : 'Sign In →'}
            </button>
          </form>

          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs">
            <span className="text-slate-400">New to M STORE?</span>
            <Link href="/register" className="font-bold text-[#F5D061] hover:underline">
              Create Customer or Seller Account →
            </Link>
          </div>
        </div>
      </main>
      <LuxuryMarketplaceFooter />
    </div>
  );
}
