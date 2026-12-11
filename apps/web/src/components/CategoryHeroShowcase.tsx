'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { MStoreBrandLogo } from './MStoreBrandLogo';

export interface CategoryConfig {
  id: string;
  name: string;
  tag: string;
  headline: string;
  subtitle: string;
  gradient: string;
  accent: string;
  image: string;
  itemCount: string;
}

export const ALL_12_CATEGORIES: CategoryConfig[] = [
  {
    id: 'electronics',
    name: 'Electronics & Technology',
    tag: 'Next-Gen Tech & Flagship Hardware',
    headline: 'Precision Smartphones, Laptops & Acoustic Engineering',
    subtitle: 'Discover flagship devices, studio wireless audio, and futuristic smart hardware with verified warranty.',
    gradient: 'from-[#040d21] via-[#0a2147] to-[#060c1c]',
    accent: '#38bdf8',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80',
    itemCount: '2,400+ Items',
  },
  {
    id: 'fashion',
    name: 'Fashion & Apparel',
    tag: 'International Editorial Runway',
    headline: 'Haute Couture & Architectural Tailoring for Every Season',
    subtitle: 'Curated luxury menswear, womenswear, and statement silhouettes crafted from fine international textiles.',
    gradient: 'from-[#14081c] via-[#261036] to-[#090714]',
    accent: '#f472b6',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=80',
    itemCount: '3,800+ Items',
  },
  {
    id: 'watches',
    name: 'Watches & Accessories',
    tag: 'Horology & Collector Vault',
    headline: 'Sapphire Chronographs & Bespoke Luxury Accessories',
    subtitle: 'Automatic mechanical timepieces, leather goods, and heirloom accessories under black-and-gold spotlights.',
    gradient: 'from-[#0a0805] via-[#1f1708] to-[#05060a]',
    accent: '#f5d061',
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1000&q=80',
    itemCount: '950+ Items',
  },
  {
    id: 'home',
    name: 'Home & Living',
    tag: 'Modern Architectural Interiors',
    headline: 'Elevated Living Spaces, Lighting & Designer Decor',
    subtitle: 'Transform contemporary homes with minimalist furniture, smart ambient lighting, and artisan tableware.',
    gradient: 'from-[#08121a] via-[#122638] to-[#060b14]',
    accent: '#60a5fa',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80',
    itemCount: '1,900+ Items',
  },
  {
    id: 'beauty',
    name: 'Beauty & Personal Care',
    tag: 'Botanical & Fragrance Atelier',
    headline: 'Signature Oud Elixirs & Luminous Skincare Rituals',
    subtitle: 'Artisanal Eau de Parfum collections, serums, and dermatologist-approved luxury personal care.',
    gradient: 'from-[#160921] via-[#2b1240] to-[#090614]',
    accent: '#c084fc',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=80',
    itemCount: '1,650+ Items',
  },
  {
    id: 'sports',
    name: 'Sports & Fitness',
    tag: 'High-Velocity Athletic Engineering',
    headline: 'Performance Footwear, Training Gear & Pro Equipment',
    subtitle: 'Engineered sneakers, recovery tech, and athletic essentials built for endurance and speed.',
    gradient: 'from-[#041412] via-[#092924] to-[#050d14]',
    accent: '#34d399',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80',
    itemCount: '1,420+ Items',
  },
  {
    id: 'automotive',
    name: 'Automotive',
    tag: 'Smart Mobility & Cockpit Tech',
    headline: 'Precision Car Electronics, Detailing & Touring Gear',
    subtitle: '4K dashcams, intelligent tire telemetry, leather care kits, and executive automotive upgrades.',
    gradient: 'from-[#0b0d14] via-[#1b2234] to-[#06080f]',
    accent: '#94a3b8',
    image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=80',
    itemCount: '780+ Items',
  },
  {
    id: 'jewelry',
    name: 'Jewelry',
    tag: 'Fine Gemstones & Precious Metals',
    headline: 'Radiant Gold, Platinum & Contemporary Fine Jewelry',
    subtitle: 'Certified necklaces, rings, and bespoke statement pieces crafted with timeless brilliance.',
    gradient: 'from-[#140e05] via-[#291d0a] to-[#07070c]',
    accent: '#fbbf24',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80',
    itemCount: '840+ Items',
  },
  {
    id: 'gaming',
    name: 'Gaming',
    tag: 'Esports & Next-Gen Simulation',
    headline: 'Ultra-Low-Latency Peripherals, Consoles & Pro Rigs',
    subtitle: 'Mechanical keyboards, spatial gaming headsets, and high-refresh-rate esports gear.',
    gradient: 'from-[#09081f] via-[#171447] to-[#050714]',
    accent: '#818cf8',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1000&q=80',
    itemCount: '1,120+ Items',
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle',
    tag: 'Curated Global Living',
    headline: 'Travel Luggage, Executive Desk & Everyday Carry',
    subtitle: 'Aerospace-grade cabin luggage, fountain pens, and refined everyday essentials.',
    gradient: 'from-[#09101d] via-[#13213b] to-[#060a14]',
    accent: '#f5d061',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80',
    itemCount: '1,300+ Items',
  },
  {
    id: 'books',
    name: 'Books & Education',
    tag: 'Knowledge, Strategy & Research',
    headline: 'Executive Editions, Finance, AI & Collector Hardcovers',
    subtitle: 'Curated business strategy, quantitative finance, technology, and design publications.',
    gradient: 'from-[#0d111a] via-[#1c2538] to-[#060912]',
    accent: '#cbd5e1',
    image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=80',
    itemCount: '2,100+ Items',
  },
  {
    id: 'grocery',
    name: 'Food & Grocery',
    tag: 'Gourmet Pantry & Daily Fresh',
    headline: 'Artisanal Pantry Staples, Organic Honey & Daily Essentials',
    subtitle: 'Farm-fresh produce, specialty teas, imported gourmet foods, and rapid doorstep delivery.',
    gradient: 'from-[#06140c] via-[#0e2919] to-[#050d0a]',
    accent: '#4ade80',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80',
    itemCount: '3,200+ Items',
  },
];

