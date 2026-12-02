'use client';
import React, { useState } from 'react';

export default function EnterpriseAuthPortal() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<'CUSTOMER' | 'SELLER' | 'AFFILIATE' | 'ADMIN'>('CUSTOMER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://mstore-api-srzk.vercel.app/api/v1';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Verifying credentials with M Store Security Server...');
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const res = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, role }),
      });
      const data = await res.json();
      if (res.ok && (data.token || data.user)) {
        localStorage.setItem('mstore_session', JSON.stringify({ user: data.user || { name, email, role }, token: data.token || 'session-active' }));
        setStatus(`Authenticated as ${role}. Redirecting...`);
        setTimeout(() => {
          if (role === 'SELLER') window.location.href = '/seller';
          else if (role === 'ADMIN') window.location.href = '/orders-admin';
          else if (role === 'AFFILIATE') window.location.href = '/portals';
          else window.location.href = '/account';
        }, 900);
      } else {
        setStatus(data.message || 'Authentication failed. Check credentials.');
      }
    } catch {
      setStatus('Server connection error. Please retry.');
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#0F172A] border border-amber-400/30 rounded-3xl p-7 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">M Store Security Gate</span>
            <h1 className="text-2xl font-black text-white mt-0.5">{mode === 'login' ? 'Sign In to Portal' : 'Create Enterprise Account'}</h1>
          </div>
          <a href="/" className="text-xs text-slate-400 hover:text-amber-300">Home</a>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button type="button" onClick={() => setMode('login')} className={`py-2 rounded-lg text-xs font-bold transition ${mode === 'login' ? 'bg-amber-400 text-slate-950' : 'text-slate-400'}`}>Login</button>
          <button type="button" onClick={() => setMode('register')} className={`py-2 rounded-lg text-xs font-bold transition ${mode === 'register' ? 'bg-amber-400 text-slate-950' : 'text-slate-400'}`}>Register</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Account Role (RBAC)</label>
            <select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white">
              <option value="CUSTOMER">Individual / Business Customer</option>
              <option value="SELLER">Verified Marketplace Seller</option>
              <option value="AFFILIATE">Affiliate Marketing Partner</option>
              <option value="ADMIN">Marketplace Administrator</option>
            </select>
          </div>
          {mode === 'register' && (
            <>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name or Business Name" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" />
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number (e.g. 03001234567)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" />
            </>
          )}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" />
          <input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Strong Password (min 8 chars)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" />
          <button type="submit" className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-3 rounded-xl text-xs transition">
            {mode === 'login' ? 'Secure Sign In' : 'Register & Verify Account'}
          </button>
        </form>

        {status && <p className="text-xs text-center text-amber-300 bg-slate-950 border border-amber-400/20 rounded-xl p-2.5">{status}</p>}
      </div>
    </div>
  );
}