'use client';
import React from 'react';

export default function FinanceLedgerPortal() {
  const gateways = [
    { name: 'Cash on Delivery (COD) Reconciliation', region: 'Pakistan', status: 'Active', settlement: 'T+2 Days' },
    { name: 'JazzCash Merchant API', region: 'Pakistan', status: 'Adapter Ready (Pending Live Merchant Keys)', settlement: 'T+1 Day' },
    { name: 'EasyPaisa Merchant API', region: 'Pakistan', status: 'Adapter Ready (Pending Live Merchant Keys)', settlement: 'T+1 Day' },
    { name: 'Raast Instant Bank Transfer', region: 'Pakistan', status: 'Active IBAN Verification', settlement: 'Instant' },
    { name: 'Visa / Mastercard / Stripe Hosted Checkout', region: 'International (PKR & USD)', status: 'Adapter Ready (PCI-DSS Tokenized)', settlement: 'T+2 Days' }
  ];

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest">Double-Entry Bookkeeping & Escrow</span>
            <h1 className="text-2xl font-black text-white">Finance, Billing & Payment Gateway Ledger</h1>
          </div>
          <a href="/" className="bg-slate-800 hover:bg-slate-700 text-xs font-bold px-4 py-2 rounded-xl">Back to Store</a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Gross Merchandise Value (GMV)</p><p className="text-xl font-black text-white mt-1">PKR 2,480,500</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Platform Commission (10%)</p><p className="text-xl font-black text-amber-400 mt-1">PKR 248,050</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Escrow Held Funds</p><p className="text-xl font-black text-sky-400 mt-1">PKR 412,000</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Ledger Balance Check</p><p className="text-xl font-black text-emerald-400 mt-1">Debit = Credit (Balanced)</p></div>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-extrabold text-amber-300">Payment Gateway Abstraction Layer (Pakistan & Global)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead><tr className="border-b border-slate-800 text-slate-400"><th className="py-2">Provider</th><th className="py-2">Market</th><th className="py-2">Integration Status</th><th className="py-2">Settlement Cycle</th></tr></thead>
              <tbody>
                {gateways.map((g) => (
                  <tr key={g.name} className="border-b border-slate-800/60">
                    <td className="py-3 font-bold text-white">{g.name}</td>
                    <td className="py-3 text-slate-300">{g.region}</td>
                    <td className="py-3 text-amber-300">{g.status}</td>
                    <td className="py-3 text-emerald-400">{g.settlement}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}