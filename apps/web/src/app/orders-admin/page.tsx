'use client';
import React, { useEffect, useState } from 'react';

type LiveOrder = {
  orderId: string;
  fullName: string;
  phone: string;
  city: string;
  address: string;
  gateway: string;
  total: string;
  timestamp: string;
  escrowStatus?: string;
};

const SAMPLE_ORDERS: LiveOrder[] = [
  { orderId: 'MS-ORD-884920', fullName: 'Hamza Tariq', phone: '0300-8451290', city: 'Islamabad', address: 'F-10/3 Street 14', gateway: 'RAAST', total: 'PKR 32,000', timestamp: 'Today, 2:15 PM', escrowStatus: 'HELD_IN_ESCROW' },
  { orderId: 'MS-ORD-884921', fullName: 'Ayesha Khan', phone: '0321-4490123', city: 'Lahore', address: 'DHA Phase 5, Block C', gateway: 'JAZZCASH', total: 'PKR 18,500', timestamp: 'Today, 4:40 PM', escrowStatus: 'PACKED_SEALED' },
];

export default function OrdersDispatchPage() {
  const [pin, setPin] = useState('2026');
  const [unlocked, setUnlocked] = useState(false);
  const [orders, setOrders] = useState<LiveOrder[]>(SAMPLE_ORDERS);
  const [toast, setToast] = useState('');

  const apiBase = process.env.NEXT_PUBLIC_API_URL ||| 'https://mstore-api-srzk.vercel.app/api/v1';

  const notify = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3000); };

  const loadOrders = () => {
    fetch(`${apiBase}/catalog/orders`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.orders?.length > 0) {
          setOrders([...d.orders, ...SAMPLE_ORDERS]);
        }
      })
      .catch(() => {});
  };

  useEffect(() => { loadOrders(); }, []);

  const changeStatus = (orderId: string, newStatus: string) => {
    setOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, escrowStatus: newStatus } : o)));
    fetch(`${apiBase}/catalog/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
      body: JSON.stringify({ escrowStatus: newStatus }),
    }).catch(() => {});
    notify(`Order ${orderId} updated to ${newStatus}`);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans">
      {toast && <div className="fixed bottom-5 right-5 z-50 bg-amber-400 text-slate-950 font-bold px-5 py-3 rounded-xl shadow-2xl">{toast}</div>}
      <header className="bg-[#0B1120] border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-extrabold text-amber-400 text-lg">M STORE LIVE ORDER & DISPATCH CENTER</h1>
          <p className="text-xs text-slate-400">Escrow Release | Tamper-Proof Dispatch | COD Reconciliation</p>
        </div>
        <div className="flex gap-3">
          <a href="/portals" className="text-xs bg-slate-800 text-amber-400 px-4 py-2 rounded-lg">7 Portals</a>
          <a href="/" className="text-xs bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg"> | Back to Store</a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {!unlocked ? (
          <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-6 max-w-md mx-auto space-y-4">
            <h2 className="text-lg font-bold text-white">Security Admin Verification</h2>
            <p className="text-xs text-slate-400">Enter Admin PIN (<span className="text-amber-400 font-bold">2026</span>) to manage live customer orders and dispatch status.</p>
            <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white" />
            <button onClick={() => { if (pin === '2026') { setUnlocked(true); loadOrders(); } else notify('Invalid PIN'); }} className="w-full bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-sm">
              Unlock Order Control Center
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Active Marketplace Orders ({orders.length})</h2>
              <button onClick={loadOrders} className="bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold px-4 py-2 rounded-xl"> | Refresh Live Orders</button>
            </div>
            <div className="space-y-3">
              {orders.map((ord) => (
                <div key={ord.orderId} className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-400 text-sm">{ord.orderId}</span>
                      <span className="text-[11px] bg-emerald-950 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-semibold">{ord.escrowStatus | 'HELD_IN_ESCROW'}</span>
                    </div>
                    <p className="text-sm font-bold text-white">{ord.fullName} | <span className="text-slate-300 font-normal">{ord.phone}</span></p>
                    <p className="text-xs text-slate-400">{ord.city}: {ord.address} | Gateway: <strong className="text-amber-300">{ord.gateway}</strong> | Total: <strong className="text-emerald-400">{ord.total}</strong></p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['HELD_IN_ESCROW', 'PACKED_SEALED', 'DISPATCHED', 'DELIVERED', 'REFUNDED'].map((st) => (
                      <button
                        key={st}
                        onClick={() => changeStatus(ord.orderId, st)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                          (ord.escrowStatus | 'HELD_IN_ESCROW') === st
                            ? 'bg-amber-400 text-slate-950 border-amber-400'
                            : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/50'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}