'use client';
import React, { useState } from 'react';

export default function LegalPoliciesHub() {
  const [tab, setTab] = useState<'privacy' | 'terms' | 'returns' | 'shipping' | 'seller' | 'affiliate'>('privacy');
  const content: Record<typeof tab, { title: string; body: string }> = {
    privacy: { title: 'Privacy & Data Protection Policy', body: 'M Store collects only essential order, delivery, and verification data. Payment credentials are tokenized via PCI-DSS compliant providers and never stored in raw form.' },
    terms: { title: 'Terms & Conditions of Use', body: 'All buyers, sellers, and affiliates agree to lawful trade, authentic product listings, and server-verified escrow settlements under Pakistani and international e-commerce laws.' },
    returns: { title: '7-Day Return & Refund Policy', body: 'Eligible items may be returned within 7 days of delivery in original condition. Refunds are credited via original payment method or M Store Escrow Wallet after inspection.' },
    shipping: { title: 'Nationwide & Global Shipping Policy', body: 'Orders across Pakistan are dispatched within 24 hours via TCS, Leopards, Trax, or M&P with real-time tracking. International orders ship via DHL Express.' },
    seller: { title: 'Multi-Vendor Seller Agreement', body: 'Verified sellers may list products across all categories. Platform commission is deducted automatically upon order delivery settlement in the double-entry ledger.' },
    affiliate: { title: 'Affiliate Partner Program Agreement', body: 'Approved affiliates earn verified commissions on completed, non-refunded orders referred via unique tracking links. Self-referrals and fraudulent traffic are strictly prohibited.' }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest">Compliance & Governance</span>
            <h1 className="text-2xl font-black text-white">M Store Policies & Legal Agreements</h1>
          </div>
          <a href="/" className="bg-slate-800 hover:bg-slate-700 text-xs font-bold px-4 py-2 rounded-xl">Back to Store</a>
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(content) as Array<typeof tab>).map((k) => (
            <button key={k} onClick={() => setTab(k)} className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize transition ${tab === k ? 'bg-amber-400 text-slate-950' : 'bg-[#0F172A] text-slate-300 border border-slate-800 hover:border-amber-400/50'}`}>
              {k} Policy
            </button>
          ))}
        </div>

        <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-amber-300">{content[tab].title}</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{content[tab].body}</p>
        </div>
      </div>
    </div>
  );
}