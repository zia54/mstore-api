'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { MSTORE_6_CATEGORIES, MSTORE_108_NEW_PRODUCTS } from '@/lib/mstore-new-catalog';

export function MStore3DLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const textClass =
    size === 'lg' ? 'text-4xl sm:text-6xl' : size === 'sm' ? 'text-lg' : 'text-2xl sm:text-3xl';
  return (
    <span className={`mstore-luxury-serif tracking-[0.18em] font-semibold ${textClass} bg-gradient-to-r from-[#F3DC96] via-[#D4AF37] to-[#A67C23] bg-clip-text text-transparent`}>
      M STORE
    </span>
  );
}

export function Futuristic3DStorefrontShowcase() {
  const [liveProducts, setLiveProducts] = useState<any[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(8);
  const [quickViewProduct, setQuickViewProduct] = useState<any | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [cartNotice, setCartNotice] = useState<string>('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [heroCatIdx, setHeroCatIdx] = useState(0);
  const [heroSpinKey, setHeroSpinKey] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroCatIdx((prev) => (prev + 1) % MSTORE_6_CATEGORIES.length);
      setHeroSpinKey((k) => k + 1);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  // Dynamically sync with Admin/Seller database products so any added or removed product updates automatically
  useEffect(() => {
    let active = true;
    fetch('/api/admin/enterprise', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.products || !Array.isArray(data.products)) return;
        const activeDb = data.products.filter((p: any) => p && p.status !== 'deleted' && p.status !== 'archived');
        if (activeDb.length > 0) setLiveProducts(activeDb);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const allProducts = useMemo(() => {
    const dbMap = new Map<string, any>();
    for (const p of liveProducts) {
      dbMap.set(String(p.id || p.sku), p);
    }
    const merged: any[] = [...liveProducts];
    for (const item of MSTORE_108_NEW_PRODUCTS) {
      if (!dbMap.has(String(item.id)) && !dbMap.has(String(item.sku))) {
        merged.push(item);
      }
    }
    return merged;
  }, [liveProducts]);

  const filteredProducts = useMemo(() => {
    if (selectedSlug === 'all') {
      const buckets: Record<string, any[]> = {};
      for (const c of MSTORE_6_CATEGORIES) buckets[c.slug] = [];
      for (const p of allProducts) {
        const key = MSTORE_6_CATEGORIES.some((c) => c.slug === p.categorySlug)
          ? p.categorySlug
          : MSTORE_6_CATEGORIES[0].slug;
        buckets[key].push(p);
      }
      const mixed: any[] = [];
      const maxLen = Math.max(0, ...Object.values(buckets).map((b) => b.length));
      for (let i = 0; i < maxLen; i++) {
        for (const c of MSTORE_6_CATEGORIES) {
          if (buckets[c.slug][i]) mixed.push(buckets[c.slug][i]);
        }
      }
      return mixed;
    }
    return allProducts.filter(
      (p) =>
        String(p.categorySlug || '').toLowerCase() === selectedSlug ||
        String(p.category || '').toLowerCase().includes(selectedSlug.replace('-makeup', '').replace('-', ' '))
    );
  }, [allProducts, selectedSlug]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const heroFeatured = allProducts[0] || MSTORE_108_NEW_PRODUCTS[0];
  const activeHeroCat = MSTORE_6_CATEGORIES[heroCatIdx] || MSTORE_6_CATEGORIES[0];
  const activeHeroProduct =
    allProducts.find((p) => p.categorySlug === activeHeroCat.slug) ||
    heroFeatured;

  const openQuickView = (p: any) => {
    setQuickViewProduct(p);
    setSelectedVariant(p.colors?.[0] || p.sizes?.[0] || 'Standard');
  };

  const addToCart = (p: any, variant?: string) => {
    try {
      const existing = JSON.parse(localStorage.getItem('mstore_cart') || '[]');
      existing.push({
        id: p.id,
        sku: p.sku,
        name: p.name,
        price: Number(p.discountedPrice || p.sellingPrice || 0),
        image: p.images?.[0],
        color: variant || p.colors?.[0] || 'Standard',
        size: p.sizes?.[0] || 'Standard',
        quantity: 1,
      });
      localStorage.setItem('mstore_cart', JSON.stringify(existing));
      window.dispatchEvent(new Event('storage'));
      setCartNotice(`Added "${p.name}" to your bag.`);
      setTimeout(() => setCartNotice(''), 3000);
      setQuickViewProduct(null);
    } catch {}
  };

  const marqueeItems = [
    'PERFUMES', 'CLOTHING', 'WATCHES', 'SHOES', 'ELECTRONICS', 'COSMETICS & MAKEUP',
    'PERFUMES', 'CLOTHING', 'WATCHES', 'SHOES', 'ELECTRONICS', 'COSMETICS & MAKEUP',
  ];

  const faqs = [
    { q: 'Are all products in M STORE authenticated?', a: 'Every item listed on M STORE undergoes quality verification prior to dispatch, with full seller transparency.' },
    { q: 'How can sellers add new products with these animations?', a: 'Any product added via the Seller or Admin Portal automatically inherits the 3D hover lift, golden shimmer, and Quick View modal.' },
    { q: 'What is your delivery and return policy?', a: 'We offer insured nationwide express delivery with a 7-day hassle-free return and exchange guarantee.' },
  ];

  return (
    <div className="bg-[#0B0A08] text-[#F5F0E6] overflow-hidden">
      {cartNotice && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl border border-[#D4AF37]/50 bg-[#14120E]/95 px-5 py-3 text-xs font-bold text-[#F3DC96] shadow-2xl flex items-center gap-3">
          <span>{cartNotice}</span>
          <Link href="/cart" className="underline text-white">View Cart</Link>
        </div>
      )}

      {/* 1. VIDEO-STYLE LUXURY HERO WITH GOLDEN SMOKE & FLOATING PRODUCT */}
      <section className="relative min-h-[78vh] flex items-center border-b border-[#D4AF37]/20">
        <div className="mstore-golden-smoke pointer-events-none absolute inset-0" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10 w-full">
          <div className="lg:col-span-6 space-y-6">
            <div className="text-[11px] font-bold uppercase tracking-[0.35em] text-[#D4AF37]">
              International Luxury Marketplace
            </div>
            <h1 className="mstore-luxury-serif text-4xl sm:text-6xl font-medium tracking-wide text-[#FAF6EE] leading-[1.12]">
              M STORE &mdash;<br />
              THE ESSENCE OF<br />
              LUXURY
            </h1>
            <p className="text-sm text-[#CFC7B5] max-w-md leading-relaxed">
              Curated collections across Perfumes, Clothing, Watches, Shoes, Electronics, and Cosmetics &amp; Makeup.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#the-collection"
                className="mstore-gold-pill rounded-full px-8 py-3.5 text-xs font-black uppercase tracking-[0.18em] transition-all"
              >
                Discover the Collection
              </a>
              <Link
                href="/store"
                className="rounded-full border border-[#D4AF37]/40 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F3DC96] hover:bg-[#D4AF37]/10 transition"
              >
                Shop All
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col items-center justify-center relative min-h-[420px]">
            {/* Multi-layer Animated Golden Smoke Behind Active 3D Category */}
            <div className="mstore-smoke-a pointer-events-none absolute h-80 w-80 rounded-full" />
            <div className="mstore-smoke-b pointer-events-none absolute h-96 w-96 rounded-full" />

            {/* Floating Gold Particles */}
            <span className="mstore-gold-particle h-2 w-2 bottom-12 left-14" style={{ animationDelay: '0s' }} />
            <span className="mstore-gold-particle h-1.5 w-1.5 bottom-20 right-16" style={{ animationDelay: '1.4s' }} />
            <span className="mstore-gold-particle h-2.5 w-2.5 bottom-28 left-1/3" style={{ animationDelay: '2.8s' }} />
            <span className="mstore-gold-particle h-1.5 w-1.5 bottom-16 right-1/3" style={{ animationDelay: '3.9s' }} />

            {/* Auto-Rotating 3D 360? Stage (Cycles through ALL 6 Categories) */}
            <div
              key={heroSpinKey}
              className="mstore-bottle-3d relative rounded-3xl border border-[#D4AF37]/45 bg-gradient-to-b from-[#17130C]/92 via-[#0F0C08]/96 to-[#090806] p-4 shadow-[0_35px_100px_-20px_rgba(212,175,55,0.48)] max-w-md w-full"
              style={{ animation: 'mstoreSpin360Hero 1.15s cubic-bezier(0.22, 1, 0.36, 1) 1' }}
            >
              <div className="relative overflow-hidden rounded-2xl bg-[#090806]">
                <img
                  src={activeHeroCat.heroImage}
                  alt={activeHeroCat.name}
                  className="h-80 sm:h-96 w-full rounded-2xl object-cover brightness-95 contrast-110 transition-all duration-700"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090806] via-transparent to-[#D4AF37]/10" />
                <span className="absolute top-3 left-3 rounded-full border border-[#D4AF37]/50 bg-[#090806]/85 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-[#F3DC96]">
                  {heroCatIdx + 1} / {MSTORE_6_CATEGORIES.length} &bull; {activeHeroCat.name}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] truncate">
                    {activeHeroCat.name}
                  </div>
                  <div className="mstore-luxury-serif text-lg text-white truncate">
                    {activeHeroProduct.name}
                  </div>
                </div>
                <Link
                  href={`/store/product/${encodeURIComponent(activeHeroProduct.id)}`}
                  className="shrink-0 rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#F3DC96] hover:bg-[#D4AF37] hover:text-black transition"
                >
                  View
                </Link>
              </div>
            </div>

            {/* Interactive 6-Category Selector Dots */}
            <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2">
              {MSTORE_6_CATEGORIES.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setHeroCatIdx(idx);
                    setHeroSpinKey((k) => k + 1);
                  }}
                  className={`rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-widest border transition-all ${
                    heroCatIdx === idx
                      ? 'border-[#D4AF37] bg-[#D4AF37] text-[#090806] shadow-[0_0_16px_rgba(212,175,55,0.55)]'
                      : 'border-[#D4AF37]/30 bg-[#0D0B08]/80 text-[#E5D8B8] hover:border-[#D4AF37]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. RUNNING LUXURY GOLD MARQUEE TICKER */}
      <div className="border-y border-[#D4AF37]/25 bg-[#12100C] py-4 overflow-hidden">
        <div className="mstore-marquee-track flex items-center gap-10">
          {marqueeItems.map((label, idx) => (
            <span key={idx} className="mstore-luxury-serif text-sm sm:text-base tracking-[0.28em] text-[#E5C878] whitespace-nowrap flex items-center gap-10">
              <span>{label}</span>
              <span className="text-[#D4AF37]/70 text-xs">&#9733;</span>
            </span>
          ))}
        </div>
      </div>

      {/* 3. THE COLLECTION — 6 CATEGORIES & AUTO-ANIMATED PRODUCTS */}
      <section id="the-collection" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="mstore-luxury-serif text-3xl sm:text-4xl tracking-[0.18em] text-[#FAF6EE]">
            THE COLLECTION
          </h2>
          <p className="text-xs text-[#B8AF9C] tracking-wider uppercase">
            Six signature categories &bull; Live catalog synced with Admin &amp; Seller portals
          </p>
        </div>

        {/* Category Selector Tabs */}
        <div className="flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => { setSelectedSlug('all'); setVisibleCount(8); }}
            className={`rounded-full px-5 py-2 text-[11px] font-bold uppercase tracking-widest border transition ${
              selectedSlug === 'all'
                ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0B0A08]'
                : 'border-[#D4AF37]/25 text-[#E5D8B8] hover:border-[#D4AF37]'
            }`}
          >
            All Featured
          </button>
          {MSTORE_6_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => { setSelectedSlug(cat.slug); setVisibleCount(8); }}
              className={`rounded-full px-5 py-2 text-[11px] font-bold uppercase tracking-widest border transition ${
                selectedSlug === cat.slug
                  ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0B0A08]'
                  : 'border-[#D4AF37]/25 text-[#E5D8B8] hover:border-[#D4AF37]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Luxury Product Cards (Applies to ALL 108 & future Seller/Admin products automatically) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {displayedProducts.map((p) => {
            const catDef = MSTORE_6_CATEGORIES.find((c) => c.slug === p.categorySlug || c.name === p.category);
            const animClass = catDef ? `anim-${catDef.animationType}` : 'anim-perfumes';
            return (
              <div
                key={p.id}
                className="group rounded-2xl border border-[#D4AF37]/20 bg-[#14120E]/90 p-5 space-y-4 hover:border-[#D4AF37] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_24px_50px_-20px_rgba(212,175,55,0.3)]"
              >
                <div className="relative h-40 sm:h-52 w-full overflow-hidden rounded-xl bg-[#0B0A08]">
                  <img loading="lazy" decoding="async" src={p.images?.[0]} alt={p.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <button
                    type="button"
                    onClick={() => openQuickView(p)}
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity rounded-full bg-[#0B0A08]/90 border border-[#D4AF37]/60 px-5 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F3DC96] whitespace-nowrap"
                  >
                    Quick View
                  </button>
                </div>

                <div className="text-center space-y-1.5">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#D4AF37]">
                    {p.category}
                  </div>
                  <h3 className="mstore-luxury-serif text-lg text-white line-clamp-1">{p.name}</h3>
                  <div className="text-sm font-semibold text-[#E5C878]">
                    PKR {Number(p.discountedPrice || p.sellingPrice || 0).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="flex-1 rounded-full bg-[#D4AF37] py-2.5 text-[10px] font-black uppercase tracking-widest text-[#0B0A08] hover:bg-[#F3DC96] transition"
                  >
                    Add to Cart
                  </button>
                  <Link
                    href={`/store/product/${encodeURIComponent(p.id)}`}
                    className="flex-1 rounded-full border border-[#D4AF37]/35 py-2.5 text-center text-[10px] font-bold uppercase tracking-widest text-[#F3DC96] hover:border-[#D4AF37] transition"
                  >
                    Full Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {visibleCount < filteredProducts.length && (
          <div className="flex flex-col items-center gap-2 pt-4">
            <p className="text-[11px] text-[#B8AF9C]">
              Showing {displayedProducts.length} of {filteredProducts.length} products
            </p>
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 8)}
              className="mstore-gold-pill rounded-full px-8 py-3 text-xs font-black uppercase tracking-[0.2em] transition-all"
            >
              LOAD MORE PRODUCTS ({filteredProducts.length - displayedProducts.length} Remaining)
            </button>
          </div>
        )}

      {/* 4. FAQ ACCORDION */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 space-y-8 border-t border-[#D4AF37]/15">
        <h2 className="mstore-luxury-serif text-center text-2xl sm:text-3xl tracking-[0.18em] text-[#FAF6EE]">
          FREQUENTLY ASKED QUESTIONS
        </h2>
        <div className="divide-y divide-[#D4AF37]/20 border-y border-[#D4AF37]/20">
          {faqs.map((item, idx) => (
            <div key={idx} className="py-5">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between text-left text-xs sm:text-sm font-semibold uppercase tracking-[0.15em] text-[#F3DC96]"
              >
                <span>{item.q}</span>
                <span className="text-lg">{openFaq === idx ? '−' : '+'}</span>
              </button>
              {openFaq === idx && (
                <p className="mt-3 text-sm text-[#CFC7B5] leading-relaxed">{item.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5. JOIN THE INNER CIRCLE (LIGHT CREAM CONTRAST BAND LIKE VIDEO) */}
      <section className="bg-[#EFE9DC] text-[#15120E] py-16 px-4 text-center space-y-5">
        <h2 className="mstore-luxury-serif text-2xl sm:text-4xl tracking-[0.12em]">
          JOIN THE INNER CIRCLE
        </h2>
        <p className="text-xs sm:text-sm text-[#4A4337] max-w-md mx-auto">
          Subscribe to receive exclusive releases and new luxury collection alerts.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (emailInput.trim()) setSubscribed(true);
          }}
          className="mx-auto max-w-md flex flex-col sm:flex-row gap-3 pt-2"
        >
          <input
            type="email"
            required
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="ENTER YOUR EMAIL ADDRESS"
            className="flex-1 rounded-sm border border-[#15120E]/30 bg-white/80 px-4 py-3 text-xs tracking-wider focus:outline-none focus:border-[#A67C23]"
          />
          <button
            type="submit"
            className="mstore-gold-pill rounded-sm px-7 py-3 text-xs font-black uppercase tracking-[0.18em]"
          >
            {subscribed ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}
          </button>
        </form>
      </section>

      {/* 6. VIDEO-STYLE QUICK VIEW MODAL (Glass Overlay with Variants & Add to Cart) */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            className="relative w-full max-w-3xl rounded-3xl border border-[#D4AF37]/40 bg-[#14120E]/95 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 right-4 h-9 w-9 rounded-full border border-[#D4AF37]/40 text-[#F3DC96] hover:bg-[#D4AF37] hover:text-black transition"
            >
              ✕
            </button>
            <div className="overflow-hidden rounded-2xl bg-[#0B0A08]">
              <img
                src={quickViewProduct.images?.[0]}
                alt={quickViewProduct.name}
                className="h-72 sm:h-80 w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37]">
                  {quickViewProduct.category}
                </div>
                <h3 className="mstore-luxury-serif text-2xl text-white">
                  {quickViewProduct.name}
                </h3>
                <div className="text-lg font-bold text-[#E5C878]">
                  PKR {Number(quickViewProduct.discountedPrice || quickViewProduct.sellingPrice || 0).toLocaleString()}
                </div>
                <p className="text-xs text-[#CFC7B5] leading-relaxed">
                  {quickViewProduct.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {(quickViewProduct.colors || quickViewProduct.sizes || ['Standard']).map((v: string) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`rounded-full px-4 py-1.5 text-[11px] font-bold border transition ${
                        selectedVariant === v
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0B0A08]'
                          : 'border-[#D4AF37]/30 text-[#F3DC96]'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => addToCart(quickViewProduct, selectedVariant)}
                  className="mstore-gold-pill w-full rounded-full py-3 text-xs font-black uppercase tracking-widest"
                >
                  Add to Cart
                </button>
                <Link
                  href={`/store/product/${encodeURIComponent(quickViewProduct.id)}`}
                  className="w-full rounded-full border border-[#D4AF37]/35 py-2.5 text-center text-[11px] font-bold uppercase tracking-widest text-[#F3DC96]"
                >
                  Open Full Product Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
