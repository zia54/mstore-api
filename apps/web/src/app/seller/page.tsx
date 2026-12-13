'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

interface SellerProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export default function SellerPortalPage() {

  // SELLER_SESSION_LOCK_GUARD: Verify active authenticated Seller session before rendering portal
  const [sellerAuthChecking, setSellerAuthChecking] = React.useState(true);
  const [sellerVerified, setSellerVerified] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetch('/api/auth/rbac-session', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const role = data?.user?.role;
        const status = data?.user?.status;
        if (data?.ok && ((role === 'SELLER' && status === 'active') || role === 'OWNER_ADMIN' || role === 'ADMIN')) {
          setSellerVerified(true);
        } else {
          window.location.replace('/login?role=SELLER&redirect=/seller&auth_required=1');
        }
      })
      .catch(() => {
        if (active) window.location.replace('/login?role=SELLER&redirect=/seller&auth_required=1');
      })
      .finally(() => {
        if (active) setSellerAuthChecking(false);
      });
    if (sellerAuthChecking || !sellerVerified) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center text-slate-200 text-sm font-bold">
        Verifying Seller Account Credentials...
      </div>
    );
  }

  return () => { active = false; };
  }, []);

  const [storeName, setStoreName] = useState('M STORE Premier Vendor');
  const [kycVerified, setKycVerified] = useState(true);
  const [products, setProducts] = useState<SellerProduct[]>([
    { id: 'SLR-101', name: 'Aurelius Tourbillon Sapphire Chronograph', category: 'Watches & Accessories', price: 48500, stock: 9 },
    { id: 'SLR-102', name: 'Imperial Oud & Smoked Amber Extrait', category: 'Beauty & Personal Care', price: 16500, stock: 22 },
  ]);

  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState('Electronics & Technology');
  const [pPrice, setPPrice] = useState('');
  const [pStock, setPStock] = useState('15');
  const [bannerMsg, setBannerMsg] = useState('');

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pPrice) return;
    const created: SellerProduct = {
      id: `SLR-${Math.floor(200 + Math.random() * 799)}`,
      name: pName.trim(),
      category: pCat,
      price: Number(pPrice),
      stock: Number(pStock || 10),
    };
    setProducts([created, ...products]);
    setPName('');
    setPPrice('');
    setBannerMsg(`Product "${created.name}" published to vendor catalog.`);
    window.setTimeout(() => setBannerMsg(''), 3200);
  };

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      <FuturisticHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Seller Command Header */}
        <div className="m2027-glass rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-emerald-300">
              {kycVerified ? '✓ KYC Verified International Merchant' : 'Pending Verification'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white">{storeName}</h1>
            <p className="text-xs text-slate-300">
              Manage inventory, pricing, escrow payouts, and multi-region fulfillment from one unified seller hub.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-bold">
            <Link href="/seller/orders" className="rounded-xl bg-[#F5D061] px-5 py-3 font-black text-slate-950">
              Manage Seller Orders →
            </Link>
            <Link href="/finance" className="rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-white hover:border-amber-400">
              Payout Ledger
            </Link>
          </div>
        </div>

        {bannerMsg && (
          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-xs font-bold text-emerald-200">
            ✓ {bannerMsg}
          </div>
        )}

        {/* Seller Onboarding 3-Step Guide */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="m2027-card rounded-2xl p-5 space-y-1.5">
            <div className="text-[10px] font-black uppercase text-[#F5D061]">Step 01 • Onboarding</div>
            <div className="font-black text-white text-sm">KYC &amp; Business Verification</div>
            <p className="text-slate-400">Verified CNIC/NTN &amp; IBAN/Raast payout settlement account active.</p>
          </div>
          <div className="m2027-card rounded-2xl p-5 space-y-1.5">
            <div className="text-[10px] font-black uppercase text-[#F5D061]">Step 02 • Catalog</div>
            <div className="font-black text-white text-sm">Publish Verified Listings</div>
            <p className="text-slate-400">Upload high-resolution product listings with real-time stock control.</p>
          </div>
          <div className="m2027-card rounded-2xl p-5 space-y-1.5">
            <div className="text-[10px] font-black uppercase text-[#F5D061]">Step 03 • Settlement</div>
            <div className="font-black text-white text-sm">5% Platform Fee • 95% Payout</div>
            <p className="text-slate-400">Automatic escrow release upon verified customer delivery.</p>
          </div>
        </div>

        {/* Analytics KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Gross Merchant Sales</div>
            <div className="mt-2 text-2xl font-black text-white">PKR 482,500</div>
          </div>
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Escrow Available Payout</div>
            <div className="mt-2 text-2xl font-black text-emerald-300">PKR 128,400</div>
          </div>
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Active SKU Listings</div>
            <div className="mt-2 text-2xl font-black text-[#F5D061]">{products.length}</div>
          </div>
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Commission Tier</div>
            <div className="mt-2 text-2xl font-black text-sky-300">5.0% Standard</div>
          </div>
        </div>

        {/* Add Product & Inventory Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleAddProduct} className="lg:col-span-5 m2027-glass rounded-3xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-black text-white">Create New Product Listing</h2>
            <div>
              <label className="block font-bold text-slate-300 mb-1">Store Display Name</label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-300 mb-1">Product Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Titanium Executive Smartwatch"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-300 mb-1">Department / Category</label>
              <select
                value={pCat}
                onChange={(e) => setPCat(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white"
              >
                <option value="Electronics & Technology">Electronics &amp; Technology</option>
                <option value="Fashion & Apparel">Fashion &amp; Apparel</option>
                <option value="Watches & Accessories">Watches &amp; Accessories</option>
                <option value="Home & Living">Home &amp; Living</option>
                <option value="Beauty & Personal Care">Beauty &amp; Personal Care</option>
                <option value="Sports & Fitness">Sports &amp; Fitness</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Price (PKR)</label>
                <input
                  type="number"
                  required
                  min={100}
                  placeholder="14500"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">Available Stock</label>
                <input
                  type="number"
                  min={1}
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setKycVerified((v) => !v)}
              className="w-full rounded-xl border border-white/15 bg-slate-900 py-2 text-[11px] font-bold text-slate-300"
            >
              Toggle Verification Badge Preview
            </button>
            <button type="submit" className="w-full rounded-2xl bg-[#F5D061] py-3.5 font-black text-slate-950">
              Publish Product to Marketplace
            </button>
          </form>

          <div className="lg:col-span-7 m2027-glass rounded-3xl p-6 space-y-4 overflow-x-auto">
            <h2 className="text-base font-black text-white">Active Vendor Inventory</h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#F5D061]">
                  <th className="py-2.5 pr-3">SKU</th>
                  <th className="py-2.5 px-3">Product Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Price</th>
                  <th className="py-2.5 pl-3">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {products.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-3 font-mono text-slate-400">{item.id}</td>
                    <td className="py-3 px-3 font-bold text-white">{item.name}</td>
                    <td className="py-3 px-3 text-slate-300">{item.category}</td>
                    <td className="py-3 px-3 font-black text-[#F5D061]">PKR {item.price.toLocaleString()}</td>
                    <td className="py-3 pl-3 text-emerald-300 font-bold">{item.stock} units</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <LuxuryMarketplaceFooter />
    </div>
  );
}