export function resolveCategoryConfig(raw?: string): CategoryConfig | null {
  const s = String(raw || '').toLowerCase().trim();
  if (!s || s === 'all' || s === 'all categories') return null;
  return (
    ALL_12_CATEGORIES.find(
      (c) =>
        c.id === s ||
        c.name.toLowerCase() === s ||
        c.name.toLowerCase().includes(s) ||
        s.includes(c.id)
    ) || null
  );
}

export function SitewideCategoryBackdrop() {
  return null;
}

export function CategoryHeroBanner({ categoryName }: { categoryName?: string }) {
  const cfg = resolveCategoryConfig(categoryName);
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    setImgErr(false);
  }, [categoryName]);

  if (!cfg) return null;

  return (
    <div
      key={cfg.id}
      className={`relative overflow-hidden rounded-3xl border border-amber-400/35 bg-gradient-to-r ${cfg.gradient} p-6 sm:p-8 lg:p-10 shadow-2xl transition-all duration-500`}
    >
      {!imgErr && (
        <img
          src={cfg.image}
          alt={cfg.name}
          loading="lazy"
          onError={() => setImgErr(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
      )}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl space-y-2.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-amber-400/15 px-3.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#F5D061]">
            {cfg.tag} • {cfg.itemCount}
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight">
            {cfg.headline}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {cfg.subtitle}
          </p>
        </div>

        <div className="shrink-0 w-full lg:w-80 h-44 overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-xl">
          {!imgErr ? (
            <img
              src={cfg.image}
              alt={cfg.name}
              loading="lazy"
              onError={() => setImgErr(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-black text-[#F5D061]">
              {cfg.name}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * COMPLETE 100% ENGLISH LUXURY FOOTER (ZERO URDU TEXT)
 */
export function LuxuryMarketplaceFooter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [country, setCountry] = useState('Pakistan');
  const [currency, setCurrency] = useState('PKR (Rs)');
  const [language, setLanguage] = useState('English');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="relative z-10 mt-20 border-t border-amber-400/25 bg-gradient-to-b from-[#060b19] via-[#040711] to-[#02040a] text-slate-300">
      {/* Prominent Marketplace Portal Callout Banner */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12">
        <div className="rounded-3xl border border-amber-400/40 bg-gradient-to-r from-[#0b132b] via-[#121e42] to-[#0a1126] p-6 sm:p-8 lg:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-400/15 px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.2em] text-[#F5D061]">
                Global Commerce Ecosystem
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                M STORE MARKETPLACE PORTAL
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Scale your brand across international markets as a verified vendor, or earn recurring commissions through our performance-tracked Affiliate Partner Network.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/seller"
                className="rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 px-6 py-3.5 text-xs sm:text-sm font-black text-slate-950 shadow-lg hover:brightness-110 transition"
              >
                Become a Seller →
              </Link>
              <Link
                href="/affiliate/register"
                className="rounded-2xl border border-amber-400/55 bg-slate-950/90 px-6 py-3.5 text-xs sm:text-sm font-bold text-[#F5D061] hover:bg-amber-400 hover:text-slate-950 transition"
              >
                Become an Affiliate
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main 5-Section English Footer */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* SECTION 1 — M STORE BRAND */}
          <div className="space-y-4">
            <MStoreBrandLogo variant="horizontal" theme="dark" />
            <p className="text-xs text-slate-400 leading-relaxed">
              M STORE is an international luxury and technology multi-vendor marketplace engineered for escrow-protected commerce, verified global sellers, and rapid insured delivery.
            </p>
            <div className="space-y-1 text-xs text-slate-300">
              <p className="font-bold text-white">Executive Headquarters: Jhang &amp; Lahore, Pakistan</p>
              <p>
                Support Line:{' '}
                <a href="tel:+923472310484" className="text-[#F5D061] hover:underline">
                  +92 347 2310484
                </a>
              </p>
              <p>
                Official Desk:{' '}
                <a href="mailto:ziashahid78654@gmail.com" className="text-[#F5D061] hover:underline">
                  ziashahid78654@gmail.com
                </a>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
              <span className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                256-Bit SSL
              </span>
              <span className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[#F5D061]">
                Escrow Protected
              </span>
            </div>
          </div>

          {/* SECTION 2 — EXPLORE */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#F5D061]">
              EXPLORE
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li><Link href="/#catalog" className="hover:text-[#F5D061] transition">All Products</Link></li>
              <li><Link href="/#categories" className="hover:text-[#F5D061] transition">Categories</Link></li>
              <li><Link href="/#catalog" className="hover:text-[#F5D061] transition">New Arrivals</Link></li>
              <li><Link href="/#catalog" className="hover:text-[#F5D061] transition">Best Sellers</Link></li>
              <li><Link href="/#catalog" className="hover:text-[#F5D061] transition">Featured Collections</Link></li>
              <li><Link href="/#offers" className="hover:text-[#F5D061] transition">Exclusive Offers</Link></li>
            </ul>
          </div>

          {/* SECTION 3 — CUSTOMER CARE */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#F5D061]">
              CUSTOMER CARE
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li><Link href="/support" className="hover:text-[#F5D061] transition">Contact Us</Link></li>
              <li><Link href="/support" className="hover:text-[#F5D061] transition">Help Center</Link></li>
              <li><Link href="/about?section=faqs" className="hover:text-[#F5D061] transition">FAQs</Link></li>
              <li><Link href="/about?section=shipping" className="hover:text-[#F5D061] transition">Shipping Information</Link></li>
              <li><Link href="/about?section=returns" className="hover:text-[#F5D061] transition">Returns and Refunds</Link></li>
              <li><Link href="/track" className="hover:text-[#F5D061] transition">Order Tracking</Link></li>
              <li><Link href="/policies" className="hover:text-[#F5D061] transition">Privacy Policy</Link></li>
              <li><Link href="/policies" className="hover:text-[#F5D061] transition">Terms and Conditions</Link></li>
            </ul>
          </div>

          {/* SECTION 4 — MARKETPLACE PORTAL */}
          <div className="space-y-3 rounded-2xl border border-amber-400/25 bg-slate-900/50 p-4">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#F5D061]">
              MARKETPLACE PORTAL
            </h3>
            <ul className="space-y-2.5 text-xs font-semibold text-slate-200">
              <li><Link href="/seller?mode=register" className="hover:text-[#F5D061] transition">Become a Seller</Link></li>
              <li><Link href="/seller" className="hover:text-[#F5D061] transition">Seller Login</Link></li>
              <li><Link href="/seller" className="hover:text-[#F5D061] transition">Seller Dashboard</Link></li>
              <li><Link href="/affiliate/register" className="hover:text-[#F5D061] transition">Become an Affiliate</Link></li>
              <li><Link href="/affiliate/login" className="hover:text-[#F5D061] transition">Affiliate Login</Link></li>
              <li><Link href="/affiliate" className="hover:text-[#F5D061] transition">Affiliate Dashboard</Link></li>
              <li><Link href="/about?section=partnerships" className="hover:text-[#F5D061] transition">Partner With Us</Link></li>
            </ul>
          </div>

          {/* SECTION 5 — COMPANY & NEWSLETTER */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#F5D061]">
              COMPANY
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li><Link href="/about?section=about" className="hover:text-[#F5D061] transition">About Us</Link></li>
              <li><Link href="/about?section=story" className="hover:text-[#F5D061] transition">Our Story</Link></li>
              <li><Link href="/about?section=careers" className="hover:text-[#F5D061] transition">Careers</Link></li>
              <li><Link href="/about?section=partnerships" className="hover:text-[#F5D061] transition">Business Partnerships</Link></li>
              <li><Link href="/about?section=press" className="hover:text-[#F5D061] transition">News and Updates</Link></li>
            </ul>

            <form onSubmit={handleSubscribe} className="pt-2 space-y-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                VIP Private Dispatch
              </label>
              <div className="flex overflow-hidden rounded-xl border border-white/15 bg-slate-950">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full bg-transparent px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-[#F5D061] px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 transition"
                >
                  Join
                </button>
              </div>
              {subscribed && (
                <p className="text-[11px] font-semibold text-emerald-300">
                  Subscribed to M STORE Global Releases.
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Utility, Selectors, Payment Icons & Legal Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 space-y-5">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            {/* Supported Payment Methods */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="text-slate-400 mr-1">Verified Payment Channels:</span>
              <span className="rounded-lg border border-amber-400/35 bg-slate-900 px-3 py-1 text-[#F5D061]">Cash on Delivery</span>
              <span className="rounded-lg border border-white/15 bg-slate-900 px-3 py-1 text-slate-200">Raast / Bank Transfer</span>
              <span className="rounded-lg border border-white/15 bg-slate-900 px-3 py-1 text-slate-200">JazzCash / EasyPaisa</span>
              <span className="rounded-lg border border-white/15 bg-slate-900 px-3 py-1 text-slate-200">Visa / Mastercard</span>
            </div>

            {/* Country, Currency & Language Selectors */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                aria-label="Country selector"
                className="rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 font-bold text-slate-200 focus:outline-none"
              >
                <option value="Pakistan" className="bg-slate-950">Country: Pakistan</option>
                <option value="United Arab Emirates" className="bg-slate-950">Country: UAE</option>
                <option value="United Kingdom" className="bg-slate-950">Country: UK</option>
                <option value="United States" className="bg-slate-950">Country: USA</option>
              </select>

              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                aria-label="Currency selector"
                className="rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 font-bold text-[#F5D061] focus:outline-none"
              >
                <option value="PKR (Rs)" className="bg-slate-950">Currency: PKR</option>
                <option value="USD ($)" className="bg-slate-950">Currency: USD</option>
                <option value="AED" className="bg-slate-950">Currency: AED</option>
                <option value="GBP (£)" className="bg-slate-950">Currency: GBP</option>
              </select>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Language selector"
                className="rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 font-bold text-slate-200 focus:outline-none"
              >
                <option value="English" className="bg-slate-950">Language: English</option>
                <option value="English (UK)" className="bg-slate-950">Language: English (UK)</option>
                <option value="English (US)" className="bg-slate-950">Language: English (US)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>
              © 2026–2027 <span className="font-bold text-white">M STORE</span> — Owned &amp; Operated by{' '}
              <span className="font-bold text-[#F5D061]">Zia Shahid</span>. All Rights Reserved.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold">
              <Link href="/policies" className="hover:text-[#F5D061] transition">Privacy Policy</Link>
              <Link href="/policies" className="hover:text-[#F5D061] transition">Terms of Service</Link>
              <Link href="/policies" className="hover:text-[#F5D061] transition">Cookie &amp; Escrow Governance</Link>
              <Link href="/system-health" className="hover:text-[#F5D061] transition">System Status</Link>
            </div>
          </div>
        </div>
      </div>
    
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6">
          <div className="rounded-2xl border border-amber-400/25 bg-slate-950/80 px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="font-black text-[#F5D061] tracking-wide">
              M STORE GLOBAL • Escrow Buyer Shield &amp; Verified Merchant Network
            </div>
            <div className="flex flex-wrap items-center gap-4 font-bold text-slate-300">
              <a href="/register" className="hover:text-[#F5D061] transition">Create Account</a>
              <a href="/seller" className="hover:text-[#F5D061] transition">Seller Portal</a>
              <a href="/affiliate/register" className="hover:text-[#F5D061] transition">Affiliate Program</a>
              <a href="/track" className="hover:text-[#F5D061] transition">Live Order Tracking</a>
              <a href="/account" className="hover:text-[#F5D061] transition">Returns &amp; Escrow</a>
            </div>
          </div>
        </div>
      </footer>
  );
}
