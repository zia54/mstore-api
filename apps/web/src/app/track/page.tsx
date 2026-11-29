'use client';
import React, { useState } from 'react';

export default function TrackShipmentPage() {
  const [trackingId, setTrackingId] = useState('MS-ORD-884920');
  const [searched, setSearched] = useState(true);

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans">
      <header className="bg-[#0B1120] border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <h1 className="font-extrabold text-amber-400">M STORE REAL-TIME SHIPMENT & ESCROW TRACKING</h1>
        <a href="/" className="text-xs bg-slate-800 text-white px-4 py-2 rounded-lg"> | Back to Store</a>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Track Your Sealed Flagship Parcel</h2>
          <div className="flex gap-2">
            <input value={trackingId} onChange={(e) => setTrackingId(e.target.value)} placeholder="Enter Order / Tracking ID" className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white font-mono" />
            <button onClick={() => setSearched(true)} className="bg-amber-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm">Track</button>
          </div>
        </div>

        {searched && (
          <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div><p className="text-xs text-slate-400">Tracking Number</p><p className="font-mono font-bold text-amber-400">{trackingId}</p></div>
              <span className="bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-xs font-bold px-3 py-1 rounded-full">In Transit | Tamper-Proof Seal Active</span>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800"><strong className="text-emerald-400"> | Escrow Payment Verified</strong> | Funds secured in M Store Escrow Ledger.</div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800"><strong className="text-emerald-400"> | Serialized Packaging Sealed</strong> | Quality inspection passed at Flagship Hub.</div>
              <div className="p-3 bg-slate-950 rounded-xl border border-amber-400/40"><strong className="text-amber-400"> | Dispatched via Express Courier</strong> | En route to destination city.</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}