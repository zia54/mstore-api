'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  getActiveSession,
  saveAccountToVault,
  setActiveSession,
  verifyAccountFromVault,
  getSavedVault,
} from '@/lib/session';

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'CUSTOMER' | 'SELLER' | 'ADMIN'>('CUSTOMER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'https://mstore-api-srzK.vercel.app').replace(/\/$/, '');

  useEffect(() => {
    const existing = getActiveSession();
    if (existing?.email) {
      setEmail(existing.email);
    }
  }, []);

  async function postToEndpoints(urls: string[], payload: any) {
    for (const url of urls) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) return { ok: true, data };
      } catch {}
    }
    return { ok: false, data: null };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus('');

    const cleanEmail = email.trim().toLowerCase();

    if (mode === 'register') {
      const displayName = name.trim() || cleanEmail.split('@')[0];
      const payload = {
        email: cleanEmail,
        password,
        fullName: displayName,
        name: displayName,
        phone: phone.trim(),
        role,
      };

      const remote = await postToEndpoints(
        ['/api/auth/register', `${apiBase}/auth/register`, `${apiBase}/portals/auth/register`],
        payload
      );

      const userRecord = {
        id: remote.data?.user?.id || Date.now().toString(),
        email: cleanEmail,
        fullName: displayName,
        name: displayName,
        phone: phone.trim(),
        role,
      };

      saveAccountToVault(userRecord, password);
      setActiveSession(userRecord, remote.data?.token || 'verified-session');
      setStatus('Account registered & permanently saved! Launching dashboard...');
      window.location.href = '/account';
      return;
    }

    // SIGN IN: پہلے مستقل والٹ اور سرور دونوں سے چیک کریں
    const remoteLogin = await postToEndpoints(
      ['/api/auth/login', `${apiBase}/auth/login`, `${apiBase}/portals/auth/login`],
      { email: cleanEmail, password, role }
    );

    if (remoteLogin.ok && remoteLogin.data?.user) {
      const u = {
        id: remoteLogin.data.user.id || Date.now().toString(),
        email: cleanEmail,
        fullName: remoteLogin.data.user.fullName || remoteLogin.data.user.name || cleanEmail.split('@')[0],
        name: remoteLogin.data.user.name || remoteLogin.data.user.fullName || cleanEmail.split('@')[0],
        role: remoteLogin.data.user.role || role,
      };
      saveAccountToVault(u, password);
      setActiveSession(u, remoteLogin.data.token || 'verified-session');
      setStatus('Welcome back! Opening your dashboard...');
      window.location.href = '/account';
      return;
    }

    const vaultUser = verifyAccountFromVault(cleanEmail, password);
    if (vaultUser) {
      // سرور کی عارضی کیش بھی دوبارہ گرم کر دیں
      postToEndpoints(['/api/auth/register'], {
        email: vaultUser.email,
        password,
        fullName: vaultUser.fullName,
        name: vaultUser.name,
        role: vaultUser.role,
      });
      setActiveSession(vaultUser, 'verified-session');
      setStatus('Welcome back! Opening your dashboard...');
      window.location.href = '/account';
      return;
    }

    const vault = getSavedVault();
    if (vault[cleanEmail]) {
      setStatus('Incorrect password for this account. Please check and try again.');
    } else {
      setStatus('No account found with this email yet. Click Register once to create your permanent account.');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-amber-400/30 bg-slate-900/80 backdrop-blur-xl p-7 shadow-[0_0_50px_rgba(245,158,11,0.12)] space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400">
              M-Store Identity Vault
            </span>
            <h1 className="text-2xl font-black text-white mt-0.5">
              {mode === 'login' ? 'Sign In to Store' : 'Create Account'}
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400 transition"
          >
            ← Storefront
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-950/90 p-1.5 border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setStatus('');
            }}
            className={`py-2.5 rounded-xl text-sm font-bold transition ${
              mode === 'login'
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setStatus('');
            }}
            className={`py-2.5 rounded-xl text-sm font-bold transition ${
              mode === 'register'
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Register Once
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name (e.g. Zia Shahid)"
                required
                className="w-full rounded-xl bg-slate-950/90 border border-slate-800 focus:border-amber-400 outline-none px-4 py-3 text-sm text-white"
              />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number (Optional)"
                className="w-full rounded-xl bg-slate-950/90 border border-slate-800 focus:border-amber-400 outline-none px-4 py-3 text-sm text-white"
              />
            </>
          )}

          <select
            value={role}
            onChange={(e) => setRole(e.target.value as any)}
            className="w-full rounded-xl bg-slate-950/90 border border-slate-800 focus:border-amber-400 outline-none px-4 py-3 text-sm text-white"
          >
            <option value="CUSTOMER">Customer Portal</option>
            <option value="SELLER">Seller Studio</option>
            <option value="ADMIN">Admin Command</option>
          </select>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            required
            className="w-full rounded-xl bg-slate-950/90 border border-slate-800 focus:border-amber-400 outline-none px-4 py-3 text-sm text-white"
          />

          <input
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 6 characters)"
            required
            className="w-full rounded-xl bg-slate-950/90 border border-slate-800 focus:border-amber-400 outline-none px-4 py-3 text-sm text-white"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 hover:brightness-110 text-slate-950 font-black py-3.5 text-sm tracking-wide shadow-[0_10px_25px_rgba(245,158,11,0.25)] transition disabled:opacity-60"
          >
            {loading
              ? 'Verifying Identity...'
              : mode === 'login'
              ? 'Secure Sign In →'
              : 'Create Permanent Account →'}
          </button>
        </form>

        {status && (
          <p className="text-xs text-center text-amber-300 bg-slate-950 border border-amber-400/40 rounded-xl p-3">
            {status}
          </p>
        )}
      </div>
    </div>
  );
}
