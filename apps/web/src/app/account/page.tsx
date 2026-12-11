'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  city: string;
  street: string;
}

interface ReturnRequest {
  id: string;
  orderId: string;
  reason: string;
  status: string;
  createdAt: string;
}

export default function CustomerAccountPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'addresses' | 'wishlist' | 'returns'>('overview');
  const [userName, setUserName] = useState('Zia Shahid');
  const [userEmail, setUserEmail] = useState('ziashahid78654@gmail.com');
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([
    {
      id: 'addr-1',
      label: 'Primary Residence',
      fullName: 'Zia Shahid',
      phone: '+92 347 2310484',
      city: 'Jhang, Punjab, Pakistan',
      street: 'Main Satellite Town Commercial Avenue',
    },
    {
      id: 'addr-2',
      label: 'Lahore Regional Hub',
      fullName: 'Zia Shahid',
      phone: '+92 330 6393992',
      city: 'Lahore, Punjab, Pakistan',
      street: 'Gulberg III Executive Block',
    },
  ]);

  const [newLabel, setNewLabel] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const [returnOrderId, setReturnOrderId] = useState('');
  const [returnReason, setReturnReason] = useState('Size / Variant Exchange');
  const [returnsList, setReturnsList] = useState<ReturnRequest[]>([]);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const sess = JSON.parse(window.localStorage.getItem('mstore_session') || 'null');
      if (sess?.name) setUserName(sess.name);
      if (sess?.email) setUserEmail(sess.email);

      const savedW = JSON.parse(window.localStorage.getItem('mstore_wishlist') || '[]');
      if (Array.isArray(savedW)) setWishlistIds(savedW);

      const savedAddr = JSON.parse(window.localStorage.getItem('mstore_addresses') || 'null');
      if (Array.isArray(savedAddr) && savedAddr.length > 0) setAddresses(savedAddr);

      const savedRet = JSON.parse(window.localStorage.getItem('mstore_returns') || '[]');
      if (Array.isArray(savedRet)) setReturnsList(savedRet);
    } catch {}
  }, []);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3200);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCity.trim() || !newStreet.trim()) return;
    const item: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: newLabel.trim() || 'Delivery Address',
      fullName: userName,
      phone: newPhone.trim() || '+92 347 2310484',
      city: newCity.trim(),
      street: newStreet.trim(),
    };
    const updated = [item, ...addresses];
    setAddresses(updated);
    window.localStorage.setItem('mstore_addresses', JSON.stringify(updated));
    setNewLabel('');
    setNewCity('');
    setNewStreet('');
    setNewPhone('');
    flash('New delivery address saved securely.');
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnOrderId.trim()) return;
    const req: ReturnRequest = {
      id: `RET-${Math.floor(10000 + Math.random() * 90000)}`,
      orderId: returnOrderId.trim(),
      reason: returnReason,
      status: 'Escrow Review In Progress',
      createdAt: new Date().toLocaleDateString(),
    };
    const updated = [req, ...returnsList];
    setReturnsList(updated);
    window.localStorage.setItem('mstore_returns', JSON.stringify(updated));
    setReturnOrderId('');
    flash(`Return & Refund ticket ${req.id} created.`);
  };

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      <FuturisticHeader wishlistCount={wishlistIds.length} />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="m2027-glass rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#F5D061]">
              VIP Member &amp; Escrow Protected Account
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white">{userName}</h1>
            <p className="text-xs text-slate-300">{userEmail} • Verified M STORE Customer</p>
          </div>
          <div className="flex flex-wrap gap-2.5 text-xs font-bold">
            <Link href="/track" className="rounded-xl bg-[#F5D061] px-4 py-2.5 font-black text-slate-950">
              Track Live Order
            </Link>
            <Link href="/checkout" className="rounded-xl border border-white/15 bg-slate-900 px-4 py-2.5 text-white hover:border-amber-400">
              View Bag &amp; Checkout
            </Link>
          </div>
        </div>

        {notice && (
          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-xs font-bold text-emerald-200">
            ✓ {notice}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3 text-xs font-bold">
          {[
            { id: 'overview', label: 'Account Overview' },
            { id: 'addresses', label: `Saved Addresses (${addresses.length})` },
            { id: 'wishlist', label: `Saved Wishlist (${wishlistIds.length})` },
            { id: 'returns', label: `Returns & Refunds (${returnsList.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`rounded-xl px-4 py-2.5 transition ${
                activeTab === t.id
                  ? 'bg-[#F5D061] text-slate-950 font-black'
                  : 'bg-slate-900/80 text-slate-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="m2027-card rounded-2xl p-6 space-y-2">
              <div className="text-xs font-bold uppercase text-slate-400">Saved Addresses</div>
              <div className="text-3xl font-black text-white">{addresses.length}</div>
              <p className="text-xs text-slate-400">Ready for 1-click express checkout</p>
            </div>
            <div className="m2027-card rounded-2xl p-6 space-y-2">
              <div className="text-xs font-bold uppercase text-slate-400">Wishlist Items</div>
              <div className="text-3xl font-black text-[#F5D061]">{wishlistIds.length}</div>
              <p className="text-xs text-slate-400">Tracked for price drops &amp; restocks</p>
            </div>
            <div className="m2027-card rounded-2xl p-6 space-y-2">
              <div className="text-xs font-bold uppercase text-slate-400">Escrow Buyer Shield</div>
              <div className="text-3xl font-black text-emerald-300">100% Active</div>
              <p className="text-xs text-slate-400">7-day verified return guarantee</p>
            </div>
          </div>
        )}

        {activeTab === 'addresses' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="text-lg font-black text-white">Your Saved Delivery Locations</h2>
              {addresses.map((a) => (
                <div key={a.id} className="m2027-card rounded-2xl p-5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-[#F5D061] uppercase">{a.label}</span>
                    <span className="text-slate-400">{a.phone}</span>
                  </div>
                  <div className="font-bold text-white">{a.fullName}</div>
                  <div className="text-slate-300">{a.street}</div>
                  <div className="text-slate-400">{a.city}</div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddAddress} className="m2027-glass rounded-3xl p-6 space-y-4 text-xs">
              <h3 className="text-base font-black text-white">Add New International / Domestic Address</h3>
              <input
                type="text"
                placeholder="Address Label (e.g. Home, Office)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
              />
              <input
                type="text"
                required
                placeholder="City, Province / State, Country"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
              />
              <input
                type="text"
                required
                placeholder="Complete Street Address"
                value={newStreet}
                onChange={(e) => setNewStreet(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
              />
              <input
                type="text"
                placeholder="Contact Phone (+92 ...)"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
              />
              <button type="submit" className="w-full rounded-2xl bg-[#F5D061] py-3 font-black text-slate-950">
                Save Delivery Address
              </button>
            </form>
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div className="m2027-glass rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-black text-white">Saved Wishlist Products</h2>
            {wishlistIds.length === 0 ? (
              <p className="text-xs text-slate-400">
                No items saved yet. Click the heart icon (♡) on any product card to save it here.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {wishlistIds.map((id) => (
                  <div key={id} className="m2027-card rounded-2xl p-4 flex items-center justify-between text-xs">
                    <span className="font-bold text-white">Product ID: {id}</span>
                    <Link href={`/store/product/${encodeURIComponent(id)}`} className="rounded-lg bg-[#F5D061] px-3 py-1.5 font-black text-slate-950">
                      Open Item
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'returns' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form onSubmit={handleReturnSubmit} className="m2027-glass rounded-3xl p-6 space-y-4 text-xs">
              <h2 className="text-base font-black text-white">Request Return or Escrow Refund</h2>
              <input
                type="text"
                required
                placeholder="Enter Order ID (e.g. ORD-2027-8841)"
                value={returnOrderId}
                onChange={(e) => setReturnOrderId(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
              />
              <select
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
              >
                <option value="Size / Variant Exchange">Size / Variant Exchange</option>
                <option value="Damaged in Transit">Damaged in Transit</option>
                <option value="Item Not As Described">Item Not As Described</option>
                <option value="Full Escrow Refund Request">Full Escrow Refund Request</option>
              </select>
              <button type="submit" className="w-full rounded-2xl bg-[#F5D061] py-3 font-black text-slate-950">
                Submit Return Request
              </button>
            </form>

            <div className="space-y-3">
              <h3 className="text-base font-black text-white">Active Return Tickets</h3>
              {returnsList.length === 0 ? (
                <p className="text-xs text-slate-400">No active return or refund requests.</p>
              ) : (
                returnsList.map((r) => (
                  <div key={r.id} className="m2027-card rounded-2xl p-4 text-xs space-y-1">
                    <div className="flex justify-between font-black text-[#F5D061]">
                      <span>{r.id}</span>
                      <span>{r.status}</span>
                    </div>
                    <div className="text-white">Order: {r.orderId}</div>
                    <div className="text-slate-400">Reason: {r.reason} • {r.createdAt}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      <LuxuryMarketplaceFooter />
    </div>
  );
}
