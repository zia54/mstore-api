'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';

export default function LoginPage() {
  const loginUser = useStore((s: any) => s.loginUser);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'https://mstore-api-srzK.vercel.app').replace(/\/$/, '');

  function persistAuthSession(data: any) {
    const cleanEmail = email.trim().toLowerCase();
    const resolvedUser = data?.user || {
      id: data?.id || Date.now().toString(),
      email: cleanEmail,
      fullName: name.trim() || cleanEmail.split('@')[0] || 'Customer',
      name: name.trim() || cleanEmail.split('@')[0] || 'Customer',
      role: data?.role || role || 'CUSTOMER',
    };
    const resolvedToken = data?.accessToken || data?.token || 'session-active';

    if (typeof loginUser === 'function') {
      try {
        loginUser(resolvedUser, resolvedToken);
      } catch {}
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('mstore_user', JSON.stringify(resolvedUser));
        localStorage.setItem('mstore_token', resolvedToken);
      } catch {}
      const payload = encodeURIComponent(
        JSON.stringify({ user: resolvedUser, token: resolvedToken })
      );
      document.cookie = `mstore_auth=${payload}; path=/; max-age=604800; SameSite=Lax`;
    }
  }

  async function tryAuthEndpoints(urls: string[], bodyPayload: any) {
    let lastRes: Response | null = null;
    let lastData: any = {};

    for (const url of urls) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          return { ok: true, data };
        }
        lastRes = res;
        lastData = data;
        if (res.status !== 404) {
          break;
        }
      } catch {}
    }

    return {
      ok: false,
      message:
        lastData?.message ||
        (lastRes ? `Authentication failed (${lastRes.status})` : 'Unable to reach authentication server.'),
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus('');

    const cleanEmail = email.trim().toLowerCase();
    const urls =
      mode === 'login'
        ? [`${apiBase}/auth/login`, `${apiBase}/portals/auth/login`, '/api/auth/login']
        : [`${apiBase}/auth/register`, `${apiBase}/portals/auth/register`, '/api/auth/register'];

    const bodyPayload =
      mode === 'login'
        ? { email: cleanEmail, password, role }
        : {
            email: cleanEmail,
            password,
            fullName: name.trim() || cleanEmail.split('@')[0],
            name: name.trim() || cleanEmail.split('@')[0],
            phone: phone.trim(),
            role,
          };

    const result = await tryAuthEndpoints(urls, bodyPayload);

    if (!result.ok) {
      setStatus(Array.isArray(result.message) ? result.message.join(', ') : String(result.message));
      setLoading(false);
      return;
    }

    persistAuthSession(result.data);
    setStatus('Account verified! Opening your dashboard...');
    window.location.href = '/account';
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">
            {mode === 'login' ? 'Secure Sign In' : 'Register & Verify Account'}
          </h1>
          <Link href="/" className="text-sm text-amber-400 hover:underline">
            Storefront
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-950 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setStatus('');
            }}
            className={`py-2 rounded-lg text-sm font-semibold ${
              mode === 'login' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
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
            className={`py-2 rounded-lg text-sm font-semibold ${
              mode === 'register' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                required
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-white"
              />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number (Optional)"
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-white"
              />
            </>
          )}

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-white"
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
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-white"
          />

          <input
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Strong Password (min 6 chars)"
            required
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-white"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 transition disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Secure Sign In'
              : 'Register & Verify Account'}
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
