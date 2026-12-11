'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

export default function UnifiedRegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<'customer' | 'seller'>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [storeName, setStoreName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', role, name, email, storeName, password }),
      });
      const data = await res.json();
      if (!data?.ok) {
        setError(data?.error || 'Registration failed.');
        setLoading(false);
        return;
      }
      window.localStorage.setItem('mstore_session', JSON.stringify(data.user));
      router.push(role === 'seller' ? '/seller' : '/account');
    } catch {
      setError('Unable to reach registration service.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      <FuturisticHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="m2027-glass w-full max-w-lg rounded-3xl p-8 space-y-6">
          <div className="space-y-1.5">
            <span className="inline-block rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-300">
              Verified Global Account
            </span>
            <h1 className="text-2xl font-black text-white">Create Your M STORE Account</h1>
            <p className="text-xs text-slate-400">
              Select Customer for escrow-protected global shopping or Seller to launch your verified storefront.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`rounded-xl py-2.5 border transition ${
                role === 'customer'
                  ? 'border-amber-400 bg-amber-400/20 text-white'
                  : 'border-white/10 bg-slate-950 text-slate-400'
              }`}
            >
              Customer Account
            </button>
            <button
              type="button"
              onClick={() => setRole('seller')}
              className={`rounded-xl py-2.5 border transition ${
                role === 'seller'
                  ? 'border-amber-400 bg-amber-400/20 text-white'
                  : 'border-white/10 bg-slate-950 text-slate-400'
              }`}
            >
              Verified Seller Store
            </button>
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
                placeholder="Zia Shahid"
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
              />
            </div>

            {role === 'seller' && (
              <div>
                <label className="block font-bold text-slate-300 mb-1.5">Official Store / Brand Name</label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g. Aurelius Horology House"
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                />
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Password (Minimum 6 Characters)</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create strong password"
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 py-3.5 text-sm font-black text-slate-950"
            >
              {loading ? 'Creating Account...' : `Register as ${role === 'seller' ? 'Verified Seller' : 'Customer'} →`}
            </button>
          </form>

          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs">
            <span className="text-slate-400">Already registered?</span>
            <Link href="/login" className="font-bold text-[#F5D061] hover:underline">
              Sign In Here →
            </Link>
          </div>
        </div>
      </main>
      <LuxuryMarketplaceFooter />
    </div>
  );
}
