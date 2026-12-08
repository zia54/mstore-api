'use client';

import React from 'react';

interface CategoryThemeItem {
  key: string;
  tag: string;
  title: string;
  subtitle: string;
  highlight: string;
  gradientBg: string;
  accentHex: string;
  badgeClasses: string;
  visualBadge: string;
}

const THEMES: Record<string, CategoryThemeItem> = {
  all: {
    key: 'all',
    tag: 'Global Multi-Vendor Showcase • Escrow Protected',
    title: 'Shop Quality Products Across Pakistan with Cash on Delivery',
    subtitle: 'Explore luxury fashion, smart gadgets, fine fragrances, and curated essentials with fast delivery.',
    highlight: 'All Collections • Instant Dispatch',
    gradientBg: 'from-amber-500/20 via-slate-900/95 to-slate-950',
    accentHex: '#f59e0b',
    badgeClasses: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
    visualBadge: 'Global Marketplace Visual',
  },
  perfumes: {
    key: 'perfumes',
    tag: 'Signature Fragrances & Personal Care • Luxury Edit',
    title: 'Indulge in Captivating Perfumes & Personal Care',
    subtitle: 'Rich oud notes, botanical skincare, and refined daily rituals crafted for lasting impressions.',
    highlight: 'Aroma & Care • Botanical Luxe',
    gradientBg: 'from-violet-500/25 via-purple-950/90 to-slate-950',
    accentHex: '#c084fc',
    badgeClasses: 'border-purple-400/45 bg-purple-500/15 text-purple-200',
    visualBadge: 'Fragrance & Care Graphic',
  },
  luxury: {
    key: 'luxury',
    tag: 'Horology & Fine Jewelry • Collector Showcase',
    title: 'Timeless Prestige in Luxury Watches & Jewelry',
    subtitle: 'Precision timepieces, radiant gold accents, and heirloom craftsmanship designed to stand apart.',
    highlight: 'Fine Jewelry • Precision Timepieces',
    gradientBg: 'from-amber-400/25 via-yellow-950/90 to-slate-950',
    accentHex: '#fbbf24',
    badgeClasses: 'border-amber-300/50 bg-amber-400/15 text-amber-100',
    visualBadge: 'Luxury Watch & Jewelry Graphic',
  },
  shoes: {
    key: 'shoes',
    tag: 'Footwear Vault • Branded Shoes & Sneakers',
    title: 'Step Boldly With Branded Shoes & Sneakers',
    subtitle: 'Responsive cushioning, iconic silhouettes, and versatile footwear engineered for everyday movement.',
    highlight: 'Sneaker Drop • Cushioned Motion',
    gradientBg: 'from-emerald-500/25 via-teal-950/90 to-slate-950',
    accentHex: '#34d399',
    badgeClasses: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
    visualBadge: 'Branded Footwear Graphic',
  },
  men: {
    key: 'men',
    tag: 'Menswear & Tailored Coats • Global Runway Edit',
    title: 'Elevate Your Presence With Men’s Fashion & Apparel',
    subtitle: 'Structured coats, crisp tailoring, and refined essentials styled with international polish.',
    highlight: 'Tailored Coats • Modern Menswear',
    gradientBg: 'from-sky-500/25 via-slate-900/95 to-slate-950',
    accentHex: '#38bdf8',
    badgeClasses: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
    visualBadge: 'Menswear & Coat Graphic',
  },
  women: {
    key: 'women',
    tag: 'Couture & Editorial Fashion • Silk & Grace',
    title: 'Discover Statement Style in Women’s Fashion & Couture',
    subtitle: 'Luminous textures, graceful cuts, and contemporary pieces curated for standout elegance.',
    highlight: 'Couture Edit • Radiant Style',
    gradientBg: 'from-rose-500/25 via-pink-950/90 to-slate-950',
    accentHex: '#fb7185',
    badgeClasses: 'border-rose-400/45 bg-rose-500/15 text-rose-200',
    visualBadge: 'Couture & Fashion Graphic',
  },
  electronics: {
    key: 'electronics',
    tag: 'Smart Tech & Precision Gear • Next-Gen Innovation',
    title: 'Upgrade Your World With Electronics & Smart Gadgets',
    subtitle: 'Sleek audio, smart devices, and high-performance electronics built for speed and clarity.',
    highlight: 'Smart Tech • Modern Innovation',
    gradientBg: 'from-cyan-500/25 via-blue-950/90 to-slate-950',
    accentHex: '#22d3ee',
    badgeClasses: 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200',
    visualBadge: 'Smart Tech Graphic',
  },
  groceries: {
    key: 'groceries',
    tag: 'Home Essentials & Pantry • Everyday Quality',
    title: 'Refresh Every Space With Daily Essentials & Groceries',
    subtitle: 'Trusted household staples, kitchen essentials, and dependable quality delivered to your door.',
    highlight: 'Daily Staples • Home Comfort',
    gradientBg: 'from-lime-500/20 via-emerald-950/90 to-slate-950',
    accentHex: '#a3e635',
    badgeClasses: 'border-lime-400/45 bg-lime-500/15 text-lime-200',
    visualBadge: 'Home & Essentials Graphic',
  },
};

