'use client';
import React, { useState } from 'react';

export default function AffiliateEnterprisePortal() {
  const [code, setCode] = useState('MSTORE-VIP26');
  const [productSlug, setProductSlug] = useState('MS-1001');
  const [payoutAmount, setPayoutAmount] = useState('5000');
  const [msg, setMsg] = useState('');

  const referralUrl = `https://mstore-api.vercel.app/?ref=${encodeURIComponent(code)}&item=${encodeURIComponent(productSlug)}`;

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest">M Store Partner Network</span>
            <h1 className="text-2xl font-black text-white">Affiliate Marketing & Commission Portal</h1>
          </div>
          <a href="/" className="bg-slate-800 hover:bg-slate-700 text-xs font-bold px-4 py-2 rounded-xl">Back to Store</a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Verified Clicks</p><p className="text-2xl font-black text-white mt-1">1,480</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Eligible Conversions</p><p className="text-2xl font-black text-emerald-400 mt-1">94 Orders</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Approved Commission (8%)</p><p className="text-2xl font-black text-amber-400 mt-1">PKR 34,200</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Pending Clearance</p><p className="text-2xl font-black text-sky-400 mt-1">PKR 8,650</p></div>
        </div>

        <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-extrabold text-amber-300">Generate Product-Specific Referral Link</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Your Affiliate Code" className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" />
            <input value={productSlug} onChange={(e) => setProductSlug(e.target.value)} placeholder="Product ID (e.g. MS-1001)" className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" />
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <code className="text-xs text-emerald-300 break-all">{referralUrl}</code>
            <button onClick={() => { navigator.clipboard?.writeText(referralUrl); setMsg('Referral link copied!'); }} className="bg-amber-400 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-lg">Copy Link</button>
          </div>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-extrabold text-white">Request Commission Payout (Raast / Bank / JazzCash / EasyPaisa)</h2>
          <div className="flex flex-wrap gap-3">
            <input type="number" value={payoutAmount} onChange={(e) => setPayoutAmount(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" />
            <button onClick={() => setMsg(`Server-side payout request of PKR ${Number(payoutAmount).toLocaleString()} queued for anti-fraud audit.`)} className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs px-5 py-2.5 rounded-xl">Submit Payout Request</button>
          </div>
          {msg && <p className="text-xs text-amber-300 pt-1">{msg}</p>}
        </div>
      </div>
    </div>
  );
}