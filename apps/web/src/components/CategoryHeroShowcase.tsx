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