export function resolveHeroTheme(raw?: string): CategoryThemeItem {
  const s = String(raw || '').toLowerCase();
  if (s.includes('perfume') || s.includes('fragrance') || s.includes('personal') || s.includes('care')) {
    return THEMES.perfumes;
  }
  if (s.includes('lux') || s.includes('watch') || s.includes('jewel')) {
    return THEMES.luxury;
  }
  if (s.includes('shoe') || s.includes('sneaker') || s.includes('foot')) {
    return THEMES.shoes;
  }
  if (s.includes('men') && !s.includes('women')) {
    return THEMES.men;
  }
  if (s.includes('women') || s.includes('couture')) {
    return THEMES.women;
  }
  if (s.includes('elect') || s.includes('gadget') || s.includes('smart') || s.includes('tech')) {
    return THEMES.electronics;
  }
  if (s.includes('groc') || s.includes('daily') || s.includes('essential') || s.includes('home')) {
    return THEMES.groceries;
  }
  return THEMES.all;
}

export function CategoryHeroBanner({ categoryName }: { categoryName?: string }) {
  const theme = resolveHeroTheme(categoryName);

  return (
    <div
      key={theme.key}
      className={`relative overflow-hidden rounded-3xl border ${theme.badgeClasses.split(' ')[0]} bg-gradient-to-br ${theme.gradientBg} p-6 sm:p-8 lg:p-10 shadow-2xl transition-all duration-500 will-change-transform`}
    >
      {/* Decorative Editorial SVG Graphic on Right */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-1/2 opacity-35 transition-opacity duration-500" aria-hidden="true">
        <svg viewBox="0 0 500 280" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id={`glow-${theme.key}`} cx="65%" cy="45%" r="55%">
              <stop offset="0%" stopColor={theme.accentHex} stopOpacity="0.55" />
              <stop offset="100%" stopColor={theme.accentHex} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="330" cy="130" r="145" fill={`url(#glow-${theme.key})`} />
          <circle
            cx="330"
            cy="130"
            r="105"
            fill="none"
            stroke={theme.accentHex}
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          <rect
            x="245"
            y="55"
            width="170"
            height="150"
            rx="28"
            fill="none"
            stroke={theme.accentHex}
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />
          <path
            d="M140 230 Q270 70 460 150"
            fill="none"
            stroke={theme.accentHex}
            strokeWidth="2"
            strokeOpacity="0.4"
          />
        </svg>
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-bold tracking-wide ${theme.badgeClasses}`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
              {theme.tag}
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-200">
              {theme.highlight}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black leading-tight tracking-tight text-white">
            {theme.title}
          </h1>

          <p className="max-w-2xl text-sm sm:text-base text-slate-200/90 leading-relaxed">
            {theme.subtitle}
          </p>
        </div>

        <div className="shrink-0 self-start lg:self-center rounded-2xl border border-white/15 bg-slate-950/65 px-4 py-3 text-right backdrop-blur-sm">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Active Collection
          </div>
          <div className="text-sm font-extrabold text-white mt-0.5">
            {categoryName && categoryName.trim() ? categoryName : 'All Categories'}
          </div>
          <div className="text-[11px] font-semibold mt-1" style={{ color: theme.accentHex }}>
            {theme.visualBadge}
          </div>
        </div>
      </div>
    </div>
  );
}
