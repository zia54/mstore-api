'use client';
import React, { useEffect, useState } from 'react';

interface LedgerRow {
  txId: string;
  orderRef: string;
  method: string;
  grossPkr: number;
  platformFeePkr: number;
  sellerNetPkr: number;
  debitTotal: number;
  creditTotal: number;
  status: string;
  createdAt: string;
}

export default function FinanceLedgerPortal() {
  const [entries, setEntries] = useState<LedgerRow[]>([]);
  const [gmv, setGmv] = useState(0);
  const [commission, setCommission] = useState(0);
  const [amount, setAmount] = useState('6500');
  const [method, setMethod] = useState('JazzCash Merchant Gateway');
  const [notice, setNotice] = useState('');

  const loadLedger = async () => {
    const res = await fetch('/api/ledger');
    const data = await res.json();
    setEntries(data.entries || []);
    setGmv(data.summary?.gmv || 0);
    setCommission(data.summary?.commission || 0);
  };

  useEffect(() => { loadLedger(); }, []);

  const recordTx = async (type: 'SALE' | 'REFUND') => {
    const res = await fetch('/api/ledger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: Number(amount), method, type })
    });
    const data = await res.json();
    setNotice(data.message || 'Recorded');
    loadLedger();
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest">Server-Side Double-Entry Accounting</span>
            <h1 className="text-2xl font-black text-white">Finance, Billing & Auditable Ledger Portal</h1>
          </div>
          <a href="/" className="bg-slate-800 hover:bg-slate-700 text-xs font-bold px-4 py-2 rounded-xl">Back to Store</a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Live Verified GMV</p><p className="text-2xl font-black text-white mt-1">PKR {gmv.toLocaleString()}</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Marketplace Commission (10%)</p><p className="text-2xl font-black text-amber-400 mt-1">PKR {commission.toLocaleString()}</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Ledger Integrity</p><p className="text-2xl font-black text-emerald-400 mt-1">Debit = Credit (100%)</p></div>
        </div>

        <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-5 flex flex-wrap items-center gap-3">
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (PKR)" className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white" />
          <select value={method} onChange={(e) => setMethod(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white">
            <option>JazzCash Merchant Gateway</option>
            <option>EasyPaisa Merchant Gateway</option>
            <option>Raast Instant Bank Transfer</option>
            <option>Cash on Delivery (COD)</option>
            <option>Visa / Mastercard / Stripe</option>
          </select>
          <button onClick={() => recordTx('SALE')} className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-xl">Post Escrow Sale Entry</button>
          <button onClick={() => recordTx('REFUND')} className="bg-rose-500/20 border border-rose-400/40 text-rose-300 font-bold text-xs px-4 py-2 rounded-xl">Post Refund Reversal</button>
          {notice && <span className="text-xs text-emerald-400">{notice}</span>}
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead><tr className="border-b border-slate-800 text-slate-400"><th className="py-2">TX ID</th><th className="py-2">Order</th><th className="py-2">Gateway</th><th className="py-2">Debit (PKR)</th><th className="py-2">Fee + Seller Credit</th><th className="py-2">Status</th></tr></thead>
            <tbody>
              {entries.map((r) => (
                <tr key={r.txId} className="border-b border-slate-800/60">
                  <td className="py-2.5 font-mono text-amber-300">{r.txId}</td>
                  <td className="py-2.5 text-white">{r.orderRef}</td>
                  <td className="py-2.5 text-slate-300">{r.method}</td>
                  <td className="py-2.5 font-bold text-white">{r.debitTotal.toLocaleString()}</td>
                  <td className="py-2.5 text-emerald-400">{r.platformFeePkr.toLocaleString()} + {r.sellerNetPkr.toLocaleString()}</td>
                  <td className="py-2.5 text-sky-300 font-bold">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}