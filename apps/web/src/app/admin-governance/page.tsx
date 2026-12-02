'use client';
import React, { useEffect, useState } from 'react';

interface SellerApp {
  id: string;
  businessName: string;
  ntnOrReg: string;
  city: string;
  commissionPct: number;
  status: 'PENDING_KYC' | 'APPROVED' | 'SUSPENDED';
}

interface AuditItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export default function AdminGovernancePortal() {
  const [sellers, setSellers] = useState<SellerApp[]>([]);
  const [logs, setLogs] = useState<AuditItem[]>([]);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [globalCommission, setGlobalCommission] = useState(10);
  const [statusMsg, setStatusMsg] = useState('');

  const loadData = async () => {
    const res = await fetch('/api/governance');
    const data = await res.json();
    setSellers(data.sellers || []);
    setLogs(data.auditLogs || []);
  };

  useEffect(() => { loadData(); }, []);

  const updateSeller = async (sellerId: string, status: 'APPROVED' | 'SUSPENDED') => {
    const res = await fetch('/api/governance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sellerId, status, commissionPct: globalCommission, actor: 'SUPER_ADMIN' })
    });
    const data = await res.json();
    setStatusMsg(data.message || 'Updated');
    loadData();
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest">Super Admin & RBAC Control Center</span>
            <h1 className="text-2xl font-black text-white">Marketplace Governance, Seller KYC & Audit Logs</h1>
          </div>
          <a href="/" className="bg-slate-800 hover:bg-slate-700 text-xs font-bold px-4 py-2 rounded-xl">Back to Store</a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
            <div><p className="text-xs text-slate-400">Marketplace Mode</p><p className="text-sm font-black text-emerald-400 mt-1">{maintenanceMode ? 'MAINTENANCE LOCKED' : 'LIVE PRODUCTION'}</p></div>
            <button onClick={() => setMaintenanceMode(!maintenanceMode)} className="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold">Toggle</button>
          </div>
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
            <div><p className="text-xs text-slate-400">Default Commission Rate</p><p className="text-sm font-black text-amber-400 mt-1">{globalCommission}% Per Order</p></div>
            <input type="number" min={1} max={30} value={globalCommission} onChange={(e) => setGlobalCommission(Number(e.target.value))} className="w-16 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white" />
          </div>
          <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-2xl"><p className="text-xs text-slate-400">Immutable Audit Records</p><p className="text-sm font-black text-sky-400 mt-1">{logs.length} Verified Entries</p></div>
        </div>

        <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-5 space-y-3 overflow-x-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-amber-300">Seller Applications & Business KYC Verification</h2>
            {statusMsg && <span className="text-xs text-emerald-400">{statusMsg}</span>}
          </div>
          <table className="w-full text-left text-xs">
            <thead><tr className="border-b border-slate-800 text-slate-400"><th className="py-2">Seller ID</th><th className="py-2">Business Name</th><th className="py-2">NTN / Reg</th><th className="py-2">City</th><th className="py-2">Status</th><th className="py-2">Actions</th></tr></thead>
            <tbody>
              {sellers.map((s) => (
                <tr key={s.id} className="border-b border-slate-800/60">
                  <td className="py-3 font-mono text-amber-300">{s.id}</td>
                  <td className="py-3 font-bold text-white">{s.businessName}</td>
                  <td className="py-3 text-slate-300">{s.ntnOrReg}</td>
                  <td className="py-3 text-slate-300">{s.city}</td>
                  <td className="py-3 font-bold text-sky-300">{s.status}</td>
                  <td className="py-3 flex gap-2">
                    <button onClick={() => updateSeller(s.id, 'APPROVED')} className="bg-emerald-500 text-slate-950 font-extrabold px-3 py-1 rounded-lg">Approve</button>
                    <button onClick={() => updateSeller(s.id, 'SUSPENDED')} className="bg-rose-500/20 border border-rose-400/40 text-rose-300 font-bold px-3 py-1 rounded-lg">Suspend</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-2">
          <h2 className="text-sm font-extrabold text-white">Immutable Administrative Audit Log</h2>
          <div className="space-y-1.5 text-xs">
            {logs.map((l) => (
              <div key={l.id} className="bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2 flex flex-wrap justify-between gap-2">
                <span className="font-mono text-amber-400">{l.id} [{l.actor}]</span>
                <span className="text-white font-semibold">{l.action} — {l.target}</span>
                <span className="text-slate-400">{l.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}