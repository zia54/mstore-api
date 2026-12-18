'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MSTORE_6_CATEGORIES, MSTORE_108_NEW_PRODUCTS } from '@/lib/mstore-new-catalog';

export function MStore3DLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const textClass =
    size === 'lg' ? 'text-4xl sm:text-5xl' : size === 'sm' ? 'text-lg' : 'text-2xl sm:text-3xl';
  return (
    <span className={`anim-logo-3d font-black tracking-tight ${textClass} bg-gradient-to-r from-[#F5D061] via-[#FFF1B8] to-[#C89B2B] bg-clip-text text-transparent drop-shadow-[0_4px_16px_rgba(245,208,97,0.35)]`}>
      M STORE
    </span>
  );
}

export function Futuristic3DStorefrontShowcase() {
  const [selectedSlug, setSelectedSlug] = useState<string>('all');

  const filteredProducts =
    selectedSlug === 'all'
      ? MSTORE_108_NEW_PRODUCTS.slice(0, 12)
      : MSTORE_108_NEW_PRODUCTS.filter((p) => p.categorySlug === selectedSlug);

  return (
    <section className="relative overflow-hidden bg-[#070B14] text-slate-100 py-10 sm:py-14">
      {/* Ambient Gold & Space Glow */}
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#F5D061]/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 relative z-10">
        {/* Combined 3D Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl border border-[#F5D061]/25 bg-slate-950/80 p-6 sm:p-10 shadow-2xl">
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F5D061]/40 bg-[#F5D061]/10 px-3.5 py-1 text-[11px] font-black uppercase tracking-widest text-[#F5D061]">
              Global Luxury Marketplace
            </div>
            <div>
              <MStore3DLogo size="lg" />
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
              Six Signature Worlds. One Futuristic Experience.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Explore 108 newly curated demo essentials across Perfumes, Clothing, Watches, Shoes, Electronics, and Cosmetics &amp; Makeup.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/store"
                className="mstore-btn-gold-3d rounded-2xl px-6 py-3 text-xs uppercase tracking-wider"
              >
                Shop Now
              </Link>
              <a
                href="#six-categories-3d"
                className="rounded-2xl border border-white/20 bg-slate-900/80 px-6 py-3 text-xs font-black uppercase tracking-wider text-white hover:border-[#F5D061]"
              >
                Explore Categories
              </a>
            </div>
          </div>

          {/* Orbital 6-Category Floating Collage */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {MSTORE_6_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedSlug(cat.slug)}
                className={`group rounded-2xl border border-white/15 bg-slate-900/85 p-3 text-left transition hover:border-[#F5D061] anim-${cat.animationType}`}
              >
                <div className="h-24 w-full overflow-hidden rounded-xl mb-2.5">
                  <img
                    src={cat.heroImage}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="text-[11px] font-black text-[#F5D061] truncate">{cat.name}</div>
                <div className="text-[10px] text-slate-400 truncate">18 New Items</div>
              </button>
            ))}
          </div>
        </div>

        {/* 6 Categories Filter Tabs */}
        <div id="six-categories-3d" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">Signature 6-Category Collection</h2>
              <p className="text-xs text-slate-400">Select any category to view its 18 curated sample products.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSlug('all')}
                className={`rounded-xl px-3.5 py-2 text-xs font-black transition ${
                  selectedSlug === 'all' ? 'bg-[#F5D061] text-slate-950' : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
                }`}
              >
                All Featured (12)
              </button>
              {MSTORE_6_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedSlug(cat.slug)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-black transition ${
                    selectedSlug === cat.slug ? 'bg-[#F5D061] text-slate-950' : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Futuristic 3D Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map((p) => {
              const discPct = p.sellingPrice > p.discountedPrice
                ? Math.round(((p.sellingPrice - p.discountedPrice) / p.sellingPrice) * 100)
                : 0;
              return (
                <Link
                  key={p.id}
                  href={`/store/product/${encodeURIComponent(p.id)}`}
                  className="group rounded-2xl border border-white/10 bg-slate-950/90 p-4 space-y-3 hover:border-[#F5D061] transition-all"
                >
                  <div className="relative h-48 w-full overflow-hidden rounded-xl bg-slate-900">
                    {discPct > 0 && (
                      <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-black text-white">
                        -{discPct}%
                      </span>
                    )}
                    <span className="absolute top-2.5 right-2.5 z-10 rounded-full bg-slate-950/80 border border-amber-400/40 px-2 py-0.5 text-[9px] font-bold text-amber-200">
                      DEMO
                    </span>
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#F5D061]">{p.category}</div>
                    <h3 className="text-sm font-black text-white line-clamp-1">{p.name}</h3>
                    <div className="flex items-baseline gap-2 pt-1">
                      <span className="text-sm font-black text-emerald-300">
                        PKR {Number(p.discountedPrice || p.sellingPrice).toLocaleString()}
                      </span>
                      {discPct > 0 && (
                        <span className="text-[11px] text-slate-500 line-through">
                          PKR {Number(p.sellingPrice).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="pt-1 flex items-center justify-between text-[11px] font-bold text-slate-300">
                    <span className="text-emerald-400">In Stock</span>
                    <span className="text-[#F5D061] group-hover:underline">Full Details &rarr;</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
