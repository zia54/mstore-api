'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

export default function AffiliateLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetNotice, setResetNotice] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/affiliate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Invalid credentials.');
        setLoading(false);
        return;
      }
      window.localStorage.setItem('mstore_affiliate_session', JSON.stringify(data.affiliate));
      router.push('/affiliate');
    } catch {
      setError('Unable to connect to authentication server.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      <FuturisticHeader />
      <main className="flex-1 mx-auto max-w-md w-full px-4 py-14">
        <div className="m2027-glass rounded-3xl p-8 space-y-6">
          <div className="space-y-1.5">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#F5D061]">
              Affiliate Partner Authentication
            </span>
            <h1 className="text-2xl font-black text-white">Affiliate Sign In</h1>
            <p className="text-xs text-slate-400">
              Access your referral links, click telemetry, conversion reports, and commission payouts.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
              {error}
            </div>
          )}

          {resetNotice && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
              If an affiliate account matches your email, a single-use password reset link has been dispatched.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Affiliate Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partner@mstore.global"
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-bold text-slate-300">Password</label>
                <button
                  type="button"
                  onClick={() => setResetNotice(true)}
                  className="text-[11px] font-semibold text-[#F5D061] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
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
              className="w-full rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 py-3.5 text-sm font-black text-slate-950 shadow-lg hover:brightness-110 transition disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In to Dashboard →'}
            </button>
          </form>

          <div className="border-t border-white/10 pt-4 text-center text-xs text-slate-400">
            New to M STORE Affiliate Program?{' '}
            <Link href="/affiliate/register" className="font-bold text-[#F5D061] hover:underline">
              Register as an Affiliate
            </Link>
          </div>
        </div>
      </main>
      <LuxuryMarketplaceFooter />
    </div>
  );
}
