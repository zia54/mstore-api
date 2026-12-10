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
    <footer className="mt-16 border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div>
            <div className="text-base font-black tracking-wider text-white">M✦STORE</div>
            <p className="mt-2 text-slate-400">
              Owned &amp; Created by <span className="font-bold text-amber-300">Zia Shahid</span> • Locations: Jhang &amp; Lahore, Pakistan
            </p>
          </div>
          <div>
            <div className="font-bold text-amber-400 uppercase tracking-wider">Contact</div>
            <p className="mt-2 text-slate-300">+92 347 2310484 | +92 330 6393992</p>
            <p className="mt-1 text-slate-300">ziashahid78654@gmail.com</p>
          </div>
          <div>
            <div className="font-bold text-amber-400 uppercase tracking-wider">Portals</div>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link href="/" className="hover:text-amber-300">Home</Link>
              <Link href="/login" className="hover:text-amber-300">Login</Link>
              <Link href="/account" className="hover:text-amber-300">Dashboard</Link>
              <Link href="/seller" className="hover:text-amber-300">Seller</Link>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-4 border-t border-slate-800/80 text-center text-[11px] text-slate-500">
          © 2026 M✦STORE — Zia Shahid. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
