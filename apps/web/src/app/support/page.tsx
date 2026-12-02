'use client';
import React, { useState } from 'react';

export default function CustomerSupportDisputePortal() {
  const [orderId, setOrderId] = useState('');
  const [issueType, setIssueType] = useState('Return & Refund Request');
  const [details, setDetails] = useState('');
  const [ticketId, setTicketId] = useState('');

  const submitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    setTicketId(`TKT-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest">24/7 Buyer & Seller Protection</span>
            <h1 className="text-2xl font-black text-white">Support, Returns & Dispute Resolution Center</h1>
          </div>
          <a href="/" className="bg-slate-800 hover:bg-slate-700 text-xs font-bold px-4 py-2 rounded-xl">Back to Store</a>
        </div>

        <form onSubmit={submitTicket} className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4">
          <input required value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="Order Number (e.g. ORD-2026-8841)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" />
          <select value={issueType} onChange={(e) => setIssueType(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white">
            <option>Return & Refund Request (7-Day Guarantee)</option>
            <option>Exchange Size / Color Variant</option>
            <option>Payment / Escrow Dispute</option>
            <option>Seller Verification & Account Help</option>
          </select>
          <textarea required rows={4} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Describe your issue or return reason..." className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" />
          <button type="submit" className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-6 py-3 rounded-xl">Create Support Ticket</button>
          {ticketId && <p className="text-xs text-emerald-400 font-bold">Ticket Created: {ticketId} — Assigned to M Store Dispute Resolution Team.</p>}
        </form>
      </div>
    </div>
  );
}