'use client';

import React from 'react';

interface CategoryThemeItem {
  key: string;
  tag: string;
  title: string;
  subtitle: string;
  highlight: string;
  orbA: string;
  orbB: string;
  borderGlow: string;
  badgeStyle: string;
  artAccent: string;
}

const THEMES: Record<string, CategoryThemeItem> = {
  all: {
    key: 'all',
    tag: 'Verified Multi-Vendor Ecosystem • Escrow Protected',
    title: 'Shop Quality Products Across Pakistan with Cash on Delivery',
    subtitle: 'Discover curated collections, trusted sellers, and fast nationwide delivery with Cash on Delivery.',
    highlight: 'Nationwide Express • Protected Checkout',
    orbA: 'bg-amber-400/25',
    orbB: 'bg-yellow-500/15',
    borderGlow: 'border-amber-400/35',
    badgeStyle: 'border-amber-400/40 bg-amber-500/10 text-amber-200',
    artAccent: '#f59e0b',
  },
  men: {
    key: 'men',
    tag: 'Menswear Runway Collection • Tailored & Modern',
    title: 'Elevate Your Signature Look with Men’s Fashion & Apparel',
    subtitle: 'Refined outerwear, sharp tailoring, and breathable everyday essentials crafted for modern style.',
    highlight: 'Runway Tailoring • Seasonal Edit',
    orbA: 'bg-sky-400/25',
    orbB: 'bg-indigo-500/20',
    borderGlow: 'border-sky-400/40',
    badgeStyle: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
    artAccent: '#38bdf8',
  },
  women: {
    key: 'women',
    tag: 'Atelier & Couture Showcase • Silk & Craftsmanship',
    title: 'Step Into Timeless Grace with Women’s Fashion & Couture',
    subtitle: 'Luminous fabrics, intricate embroidery, and contemporary silhouettes designed for every occasion.',
    highlight: 'Couture Craft • Festive & Daily Edit',
    orbA: 'bg-rose-400/25',
    orbB: 'bg-fuchsia-500/20',
    borderGlow: 'border-rose-400/40',
    badgeStyle: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
    artAccent: '#fb7185',
  },
  electronics: {
    key: 'electronics',
    tag: 'Next-Gen Tech & Smart Devices • Precision Engineered',
    title: 'Power Your Day with Electronics & Smart Gadgets',
    subtitle: 'High-clarity audio, smart wearables, and connected gear engineered for speed and reliability.',
    highlight: 'Smart Hardware • Warranty Ready',
    orbA: 'bg-cyan-400/25',
    orbB: 'bg-blue-600/20',
    borderGlow: 'border-cyan-400/40',
    badgeStyle: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
    artAccent: '#22d3ee',
  },
  shoes: {
    key: 'shoes',
    tag: 'Footwear Vault • Performance & Street Icons',
    title: 'Move With Confidence in Branded Shoes & Sneakers',
    subtitle: 'Responsive cushioning, iconic profiles, and durable traction built for all-day comfort.',
    highlight: 'Sneaker Drop • Cushioned Comfort',
    orbA: 'bg-emerald-400/25',
    orbB: 'bg-teal-500/20',
    borderGlow: 'border-emerald-400/40',
    badgeStyle: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
    artAccent: '#34d399',
  },
  groceries: {
    key: 'groceries',
    tag: 'Daily Pantry & Fresh Staples • Rapid Restock',
    title: 'Refresh Your Home With Daily Essentials & Groceries',
    subtitle: 'Trusted pantry staples, household care, and quality essentials delivered straight to your door.',
    highlight: 'Fresh Pantry • Everyday Value',
    orbA: 'bg-lime-400/25',
    orbB: 'bg-emerald-500/15',
    borderGlow: 'border-lime-400/40',
    badgeStyle: 'border-lime-400/40 bg-lime-500/15 text-lime-200',
    artAccent: '#a3e635',
  },
  luxury: {
    key: 'luxury',
    tag: 'Private Collector Edition • Timepieces & Fine Jewelry',
    title: 'Experience Lasting Prestige in Luxury Watches & Jewelry',
    subtitle: 'Precision craftsmanship, radiant finishes, and heirloom pieces curated for discerning taste.',
    highlight: 'Collector Series • Fine Finish',
    orbA: 'bg-amber-300/30',
    orbB: 'bg-yellow-500/20',
    borderGlow: 'border-amber-300/45',
    badgeStyle: 'border-amber-300/45 bg-amber-400/15 text-amber-100',
    artAccent: '#fbbf24',
  },
};

export function getHeroTheme(categoryName?: string): CategoryThemeItem {
  const s = String(categoryName || '').toLowerCase();
  if (s.includes('men') && !s.includes('women')) return THEMES.men;
  if (s.includes('women') || s.includes('couture')) return THEMES.women;
  if (s.includes('elect') || s.includes('gadget') || s.includes('smart')) return THEMES.electronics;
  if (s.includes('shoe') || s.includes('sneaker') || s.includes('branded')) return THEMES.shoes;
  if (s.includes('groc') || s.includes('daily') || s.includes('essential')) return THEMES.groceries;
  if (s.includes('lux') || s.includes('watch') || s.includes('jewel')) return THEMES.luxury;
  return THEMES.all;
}

export function CategoryHeroBackdrop({ categoryName }: { categoryName?: string }) {
  const theme = getHeroTheme(categoryName);

  return (
    <div
      key={theme.key}
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl transition-all duration-700"
      aria-hidden="true"
    >
      {/* Animated Ambient Gradient Orbs */}
      <div
        className={`absolute -top-24 -right-16 h-72 w-72 rounded-full blur-3xl animate-pulse ${theme.orbA}`}
      />
      <div
        className={`absolute -bottom-24 left-1/4 h-80 w-80 rounded-full blur-3xl animate-bounce ${theme.orbB}`}
        style={{ animationDuration: '7s' }}
      />

      {/* Editorial Vector Graphic Overlay */}
      <svg
        viewBox="0 0 800 320"
        className="absolute right-0 top-0 h-full w-full opacity-25 transition-all duration-700"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={`grad-${theme.key}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.artAccent} stopOpacity="0.45" />
            <stop offset="100%" stopColor={theme.artAccent} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <circle cx="650" cy="150" r="125" fill={`url(#grad-${theme.key})`} />
        <circle
          cx="650"
          cy="150"
          r="165"
          fill="none"
          stroke={theme.artAccent}
          strokeOpacity="0.25"
          strokeDasharray="8 8"
        />
        <path
          d="M460 270 Q580 70 770 120"
          fill="none"
          stroke={theme.artAccent}
          strokeWidth="2"
          strokeOpacity="0.35"
        />
        <rect
          x="570"
          y="75"
          width="160"
          height="150"
          rx="24"
          fill="none"
          stroke={theme.artAccent}
          strokeOpacity="0.2"
        />
      </svg>
    </div>
  );
}

export function CategoryHeroText({ categoryName }: { categoryName?: string }) {
  const theme = getHeroTheme(categoryName);

  return (
    <div key={`txt-${theme.key}`} className="space-y-3 transition-all duration-500">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-bold tracking-wide transition-all duration-500 ${theme.badgeStyle}`}
        >
          <span className="h-2 w-2 rounded-full bg-current animate-ping" />
          {theme.tag}
        </span>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-300">
          {theme.highlight}
        </span>
      </div>

      <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black leading-tight tracking-tight text-white drop-shadow-sm transition-all duration-500">
        {theme.title}
      </h1>

      <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed transition-all duration-500">
        {theme.subtitle}
      </p>
    </div>
  );
}
