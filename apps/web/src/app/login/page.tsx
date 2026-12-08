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
  const [channel, setChannel] = useState<'SMS' | 'WHATSAPP' | 'EMAIL'>('SMS');
  const [role, setRole] = useState<'CUSTOMER' | 'SELLER' | 'ADMIN'>('CUSTOMER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'https://mstore-api-srzK.vercel.app').replace(/\/$/, '');

  useEffect(() => {
    const existing = getActiveSession();
    if (existing?.email) {
      setEmail(existing.email);
    }
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  async function handleSendOtp() {
    if (cooldown > 0) return;
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanPhone.length < 7 && !cleanEmail.includes('@')) {
      setStatus('Please enter your phone number or email address to receive the OTP.');
      return;
    }

    setLoading(true);
    setStatus('');
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone, email: cleanEmail, channel }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.otpToken) {
        setStatus(data?.message || 'Unable to send OTP right now.');
        setLoading(false);
        return;
      }
      setOtpToken(String(data.otpToken));
      setOtpSent(true);
      setOtpInput('');
      setCooldown(60);
      setStatus(data?.message || 'OTP sent. Check your messages and enter the 6-digit code.');
    } catch {
      setStatus('Network error while requesting OTP.');
    }
    setLoading(false);
  }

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
      if (!otpSent || !otpToken) {
        setStatus('Click "Send OTP" first to receive the verification code on your phone/email.');
        setLoading(false);
        return;
      }

      const verifyRes = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otpToken, code: otpInput.trim() }),
      });
      const verifyData = await verifyRes.json().catch(() => ({}));
      if (!verifyRes.ok || !verifyData?.valid) {
        setStatus(verifyData?.message || 'OTP verification failed. Enter the exact 6-digit code received.');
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
        otpVerified: true,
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
        verifiedOtp: true,
      };

      saveAccountToVault(userRecord, password);
      setActiveSession(userRecord, remote.data?.token || 'otp-verified-session');
      setStatus('Account verified & created. Opening dashboard...');
      window.location.href = '/account';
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
        verifiedOtp: true,
      };
      saveAccountToVault(u, password);
      setActiveSession(u, remoteLogin.data.token || 'verified-session');
      setStatus('Signed in. Opening dashboard...');
      window.location.href = '/account';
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
      setActiveSession(vaultUser, 'verified-session');
      setStatus('Signed in. Opening dashboard...');
      window.location.href = '/account';
      return;
    }

    const vault = getSavedVault();
    if (vault[cleanEmail]) {
      setStatus('Incorrect password. Please try again.');
    } else {
      setStatus('Account not found. Switch to Register + OTP to create an account.');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.16),_rgba(2,6,23,1)_70%)] text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-amber-400/35 bg-slate-900/85 backdrop-blur-2xl p-7 shadow-[0_24px_80px_rgba(0,0,0,0.75)] space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-amber-400">
              M Store Security
            </span>
            <h1 className="text-2xl font-black text-white mt-0.5">
              {mode === 'login' ? 'Sign In' : 'Register with OTP'}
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
            Register + OTP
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
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Mobile (0300...)"
                  required
                  className="col-span-2 rounded-xl bg-slate-950/90 border border-slate-800 focus:border-amber-400 outline-none px-4 py-3 text-sm text-white"
                />
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as any)}
                  className="rounded-xl bg-slate-950/90 border border-slate-800 focus:border-amber-400 outline-none px-2 py-3 text-xs font-bold text-amber-300"
                >
                  <option value="SMS">SMS</option>
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="EMAIL">Email</option>
                </select>
              </div>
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
            <div className="rounded-2xl border border-amber-400/40 bg-slate-950/95 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-amber-300">OTP Verification</span>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={loading || cooldown > 0}
                  className="rounded-lg border border-amber-400/60 bg-amber-500/20 px-3 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30 transition disabled:opacity-60"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : otpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Paste 6-digit OTP from message"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-amber-400 outline-none px-3.5 py-2.5 text-sm tracking-[0.25em] text-white"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 hover:brightness-110 text-slate-950 font-black py-3.5 text-sm shadow-[0_10px_25px_rgba(245,158,11,0.28)] transition disabled:opacity-60"
          >
            {loading
              ? 'Verifying...'
              : mode === 'login'
              ? 'Secure Sign In →'
              : 'Verify & Register →'}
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
