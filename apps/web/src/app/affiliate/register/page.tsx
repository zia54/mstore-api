'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

export default function AffiliateRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [payoutMethod, setPayoutMethod] = useState('Raast / IBAN Bank Transfer');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!acceptedTerms) {
      setError('Please accept the M STORE Affiliate Program Terms & Conditions.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/affiliate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', name, email, password, payoutMethod }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Registration failed.');
        setLoading(false);
        return;
      }
      window.localStorage.setItem('mstore_affiliate_session', JSON.stringify(data.affiliate));
      router.push('/affiliate');
    } catch {
      setError('Network error while creating affiliate account.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      <FuturisticHeader />
      <main className="flex-1 mx-auto max-w-xl w-full px-4 py-12">
        <div className="m2027-glass rounded-3xl p-8 sm:p-10 space-y-6">
          <div className="space-y-2">
            <span className="inline-block rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#F5D061]">
              Global Partner Network • Up to 10% Verified Commission
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white">Affiliate Partner Registration</h1>
            <p className="text-xs text-slate-300">
              Create your official M STORE Affiliate account to generate tracked referral links and monitor real-time commissions.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Full Legal Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Zia Shahid"
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Partner Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partner@example.com"
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Create Strong Password (Min 6 Characters)</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Preferred Commission Payout Channel</label>
              <select
                value={payoutMethod}
                onChange={(e) => setPayoutMethod(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="Raast / IBAN Bank Transfer">Raast / IBAN Bank Transfer</option>
                <option value="JazzCash Business Wallet">JazzCash Business Wallet</option>
                <option value="EasyPaisa Merchant Account">EasyPaisa Merchant Account</option>
                <option value="International Wire / Wise">International Wire / Wise</option>
              </select>
            </div>

            <label className="flex items-start gap-2.5 pt-1 text-slate-300">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 accent-amber-400"
              />
              <span>
                I agree to the M STORE Affiliate Terms, 30-day attribution policy, and fraud-free verified order settlement rules.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 py-3.5 text-sm font-black text-slate-950 shadow-lg hover:brightness-110 transition disabled:opacity-50"
            >
              {loading ? 'Creating Partner Account...' : 'Create Affiliate Account →'}
            </button>
          </form>

          <div className="border-t border-white/10 pt-4 text-center text-xs text-slate-400">
            Already registered as an affiliate?{' '}
            <Link href="/affiliate/login" className="font-bold text-[#F5D061] hover:underline">
              Sign in to Affiliate Dashboard
            </Link>
          </div>
        </div>
      </main>
      <LuxuryMarketplaceFooter />
    </div>
  );
}
