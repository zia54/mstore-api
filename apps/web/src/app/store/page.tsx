'use client';
import React, { useState } from 'react';

export default function SellerStorefrontPage() {
  const [vendor, setVendor] = useState('M Store Flagship Collection');
  const [wishlist, setWishlist] = useState<string[]>(['MS-1001']);

  const items = [
    { id: 'MS-1001', title: "Men's Winter Casual Jacket", price: 4500, rating: 4.8, stock: 18, img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80' },
    { id: 'MS-1002', title: "Women's Luxury Trench Coat", price: 5800, rating: 4.9, stock: 21, img: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80' },
    { id: 'MS-1003', title: 'Wireless Studio Headphones', price: 5500, rating: 4.7, stock: 24, img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80' },
    { id: 'MS-1004', title: 'Royal Chronograph Watch', price: 8900, rating: 4.9, stock: 12, img: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80' }
  ];

  const toggleWish = (id: string) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-gradient-to-r from-[#0F172A] via-[#1E1B11] to-[#0F172A] border border-amber-400/40 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest">Verified Official Seller Storefront</span>
            <h1 className="text-2xl font-black text-white mt-1">{vendor}</h1>
            <p className="text-xs text-slate-300 mt-1">99.2% Positive Seller Rating | 14,200+ Verified Deliveries | Escrow Protected</p>
          </div>
          <div className="flex gap-2">
            <select value={vendor} onChange={(e) => setVendor(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
              <option>M Store Flagship Collection</option>
              <option>Royal Leather & Apparel House</option>
              <option>TechPulse Global Electronics</option>
            </select>
            <a href="/" className="bg-amber-400 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-xl flex items-center">Main Marketplace</a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((p) => (
            <div key={p.id} className="bg-[#0F172A] border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between">
              <div className="relative h-48">
                <img src={p.img} alt={p.title} className="w-full h-full object-cover" />
                <button onClick={() => toggleWish(p.id)} className="absolute top-3 right-3 bg-slate-950/80 border border-amber-400/40 px-2.5 py-1 rounded-full text-xs">
                  {wishlist.includes(p.id) ? '❤️ Saved' : '🤍 Save'}
                </button>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-bold text-white text-sm">{p.title}</h3>
                <p className="text-xs text-amber-400 font-black">PKR {p.price.toLocaleString()}</p>
                <p className="text-[11px] text-slate-400">Rating {p.rating}/5 • In Stock ({p.stock})</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}