'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface SlideItem {
  label: string;
  caption: string;
  image: string;
  fallbackGradient: string;
}

interface CategoryVisualTheme {
  key: string;
  tag: string;
  title: string;
  subtitle: string;
  bannerGradient: string;
  borderGlow: string;
  accentColor: string;
  badgeClasses: string;
  slides: SlideItem[];
}

const CATEGORY_THEMES: Record<string, CategoryVisualTheme> = {
  all: {
    key: 'all',
    tag: 'Global Multi-Vendor Luxury Ecosystem',
    title: 'Shop Quality Products Across Pakistan with Cash on Delivery',
    subtitle: 'Curated international fashion, luxury watches, signature fragrances, and smart gadgets with 100% escrow buyer protection.',
    bannerGradient: 'from-[#070d1f] via-[#0b132b] to-[#111827]',
    borderGlow: 'border-amber-400/35',
    accentColor: '#fbbf24',
    badgeClasses: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
    slides: [
      {
        label: 'Global Luxury Runway',
        caption: 'International Apparel & Tailoring',
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-amber-900 via-slate-900 to-slate-950',
      },
      {
        label: 'Collector Horology',
        caption: 'Swiss-Inspired Watches & Fine Jewelry',
        image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-yellow-900 via-slate-900 to-black',
      },
      {
        label: 'Next-Gen Tech & Audio',
        caption: 'Flagship Smartphones & Wireless Gear',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-sky-900 via-slate-900 to-slate-950',
      },
    ],
  },
  electronics: {
    key: 'electronics',
    tag: 'Electronics & Smart Gadgets • Futuristic Tech Lab',
    title: 'Next-Generation Smartphones, Laptops & Smart Gadgets',
    subtitle: 'Precision-engineered wireless audio, flagship devices, and ultra-fast smart hardware in a dark electric-blue atmosphere.',
    bannerGradient: 'from-[#040c1e] via-[#081b38] to-[#0a1124]',
    borderGlow: 'border-sky-400/45',
    accentColor: '#38bdf8',
    badgeClasses: 'border-sky-400/50 bg-sky-500/15 text-sky-200',
    slides: [
      {
        label: 'Flagship Tech Studio',
        caption: 'Latest Smartphones, Laptops & Tablets',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-cyan-950 via-blue-950 to-slate-950',
      },
      {
        label: 'Acoustic Precision',
        caption: 'Noise-Canceling Wireless Audio',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-sky-950 via-indigo-950 to-slate-950',
      },
      {
        label: 'Smart Wearables',
        caption: 'Connected Ecosystem & Pro Gear',
        image: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-blue-950 via-slate-900 to-black',
      },
    ],
  },
  men: {
    key: 'men',
    tag: 'Men’s Fashion & Apparel • Editorial Runway',
    title: 'Refined Tailoring & Luxury Menswear Silhouettes',
    subtitle: 'Structured overcoats, contemporary suiting, and international menswear designed for timeless authority.',
    bannerGradient: 'from-[#090d1a] via-[#111936] to-[#080c18]',
    borderGlow: 'border-indigo-400/40',
    accentColor: '#818cf8',
    badgeClasses: 'border-indigo-400/50 bg-indigo-500/15 text-indigo-200',
    slides: [
      {
        label: 'Executive Tailoring',
        caption: 'Structured Coats & Formal Cuts',
        image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-indigo-950 via-slate-900 to-black',
      },
      {
        label: 'Modern Outerwear',
        caption: 'Layered Seasonal Essentials',
        image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-slate-800 via-slate-950 to-black',
      },
      {
        label: 'Editorial Menswear',
        caption: 'Minimalist Luxury Wardrobe',
        image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-blue-950 via-slate-950 to-black',
      },
    ],
  },
  women: {
    key: 'women',
    tag: 'Women’s Fashion & Couture • Haute Editorial',
    title: 'Haute Couture & Statement Elegance for Women',
    subtitle: 'Luminous fabrics, refined drapes, and international couture pieces crafted for unforgettable presence.',
    bannerGradient: 'from-[#160818] via-[#260d29] to-[#0c0714]',
    borderGlow: 'border-rose-400/40',
    accentColor: '#fb7185',
    badgeClasses: 'border-rose-400/50 bg-rose-500/15 text-rose-200',
    slides: [
      {
        label: 'Couture Atelier',
        caption: 'Evening & Festive Silhouettes',
        image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-rose-950 via-purple-950 to-slate-950',
      },
      {
        label: 'Silk & Drape',
        caption: 'Contemporary Luxury Edit',
        image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-pink-950 via-slate-900 to-black',
      },
      {
        label: 'Designer Accessories',
        caption: 'Signature Handbags & Styling',
        image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-fuchsia-950 via-slate-950 to-black',
      },
    ],
  },
  luxury: {
    key: 'luxury',
    tag: 'Watches & Fine Accessories • Black & Gold Spotlight',
    title: 'Timeless Prestige in Luxury Watches & Fine Jewelry',
    subtitle: 'Sapphire chronographs, 18K gold accents, and collector timepieces presented under black-and-gold studio spotlights.',
    bannerGradient: 'from-[#090806] via-[#1c1508] to-[#050505]',
    borderGlow: 'border-amber-400/55',
    accentColor: '#fbbf24',
    badgeClasses: 'border-amber-300/55 bg-amber-400/15 text-amber-100',
    slides: [
      {
        label: 'Automatic Chronographs',
        caption: 'Sapphire Crystal & Precision Movement',
        image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-amber-950 via-stone-900 to-black',
      },
      {
        label: 'Heirloom Jewelry',
        caption: 'Radiant Gold & Diamond Craft',
        image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-yellow-950 via-neutral-900 to-black',
      },
      {
        label: 'Collector Vault',
        caption: 'Limited Edition Dress Watches',
        image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-amber-900 via-black to-stone-950',
      },
    ],
  },
  shoes: {
    key: 'shoes',
    tag: 'Sports, Sneakers & Performance Footwear • Athletic Vault',
    title: 'Dynamic Performance in Branded Sneakers & Sports Gear',
    subtitle: 'Responsive air cushioning, athletic engineering, and iconic street silhouettes built for peak motion.',
    bannerGradient: 'from-[#051412] via-[#092622] to-[#060d14]',
    borderGlow: 'border-emerald-400/45',
    accentColor: '#34d399',
    badgeClasses: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
    slides: [
      {
        label: 'Velocity Runners',
        caption: 'Featherlight Cushioned Soles',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-emerald-950 via-teal-950 to-slate-950',
      },
      {
        label: 'Limited Street Vault',
        caption: 'Iconic Low-Top & Court Editions',
        image: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-teal-950 via-slate-900 to-black',
      },
      {
        label: 'Athletic Training',
        caption: 'High-Grip Performance Gear',
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-green-950 via-slate-950 to-black',
      },
    ],
  },
  groceries: {
    key: 'groceries',
    tag: 'Home, Living & Fresh Groceries • Lifestyle & Pantry',
    title: 'Modern Living Interiors & Fresh Daily Essentials',
    subtitle: 'Elegant home decor, kitchen craftsmanship, and vibrant farm-fresh pantry staples delivered to your doorstep.',
    bannerGradient: 'from-[#08140d] via-[#102618] to-[#070d12]',
    borderGlow: 'border-lime-400/40',
    accentColor: '#a3e635',
    badgeClasses: 'border-lime-400/50 bg-lime-500/15 text-lime-200',
    slides: [
      {
        label: 'Organic Fresh Pantry',
        caption: 'Colorful Daily Groceries & Staples',
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-lime-950 via-emerald-950 to-slate-950',
      },
      {
        label: 'Modern Interior & Home',
        caption: 'Contemporary Living & Lifestyle',
        image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-green-950 via-slate-900 to-black',
      },
      {
        label: 'Express Doorstep Basket',
        caption: 'Same-Day Household Replenishment',
        image: 'https://images.unsplash.com/photo-1506617420156-8e4536971650?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-emerald-950 via-slate-950 to-black',
      },
    ],
  },
  perfumes: {
    key: 'perfumes',
    tag: 'Beauty, Fragrances & Personal Care • Botanical Atelier',
    title: 'Signature Oud Fragrances & Luminous Beauty Care',
    subtitle: 'Artisanal Eau de Parfum elixirs, botanical serums, and clean luxury beauty curated for lasting elegance.',
    bannerGradient: 'from-[#12081f] via-[#210f38] to-[#080714]',
    borderGlow: 'border-purple-400/45',
    accentColor: '#c084fc',
    badgeClasses: 'border-purple-400/50 bg-purple-500/15 text-purple-200',
    slides: [
      {
        label: 'Royal Oud Elixirs',
        caption: 'Long-Lasting Signature Parfums',
        image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-purple-950 via-indigo-950 to-slate-950',
      },
      {
        label: 'Luminous Skincare',
        caption: 'Botanical Serums & Cosmetics',
        image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-fuchsia-950 via-slate-900 to-black',
      },
      {
        label: 'Velvet Musk Collection',
        caption: 'Fine Fragrance Atelier',
        image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-violet-950 via-slate-950 to-black',
      },
    ],
  },
};

