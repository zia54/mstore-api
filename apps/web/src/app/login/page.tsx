'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

type PortalRole = 'CUSTOMER' | 'SELLER' | 'AFFILIATE';

function FuturisticAuthContent() {
  const searchParams = useSearchParams();
  const initialRole = (searchParams.get('role') || 'CUSTOMER').toUpperCase();
  const redirectParam = searchParams.get('redirect') || '';
  const authRequired = searchParams.get('auth_required') === '1';

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<PortalRole>(
    initialRole === 'SELLER' || initialRole === 'AFFILIATE' ? (initialRole as PortalRole) : 'CUSTOMER'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const r = (searchParams.get('role') || '').toUpperCase();
    if (r === 'SELLER' || r === 'AFFILIATE' || r === 'CUSTOMER') {
      setRole(r as PortalRole);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);

    try {
      const res = await fetch('/api/auth/rbac-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: mode === 'signup' ? 'SIGNUP' : 'LOGIN',
          email: email.trim().toLowerCase(),
          name: name.trim() || email.split('@')[0],
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setError(data?.error || 'Authentication failed. Please check your details.');
        setBusy(false);
        return;
      }

      setSuccess(
        mode === 'signup'
          ? `Welcome to M STORE! Your ${role} account is created. Redirecting...`
          : `Verified! Redirecting to your ${role} Dashboard...`
      );

      const destination =
        redirectParam && redirectParam.startsWith('/')
          ? redirectParam
          : data.redirectTo || (role === 'SELLER' ? '/seller' : role === 'AFFILIATE' ? '/affiliate' : '/account');

      setTimeout(() => {
        window.location.href = destination;
      }, 600);
    } catch {
      setError('Network error while contacting authentication server.');
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen mstore-auth-shell bg-[#0B0A08] text-slate-100 relative overflow-hidden">
      {/* Subtle 3D Ambient Background Glows */}
      <div className="pointer-events-none absolute -top-40 -left-40 h-96 w-96 rounded-full bg-[#F5D061]/10 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />

      <FuturisticHeader />

      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 relative z-10">
        <div className="mstore-auth-card-3d rounded-3xl p-7 sm:p-10 space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-block rounded-full border border-[#F5D061]/40 bg-[#F5D061]/10 px-4 py-1 text-[11px] font-black uppercase tracking-widest text-[#F5D061]">
              M STORE Futuristic Access Portal
            </span>
            <h1 className="text-3xl font-black text-white">
              {mode === 'signin' ? 'Sign In to Your Portal' : 'Create Your Account'}
            </h1>
            <p className="text-xs text-slate-400">
              Select your portal role below for secure server-verified access.
            </p>
          </div>

          {authRequired && (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-200 text-center">
              Sign in or register as {role} to access the protected {role} dashboard.
            </div>
          )}

          {/* 3D Role Selector Tabs: Customer / Seller / Affiliate */}
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-slate-950/70 p-1.5">
            {([
              { id: 'CUSTOMER', label: 'Customer', desc: 'Shop & Track' },
              { id: 'SELLER', label: 'Seller', desc: 'Manage Store' },
              { id: 'AFFILIATE', label: 'Affiliate', desc: 'Earn Commission' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                className={`rounded-xl py-2.5 px-2 text-center transition-all ${
                  role === item.id
                    ? 'bg-[#F5D061] text-slate-950 shadow-lg shadow-[#F5D061]/30'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <div className="text-xs font-black">{item.label}</div>
                <div className={`text-[10px] ${role === item.id ? 'text-slate-800 font-bold' : 'text-slate-400'}`}>
                  {item.desc}
                </div>
              </button>
            ))}
          </div>

          {/* Sign In / Sign Up Switch */}
          <div className="flex gap-2 border-b border-white/10 pb-3">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`flex-1 rounded-xl py-2 text-xs font-black ${
                mode === 'signin' ? 'bg-white/15 text-white border border-[#F5D061]/40' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 rounded-xl py-2 text-xs font-black ${
                mode === 'signup' ? 'bg-white/15 text-white border border-[#F5D061]/40' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign Up (New Account)
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Full Name / Store Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={`Enter your ${role.toLowerCase()} name...`}
                  className="w-full rounded-xl border border-white/15 mstore-auth-input px-4 py-3 text-sm text-white focus:border-[#F5D061] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/15 mstore-auth-input px-4 py-3 text-sm text-white focus:border-[#F5D061] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 mstore-auth-input px-4 py-3 text-sm text-white focus:border-[#F5D061] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="mstore-btn-gold-3d w-full rounded-2xl py-3.5 text-xs uppercase tracking-widest disabled:opacity-50"
            >
              {busy
                ? 'Verifying Credentials...'
                : mode === 'signin'
                ? `Sign In as ${role} →`
                : `Create ${role} Account →`}
            </button>
          </form>

          <div className="text-center text-xs text-slate-400 pt-2">
            Want to return to shopping?{' '}
            <Link href="/store" className="font-bold text-[#F5D061] hover:underline">
              Explore Marketplace
            </Link>
          </div>
        </div>
      </main>

      <LuxuryMarketplaceFooter />
    </div>
  );
}

export default function FuturisticLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen mstore-auth-shell bg-[#0B0A08]" />}>
      <FuturisticAuthContent />
    </Suspense>
  );
}
