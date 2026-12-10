'use client';

import React from 'react';
import Link from 'next/link';

export function SitewideCategoryBackdrop() {
  return null;
}

export function CategoryHeroBanner({ categoryName }: { categoryName?: string }) {
  const title = categoryName && categoryName.trim() && categoryName !== 'All Categories'
    ? `${categoryName} — Curated Global Collection`
    : 'Shop Quality Products Across Pakistan with Cash on Delivery';

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-amber-400/25 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 p-6 sm:p-8 shadow-xl">
      <div className="max-w-3xl space-y-2.5">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-[11px] font-bold text-amber-300">
          Verified Multi-Vendor Ecosystem | Tamper-Proof Packaging | Escrow Protected
        </span>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
          {title}
        </h1>
        <p className="text-sm text-slate-300">
          Discover verified fashion, electronics, watches, perfumes, and daily essentials with 100% escrow buyer protection.
        </p>
      </div>
    </div>
  );
}

export function LuxuryMarketplaceFooter() {
  return (
    <footer className="relative z-10 mt-16 border-t border-amber-400/25 bg-[#040711] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-200 via-amber-400 to-yellow-600 font-black text-slate-950 shadow">
                M✦
              </span>
              <div>
                <div className="text-base font-black tracking-[0.14em] text-white">
                  M<span className="text-amber-400 mx-0.5">✦</span>STORE
                </div>
                <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-amber-300/80">
                  Luxury Global Marketplace
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              International-standard multi-vendor luxury marketplace delivering verified fashion, watches, fragrances, electronics, and daily essentials across Pakistan and worldwide.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-amber-400">
              Founder &amp; Ownership
            </h3>
            <p className="text-sm font-bold text-white">Zia Shahid (ضیاء شاہد)</p>
            <p className="text-xs text-slate-400">Founder, Creator &amp; Managing Owner — M✦STORE</p>
            <p className="text-xs text-slate-400">Locations: Jhang &amp; Lahore, Pakistan</p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-amber-400">
              Direct Contact &amp; Support
            </h3>
            <p className="text-xs text-slate-300">
              Phone / WhatsApp:{' '}
              <a href="tel:+923472310484" className="font-bold text-amber-300 hover:underline">
                +92 347 2310484
              </a>
            </p>
            <p className="text-xs text-slate-300">
              Secondary Line:{' '}
              <a href="tel:+923306393992" className="font-bold text-amber-300 hover:underline">
                +92 330 6393992
              </a>
            </p>
            <p className="text-xs text-slate-300">
              Official Email:{' '}
              <a href="mailto:ziashahid78654@gmail.com" className="font-bold text-amber-300 hover:underline">
                ziashahid78654@gmail.com
              </a>
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-amber-400">
              Marketplace Portals
            </h3>
            <div className="flex flex-col space-y-1.5 text-xs">
              <Link href="/" className="hover:text-amber-300 transition">Storefront Home</Link>
              <Link href="/login" className="hover:text-amber-300 transition">Customer Sign In / Register</Link>
              <Link href="/account" className="hover:text-amber-300 transition">Member Dashboard</Link>
              <Link href="/seller" className="hover:text-amber-300 transition">Seller Portal</Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © 2026 <span className="font-bold text-white">M✦STORE</span> — Owned &amp; Created by{' '}
            <span className="font-bold text-amber-300">Zia Shahid</span>. All Rights Reserved.
          </p>
          <p className="text-[11px] text-slate-500">
            256-Bit SSL Encrypted • 100% Escrow Buyer Protection • Cash on Delivery
          </p>
        </div>
      </div>
    </footer>
  );
}