export function resolveCategoryVisualTheme(raw?: string): CategoryVisualTheme {
  const s = String(raw || '').toLowerCase();
  if (s.includes('perfume') || s.includes('beauty') || s.includes('fragrance') || s.includes('personal') || s.includes('care')) return CATEGORY_THEMES.perfumes;
  if (s.includes('lux') || s.includes('watch') || s.includes('jewel') || s.includes('accessor')) return CATEGORY_THEMES.luxury;
  if (s.includes('shoe') || s.includes('sport') || s.includes('sneaker') || s.includes('foot')) return CATEGORY_THEMES.shoes;
  if (s.includes('men') && !s.includes('women')) return CATEGORY_THEMES.men;
  if (s.includes('women') || s.includes('couture') || s.includes('fashion')) return CATEGORY_THEMES.women;
  if (s.includes('elect') || s.includes('gadget') || s.includes('smart') || s.includes('tech')) return CATEGORY_THEMES.electronics;
  if (s.includes('groc') || s.includes('home') || s.includes('living') || s.includes('daily') || s.includes('essential')) return CATEGORY_THEMES.groceries;
  return CATEGORY_THEMES.all;
}

export function SitewideCategoryBackdrop() {
  return null;
}

export function CategoryHeroBanner({ categoryName }: { categoryName?: string }) {
  const theme = resolveCategoryVisualTheme(categoryName);
  const [slideIdx, setSlideIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const [adminOverride, setAdminOverride] = useState<{ title?: string; subtitle?: string; image?: string } | null>(null);

  useEffect(() => {
    setSlideIdx(0);
    try {
      const saved = window.localStorage.getItem('mstore_admin_category_banners');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed[theme.key]) {
          setAdminOverride(parsed[theme.key]);
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    setAdminOverride(null);
  }, [theme.key]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const interval = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % theme.slides.length);
    }, 3600);
    return () => window.clearInterval(interval);
  }, [theme.slides.length]);

  const activeSlide = theme.slides[slideIdx] || theme.slides[0];
  const displayImage = adminOverride?.image || activeSlide.image;
  const displayTitle = adminOverride?.title || theme.title;
  const displaySubtitle = adminOverride?.subtitle || theme.subtitle;
  const hasImageError = Boolean(imgFailed[displayImage]);

  return (
    <div
      key={`hero-${theme.key}`}
      className={`relative w-full overflow-hidden rounded-3xl border ${theme.borderGlow} bg-gradient-to-br ${theme.bannerGradient} p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-all duration-500`}
    >
      {/* Subtle Ambient Background Image */}
      {!hasImageError && (
        <img
          src={displayImage}
          alt={activeSlide.label}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed((prev) => ({ ...prev, [displayImage]: true }))}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 transition-opacity duration-700"
        />
      )}

      {/* Decorative Geometric Accent */}
      <svg
        viewBox="0 0 600 260"
        className="pointer-events-none absolute right-0 top-0 h-full w-full opacity-25"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <circle cx="485" cy="130" r="125" fill="none" stroke={theme.accentColor} strokeWidth="1.2" strokeDasharray="6 6" />
        <circle cx="485" cy="130" r="85" fill="none" stroke={theme.accentColor} strokeWidth="0.9" strokeOpacity="0.6" />
      </svg>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
        <div className="max-w-2xl space-y-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-bold tracking-wide ${theme.badgeClasses}`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            {theme.tag}
          </span>

          <h1 className="text-2xl sm:text-4xl lg:text-[38px] font-black leading-tight tracking-tight text-white">
            {displayTitle}
          </h1>

          <p className="max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
            {displaySubtitle}
          </p>
        </div>

        {/* 3D Perspective Category Showcase Carousel */}
        <div className="shrink-0 w-full lg:w-96 rounded-2xl border border-white/15 bg-slate-950/90 p-3 shadow-2xl transition-transform duration-300 hover:scale-[1.01]">
          <div className={`relative h-48 w-full overflow-hidden rounded-xl bg-gradient-to-br ${activeSlide.fallbackGradient}`}>
            {!hasImageError ? (
              <img
                key={displayImage}
                src={displayImage}
                alt={activeSlide.label}
                loading="lazy"
                decoding="async"
                onError={() => setImgFailed((prev) => ({ ...prev, [displayImage]: true }))}
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                <span className="text-2xl font-black text-amber-300">M✦STORE</span>
                <span className="mt-1 text-xs font-bold text-white">{activeSlide.label}</span>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-3">
              <div className="text-xs font-black text-white">{activeSlide.label}</div>
              <div className="text-[11px] text-slate-300">{activeSlide.caption}</div>
            </div>

            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev - 1 + theme.slides.length) % theme.slides.length)}
              aria-label="Previous slide"
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/85 px-2.5 py-1 text-xs font-bold text-white hover:bg-amber-400 hover:text-slate-950 transition"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev + 1) % theme.slides.length)}
              aria-label="Next slide"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/85 px-2.5 py-1 text-xs font-bold text-white hover:bg-amber-400 hover:text-slate-950 transition"
            >
              ›
            </button>
          </div>

          <div className="mt-2.5 flex items-center justify-between px-1">
            <span className="text-[11px] font-bold text-slate-300 truncate">
              {categoryName && categoryName.trim() ? categoryName : 'All Categories'}
            </span>
            <div className="flex items-center gap-1.5">
              {theme.slides.map((s, idx) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={s.label}
                  className={`h-2 rounded-full transition-all ${
                    slideIdx === idx ? 'w-5 bg-amber-400' : 'w-2 bg-slate-600 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LuxuryMarketplaceFooter() {
  const [openSection, setOpenSection] = useState<string | null>('portal');
  const [currency, setCurrency] = useState('PKR (Rs)');
  const [language, setLanguage] = useState('English');

  const toggleSection = (key: string) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  return (
    <footer className="relative z-10 mt-16 border-t border-amber-400/30 bg-[#040711] text-slate-300">
      {/* Prominent Highlighted M STORE MARKETPLACE PORTAL Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12">
        <div className="relative overflow-hidden rounded-3xl border border-amber-400/45 bg-gradient-to-r from-[#090f24] via-[#101935] to-[#080d1d] p-6 sm:p-8 lg:p-10 shadow-[0_20px_50px_rgba(212,175,55,0.14)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-400/15 px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.2em] text-amber-300">
                Global Vendor &amp; Partner Ecosystem
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                M STORE MARKETPLACE PORTAL
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Launch your global storefront, manage inventory &amp; payouts, or earn commissions through our verified Affiliate Partner Network.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/seller"
                className="rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 px-6 py-3.5 text-xs sm:text-sm font-black text-slate-950 shadow-lg hover:brightness-110 transition"
              >
                Become a Seller →
              </Link>
              <Link
                href="/affiliate"
                className="rounded-2xl border border-amber-400/55 bg-slate-950/90 px-6 py-3.5 text-xs sm:text-sm font-bold text-amber-200 hover:bg-amber-400 hover:text-slate-950 transition"
              >
                Become an Affiliate
              </Link>
            </div>
          </div>

          {/* 9 Direct Marketplace Portal Quick-Access Links */}
          <div className="mt-7 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs font-bold">
            <Link href="/seller" className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition">
              • Become a Seller
            </Link>
            <Link href="/seller" className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition">
              • Seller Registration
            </Link>
            <Link href="/seller" className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition">
              • Seller Dashboard
            </Link>
            <Link href="/store" className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition">
              • Vendor Marketplace
            </Link>
            <Link href="/affiliate" className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition">
              • Affiliate Program
            </Link>
            <Link href="/affiliate" className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition">
              • Become an Affiliate
            </Link>
            <Link href="/affiliate" className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition">
              • Affiliate Dashboard
            </Link>
            <Link href="/finance" className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition">
              • Track Affiliate Earnings
            </Link>
            <Link href="/about?section=partnerships" className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 transition sm:col-span-2 lg:col-span-1">
              • Partner With Us
            </Link>
          </div>
        </div>
      </div>

      {/* 5-Column International Luxury Footer (Responsive Mobile Accordion + Desktop Grid) */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* COLUMN 1 — M STORE */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-200 via-amber-400 to-yellow-600 font-black text-slate-950 shadow-lg">
                M✦
              </span>
              <div>
                <div className="text-lg font-black tracking-[0.15em] text-white">
                  M<span className="text-amber-400 mx-0.5">✦</span>STORE
                </div>
                <div className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-amber-300">
                  Luxury Global Marketplace
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              International luxury &amp; multi-vendor technology marketplace delivering verified fashion, watches, fragrances, electronics, and daily essentials across Pakistan and worldwide.
            </p>
            <div className="space-y-1 text-xs text-slate-300">
              <p className="font-bold text-white">Founder &amp; Owner: Zia Shahid (ضیاء شاہد)</p>
              <p className="text-slate-400">Locations: Jhang &amp; Lahore, Pakistan</p>
              <p>
                <a href="tel:+923472310484" className="text-amber-300 hover:underline">+92 347 2310484</a>
                {' • '}
                <a href="tel:+923306393992" className="text-amber-300 hover:underline">+92 330 6393992</a>
              </p>
              <p>
                <a href="mailto:ziashahid78654@gmail.com" className="text-amber-300 hover:underline">ziashahid78654@gmail.com</a>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
              <span className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">SSL Encrypted</span>
              <span className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-amber-300">Escrow Verified</span>
            </div>
          </div>

          {/* COLUMN 2 — SHOP */}
          <div className="border-t border-slate-800/80 pt-4 lg:border-0 lg:pt-0">
            <button
              type="button"
              onClick={() => toggleSection('shop')}
              className="flex w-full items-center justify-between text-left text-xs font-black uppercase tracking-[0.2em] text-amber-400 lg:cursor-default"
            >
              <span>SHOP</span>
              <span className="lg:hidden text-base">{openSection === 'shop' ? '−' : '+'}</span>
            </button>
            <ul className={`mt-3 space-y-2 text-xs text-slate-300 ${openSection === 'shop' ? 'block' : 'hidden lg:block'}`}>
              <li><Link href="/#featured" className="hover:text-amber-300 transition">All Categories</Link></li>
              <li><Link href="/#featured" className="hover:text-amber-300 transition">Electronics</Link></li>
              <li><Link href="/#featured" className="hover:text-amber-300 transition">Fashion</Link></li>
              <li><Link href="/#featured" className="hover:text-amber-300 transition">Home &amp; Living</Link></li>
              <li><Link href="/#featured" className="hover:text-amber-300 transition">Beauty</Link></li>
              <li><Link href="/#featured" className="hover:text-amber-300 transition">Watches</Link></li>
              <li><Link href="/#featured" className="hover:text-amber-300 transition">Sports</Link></li>
              <li><Link href="/#featured" className="hover:text-amber-300 transition">New Arrivals</Link></li>
              <li><Link href="/#featured" className="hover:text-amber-300 transition">Best Sellers</Link></li>
            </ul>
          </div>

          {/* COLUMN 3 — CUSTOMER SERVICE */}
          <div className="border-t border-slate-800/80 pt-4 lg:border-0 lg:pt-0">
            <button
              type="button"
              onClick={() => toggleSection('service')}
              className="flex w-full items-center justify-between text-left text-xs font-black uppercase tracking-[0.2em] text-amber-400 lg:cursor-default"
            >
              <span>CUSTOMER SERVICE</span>
              <span className="lg:hidden text-base">{openSection === 'service' ? '−' : '+'}</span>
            </button>
            <ul className={`mt-3 space-y-2 text-xs text-slate-300 ${openSection === 'service' ? 'block' : 'hidden lg:block'}`}>
              <li><Link href="/support" className="hover:text-amber-300 transition">Contact Us</Link></li>
              <li><Link href="/support" className="hover:text-amber-300 transition">Help Center</Link></li>
              <li><Link href="/about?section=faqs" className="hover:text-amber-300 transition">FAQs</Link></li>
              <li><Link href="/track" className="hover:text-amber-300 transition">Order Tracking</Link></li>
              <li><Link href="/about?section=returns" className="hover:text-amber-300 transition">Returns and Refunds</Link></li>
              <li><Link href="/about?section=shipping" className="hover:text-amber-300 transition">Shipping Information</Link></li>
              <li><Link href="/policies" className="hover:text-amber-300 transition">Privacy Policy</Link></li>
              <li><Link href="/policies" className="hover:text-amber-300 transition">Terms and Conditions</Link></li>
            </ul>
          </div>

          {/* COLUMN 4 — MARKETPLACE PORTAL */}
          <div className="border-t border-slate-800/80 pt-4 lg:border-0 lg:pt-0">
            <button
              type="button"
              onClick={() => toggleSection('portal')}
              className="flex w-full items-center justify-between text-left text-xs font-black uppercase tracking-[0.2em] text-amber-400 lg:cursor-default"
            >
              <span>MARKETPLACE PORTAL</span>
              <span className="lg:hidden text-base">{openSection === 'portal' ? '−' : '+'}</span>
            </button>
            <ul className={`mt-3 space-y-2 text-xs text-slate-300 ${openSection === 'portal' ? 'block' : 'hidden lg:block'}`}>
              <li><Link href="/seller" className="hover:text-amber-300 transition">Become a Seller</Link></li>
              <li><Link href="/login" className="hover:text-amber-300 transition">Seller Login</Link></li>
              <li><Link href="/seller" className="hover:text-amber-300 transition">Seller Dashboard</Link></li>
              <li><Link href="/affiliate" className="hover:text-amber-300 transition">Affiliate Program</Link></li>
              <li><Link href="/login" className="hover:text-amber-300 transition">Affiliate Login</Link></li>
              <li><Link href="/about?section=partnerships" className="hover:text-amber-300 transition">Partner Registration</Link></li>
            </ul>
          </div>

          {/* COLUMN 5 — COMPANY */}
          <div className="border-t border-slate-800/80 pt-4 lg:border-0 lg:pt-0">
            <button
              type="button"
              onClick={() => toggleSection('company')}
              className="flex w-full items-center justify-between text-left text-xs font-black uppercase tracking-[0.2em] text-amber-400 lg:cursor-default"
            >
              <span>COMPANY</span>
              <span className="lg:hidden text-base">{openSection === 'company' ? '−' : '+'}</span>
            </button>
            <ul className={`mt-3 space-y-2 text-xs text-slate-300 ${openSection === 'company' ? 'block' : 'hidden lg:block'}`}>
              <li><Link href="/about?section=about" className="hover:text-amber-300 transition">About M Store</Link></li>
              <li><Link href="/about?section=story" className="hover:text-amber-300 transition">Our Story</Link></li>
              <li><Link href="/about?section=careers" className="hover:text-amber-300 transition">Careers</Link></li>
              <li><Link href="/about?section=blog" className="hover:text-amber-300 transition">Blog</Link></li>
              <li><Link href="/about?section=press" className="hover:text-amber-300 transition">Press</Link></li>
              <li><Link href="/about?section=partnerships" className="hover:text-amber-300 transition">Business Partnerships</Link></li>
            </ul>
          </div>
        </div>

        {/* Premium Bottom Bar: Copyright, Supported Payment Icons, Country/Currency & Language Selectors, Privacy & Legal */}
        <div className="mt-12 pt-6 border-t border-slate-800/90 space-y-4">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            {/* Supported Payment Methods */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="text-slate-400 mr-1">Supported Payments:</span>
              <span className="rounded-lg border border-amber-400/35 bg-slate-900 px-3 py-1 text-amber-200">Cash on Delivery (COD)</span>
              <span className="rounded-lg border border-white/15 bg-slate-900 px-3 py-1 text-slate-200">Raast / Bank Escrow</span>
              <span className="rounded-lg border border-white/15 bg-slate-900 px-3 py-1 text-slate-200">JazzCash / EasyPaisa</span>
              <span className="rounded-lg border border-white/15 bg-slate-900 px-3 py-1 text-slate-200">Visa / Mastercard</span>
            </div>

            {/* Country/Currency & Language Selectors */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5">
                <span className="text-slate-400">Region / Currency:</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  aria-label="Country and currency selector"
                  className="bg-transparent font-bold text-amber-300 focus:outline-none"
                >
                  <option value="PKR (Rs)" className="bg-slate-950">Pakistan • PKR (Rs)</option>
                  <option value="USD ($)" className="bg-slate-950">Global • USD ($)</option>
                  <option value="AED" className="bg-slate-950">UAE • AED</option>
                  <option value="GBP (£)" className="bg-slate-950">UK • GBP (£)</option>
                </select>
              </label>

              <label className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5">
                <span className="text-slate-400">Language:</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  aria-label="Language selector"
                  className="bg-transparent font-bold text-white focus:outline-none"
                >
                  <option value="English" className="bg-slate-950">English</option>
                  <option value="اردو" className="bg-slate-950">اردو (Urdu)</option>
                </select>
              </label>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 pt-2">
            <p>
              © 2026 <span className="font-bold text-white">M✦STORE</span> — Owned &amp; Created by{' '}
              <span className="font-bold text-amber-300">Zia Shahid</span> (Jhang &amp; Lahore, Pakistan). All Rights Reserved.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold">
              <Link href="/policies" className="hover:text-amber-300 transition">Privacy Settings</Link>
              <Link href="/policies" className="hover:text-amber-300 transition">Privacy Policy</Link>
              <Link href="/policies" className="hover:text-amber-300 transition">Terms &amp; Legal</Link>
              <Link href="/system-health" className="hover:text-amber-300 transition">System Status</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

