'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  getActiveSession,
  getSavedVault,
  saveAccountToVault,
  setActiveSession,
  verifyAccountFromVault,
} from '@/lib/session';

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'CUSTOMER' | 'SELLER' | 'ADMIN'>('CUSTOMER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
    const cleanPhone = phone.trim();

    if (mode === 'register') {
      if (password.length < 6) {
        setStatus('Password must be at least 6 characters.');
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setStatus('Passwords do not match! Please re-enter the exact same password in both fields.');
        setLoading(false);
        return;
      }

      const displayName = name.trim() || cleanEmail.split('@')[0];
      const payload = {
        email: cleanEmail,
        password,
        fullName: displayName,
        name: displayName,
        phone: cleanPhone,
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
        phone: cleanPhone,
        role,
      };

      saveAccountToVault(userRecord, password);
      setActiveSession(userRecord, remote.data?.token || 'mstore-persistent-session');
      setStatus('Account created & signed in! Opening storefront...');
      window.location.href = '/';
      return;
    }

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
      setActiveSession(u, remoteLogin.data.token || 'mstore-persistent-session');
      setStatus('Signed in! Opening storefront...');
      window.location.href = '/';
      return;
    }

    const vaultUser = verifyAccountFromVault(cleanEmail, password);
    if (vaultUser) {
      postToEndpoints(['/api/auth/register'], {
        email: vaultUser.email,
        password,
        fullName: vaultUser.fullName,
        name: vaultUser.name,
        role: vaultUser.role,
      });
      setActiveSession(vaultUser, 'mstore-persistent-session');
      setStatus('Signed in! Opening storefront...');
      window.location.href = '/';
      return;
    }

    const vault = getSavedVault();
    if (vault[cleanEmail]) {
      setStatus('Incorrect password. Please check your password and try again.');
    } else {
      setStatus('No account found with this email. Switch to Register to create a new account.');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.16),_rgba(2,6,23,1)_70%)] text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-amber-400/35 bg-slate-900/85 backdrop-blur-2xl p-7 shadow-[0_24px_80px_rgba(0,0,0,0.75)] space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-amber-400">
              M Store Account
            </span>
            <h1 className="text-2xl font-black text-white mt-0.5">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-1.5 text-xs font-bold text-amber-300 hover:border-amber-400 transition"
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
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                required
                className="w-full rounded-xl bg-slate-950/90 border border-slate-800 focus:border-amber-400 outline-none px-4 py-3 text-sm text-white"
              />
              <input
                type="tel"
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
            <option value="CUSTOMER">Customer</option>
            <option value="SELLER">Seller</option>
            <option value="ADMIN">Admin</option>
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
            placeholder="Password (min 6 chars)"
            required
            className="w-full rounded-xl bg-slate-950/90 border border-slate-800 focus:border-amber-400 outline-none px-4 py-3 text-sm text-white"
          />

          {mode === 'register' && (
            <input
              type="password"
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password (Re-enter Password)"
              required
              className="w-full rounded-xl bg-slate-950/90 border border-slate-800 focus:border-amber-400 outline-none px-4 py-3 text-sm text-white"
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 hover:brightness-110 text-slate-950 font-black py-3.5 text-sm shadow-[0_10px_25px_rgba(245,158,11,0.28)] transition disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In →'
              : 'Create Account & Sign In →'}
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
