'use client';
import React, { useState } from 'react';

export default function SellerCentralPage() {
  const [storeName] = useState('M Store Flagship Vendor');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Men & Women Fashion');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('25');
  const [packaging, setPackaging] = useState<'Verified Sealed Box' | 'Luxury Gift Wrap' | 'Express Tamper-Proof'>('Verified Sealed Box');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80');
  const [msg, setMsg] = useState('');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title | !price) return;
    const newProd = {
      id: `MS-${Date.now().toString().slice(-4)}`,
      title,
      category,
      price: Number(price),
      oldPrice: Math.round(Number(price) * 1.2),
      rating: 5.0,
      reviews: 1,
      vendor: storeName,
      packaging,
      stock: Number(stock),
      image,
      badge: 'Seller Verified',
    };
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('mstore_custom_catalog_v1');
      const list = saved ? JSON.parse(saved) : [];
      localStorage.setItem('mstore_custom_catalog_v1', JSON.stringify([newProd, ...list]));
    }
    setTitle('');
    setPrice('');
    setMsg('Product published directly to M Store Marketplace!');
    setTimeout(() => setMsg(''), 3500);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans">
      <header className="bg-[#0B1120] border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-extrabold text-amber-400 text-lg">M STORE SELLER CENTRAL</h1>
          <p className="text-xs text-slate-400">KYC Verified Vendor | Automated Escrow Settlements</p>
        </div>
        <div className="flex gap-3">
          <a href="/portals" className="text-xs bg-slate-800 text-amber-400 px-4 py-2 rounded-lg">7 Portals</a>
          <a href="/" className="text-xs bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg"> | View Live Store</a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-[#0F172A] border border-slate-800 p-5 rounded-2xl"><p className="text-xs text-slate-400">Total Escrow Sales</p><p className="text-xl font-black text-amber-400 mt-1">PKR 4,250,000</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-5 rounded-2xl"><p className="text-xs text-slate-400">Available Payout</p><p className="text-xl font-black text-emerald-400 mt-1">PKR 640,000</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-5 rounded-2xl"><p className="text-xs text-slate-400">Seller Rating</p><p className="text-xl font-black text-white mt-1"> | 4.9 / 5.0</p></div>
          <div className="bg-[#0F172A] border border-slate-800 p-5 rounded-2xl"><p className="text-xs text-slate-400">KYC & Tax Status</p><p className="text-sm font-bold text-emerald-400 mt-2"> | NTN & Bank Verified</p></div>
        </div>

        <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-6 max-w-2xl">
          <h2 className="text-lg font-bold text-white mb-4">List New Flagship Product</h2>
          {msg && <div className="bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs p-3 rounded-xl mb-4">{msg}</div>}
          <form onSubmit={handlePublish} className="space-y-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product Title" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white">
                <option>Men & Women Fashion</option>
                <option>Electronics & Gadgets</option>
                <option>Luxury Watches & Jewelry</option>
                <option>Sneakers & Footwear</option>
                <option>Perfumes & Cosmetics</option>
                <option>Bags & Travel Gear</option>
              </select>
              <select value={packaging} onChange={(e) => setPackaging(e.target.value as any)} className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white">
                <option value="Verified Sealed Box">Verified Sealed Box</option>
                <option value="Luxury Gift Wrap">Luxury Gift Wrap</option>
                <option value="Express Tamper-Proof">Express Tamper-Proof</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price (PKR)" className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white" />
              <input required type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Stock Quantity" className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white" />
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const r = new FileReader();
                  r.onload = () => { if (typeof r.result === 'string') setImage(r.result); };
                  r.readAsDataURL(f);
                }
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300"
            />
            <button type="submit" className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-3 rounded-xl text-sm">
              Publish Product to Marketplace
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}