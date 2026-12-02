'use client';
import React, { useState } from 'react';

export default function LogisticsWarehousePortal() {
  const [trackingNo, setTrackingNo] = useState('MS-PK-908421');
  const [courier, setCourier] = useState('TCS Express Pakistan');
  const [statusMsg, setStatusMsg] = useState('');

  const warehouses = [
    { hub: 'Lahore Central Fulfillment Hub', skuCount: 420, reserved: 38, health: 'Optimal' },
    { hub: 'Karachi Port & South Hub', skuCount: 315, reserved: 24, health: 'Optimal' },
    { hub: 'Islamabad / Rawalpindi North Hub', skuCount: 210, reserved: 19, health: 'Low Stock Alert (4 SKUs)' },
    { hub: 'Jhang Regional Dispatch Center', skuCount: 145, reserved: 12, health: 'Optimal' }
  ];

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest">Multi-Warehouse & Courier Operations</span>
            <h1 className="text-2xl font-black text-white">Inventory, Fulfillment & Logistics Portal</h1>
          </div>
          <a href="/" className="bg-slate-800 hover:bg-slate-700 text-xs font-bold px-4 py-2 rounded-xl">Back to Store</a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {warehouses.map((w) => (
            <div key={w.hub} className="bg-[#0F172A] border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white text-sm">{w.hub}</h3>
                <p className="text-xs text-slate-400 mt-1">Active SKUs: {w.skuCount} | Checkout Reserved: {w.reserved}</p>
              </div>
              <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-amber-400/15 text-amber-300">{w.health}</span>
            </div>
          ))}
        </div>

        <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-extrabold text-amber-300">Generate Airway Bill & Dispatch Shipment</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input value={trackingNo} onChange={(e) => setTrackingNo(e.target.value)} placeholder="Order / Airway Bill ID" className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" />
            <select value={courier} onChange={(e) => setCourier(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white">
              <option>TCS Express Pakistan</option>
              <option>Leopards Courier Service</option>
              <option>Trax Logistics</option>
              <option>M&P Express Logistics</option>
              <option>DHL International Express</option>
            </select>
            <button onClick={() => setStatusMsg(`Shipment ${trackingNo} dispatched via ${courier}. Customer SMS/Email tracking alert queued.`)} className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-5 py-2.5 rounded-xl">Dispatch & Print Label</button>
          </div>
          {statusMsg && <p className="text-xs text-emerald-400">{statusMsg}</p>}
        </div>
      </div>
    </div>
  );
}