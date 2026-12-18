'use client';
import { Futuristic3DStorefrontShowcase } from '@/components/Futuristic3DStorefrontShowcase';
import { LiveAdminCatalogSection } from '@/components/LiveAdminCatalogSection';
﻿
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import {
  ALL_12_CATEGORIES,
  CategoryHeroBanner,
  LuxuryMarketplaceFooter,
} from '@/components/CategoryHeroShowcase';
import {
  ComparisonFloatingBar,
  DiscoveryProduct,
  useWishlistAndCompare,
} from '@/components/ProductDiscoveryTools';

interface StoreProduct extends DiscoveryProduct {
  description?: string;
  originalPrice?: number;
  discountPercent?: number;
  sellerName?: string;
  badge?: string;
}

const HERO_SLIDES = [
  {
    tag: '2027 GLOBAL LUXURY EDITION',
    headline: 'DISCOVER A NEW WORLD OF LUXURY.',
    subtitle: 'Explore extraordinary products, exclusive collections and a smarter global shopping experience backed by 100% escrow protection.',
    category: 'All Categories',
    ctaPrimary: 'EXPLORE COLLECTIONS',
    ctaSecondary: 'SHOP NOW',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80',
  },
  {
    tag: 'HOROLOGY & COLLECTOR VAULT',
    headline: 'PRECISION CHRONOGRAPHS & FINE GOLD.',
    subtitle: 'Sapphire-crystal automatic watches, bespoke leather accessories, and certified luxury pieces delivered worldwide.',
    category: 'Watches & Accessories',
    ctaPrimary: 'EXPLORE WATCHES',
    ctaSecondary: 'VIEW VAULT',
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1400&q=80',
  },
  {
    tag: 'NEXT-GEN FLAGSHIP TECHNOLOGY',
    headline: 'ARCHITECTURAL HARDWARE & STUDIO AUDIO.',
    subtitle: 'Flagship smartphones, ultra-thin laptops, and precision acoustic engineering with verified warranty.',
    category: 'Electronics & Technology',
    ctaPrimary: 'SHOP ELECTRONICS',
    ctaSecondary: 'DISCOVER TECH',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
  },
];

const CURATED_CATALOG: StoreProduct[] = [
  {
    id: 'm27-watch-01',
    name: 'Aurelius Tourbillon Sapphire Chronograph',
    price: 48500,
    originalPrice: 59000,
    discountPercent: 18,
    category: 'Watches & Accessories',
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    stock: 9,
    sellerName: 'Geneva Horology House',
    badge: 'Exclusive',
    description: 'Automatic mechanical movement with scratch-resistant sapphire crystal and brushed champagne-gold bezel.',
  },
  {
    id: 'm27-tech-02',
    name: 'Obsidian Pro X1 Flagship Smartphone 512GB',
    price: 189000,
    originalPrice: 215000,
    discountPercent: 12,
    category: 'Electronics & Technology',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    stock: 14,
    sellerName: 'M STORE Flagship Tech',
    badge: 'Trending',
    description: 'Titanium aerospace frame, 120Hz LTPO OLED display, and studio-grade optical telephoto camera array.',
  },
  {
    id: 'm27-fashion-03',
    name: 'Milanese Cashmere & Wool Tailored Overcoat',
    price: 34900,
    originalPrice: 42000,
    discountPercent: 17,
    category: 'Fashion & Apparel',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    stock: 11,
    sellerName: 'Atelier Milano',
    badge: 'New Arrival',
    description: 'Hand-finished structured silhouette crafted from Italian virgin wool and cashmere blend.',
  },
  {
    id: 'm27-perfume-04',
    name: 'Imperial Oud & Smoked Amber Extrait 100ml',
    price: 16500,
    originalPrice: 19800,
    discountPercent: 17,
    category: 'Beauty & Personal Care',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
    rating: 5.0,
    stock: 22,
    sellerName: 'Maison de Parfum',
    badge: 'Best Seller',
    description: '24-hour longevity Extrait de Parfum blending aged agarwood, saffron, and warm Madagascar vanilla.',
  },
  {
    id: 'm27-audio-05',
    name: 'AeroAcoustic ANC Studio Wireless Headphones',
    price: 29500,
    originalPrice: 35000,
    discountPercent: 16,
    category: 'Electronics & Technology',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    stock: 19,
    sellerName: 'Acoustica Labs',
    badge: 'Top Rated',
    description: 'Adaptive hybrid active noise cancellation with 45-hour battery life and lossless spatial audio.',
  },
  {
    id: 'm27-sport-06',
    name: 'Velocity Carbon-Plate Runner Edition',
    price: 21500,
    originalPrice: 26000,
    discountPercent: 17,
    category: 'Sports & Fitness',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    stock: 16,
    sellerName: 'Apex Athletics',
    badge: 'Limited',
    description: 'Ultra-lightweight responsive nitrogen foam midsole with full-length propulsion carbon plate.',
  },
  {
    id: 'm27-jewelry-07',
    name: 'Celestial 18K Gold Solitaire Pendant',
    price: 62000,
    originalPrice: 74000,
    discountPercent: 16,
    category: 'Jewelry',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    rating: 5.0,
    stock: 6,
    sellerName: 'Royal Carat Vault',
    badge: 'Certified',
    description: 'Hallmarked 18K champagne gold setting with VVS clarity brilliance and certificate of authenticity.',
  },
  {
    id: 'm27-home-08',
    name: 'Nordic Sculptural Ambient Lounge Chair',
    price: 54000,
    originalPrice: 65000,
    discountPercent: 17,
    category: 'Home & Living',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    stock: 7,
    sellerName: 'Casa Architettura',
    badge: 'Designer',
    description: 'Kiln-dried solid walnut frame upholstered in stain-resistant pearl bouclé fabric.',
  },
  {
    id: 'm27-gaming-09',
    name: 'Vortex Pro Wireless Esports Mechanical Keyboard',
    price: 18900,
    originalPrice: 22500,
    discountPercent: 16,
    category: 'Gaming',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    stock: 25,
    sellerName: 'Vortex Esports Gear',
    badge: 'Pro Grade',
    description: 'CNC aluminum chassis, hot-swappable linear switches, and 8000Hz ultra-low-latency wireless.',
  },
  {
    id: 'm27-auto-10',
    name: 'Horizon 4K Dual-Channel Smart Dashcam',
    price: 19500,
    originalPrice: 24000,
    discountPercent: 19,
    category: 'Automotive',
    image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80',
    rating: 4.7,
    stock: 15,
    sellerName: 'AutoTech Executive',
    badge: 'Smart Auto',
    description: 'Sony STARVIS night-vision sensor, GPS telemetry overlay, and 24-hour parking surveillance.',
  },
  {
    id: 'm27-life-11',
    name: 'Titanium Carry-On Cabin Spinner Suitcase',
    price: 39500,
    originalPrice: 48000,
    discountPercent: 18,
    category: 'Lifestyle',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    stock: 10,
    sellerName: 'Voyager Global',
    badge: 'First Class',
    description: 'Anodized polycarbonate-aluminum shell with TSA dual locks and silent 360-degree Japanese wheels.',
  },
  {
    id: 'm27-grocery-12',
    name: 'Royal Sidr Raw Organic Honey Reserve 1kg',
    price: 6800,
    originalPrice: 8200,
    discountPercent: 17,
    category: 'Food & Grocery',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    rating: 5.0,
    stock: 40,
    sellerName: 'Organic Harvest Reserve',
    badge: '100% Pure',
    description: 'Single-origin cold-extracted Sidr honey lab-certified for purity and rich antioxidant profile.',
  },
];

export default function HomePage() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [visibleCount, setVisibleCount] = useState<number>(4);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [catalog, setCatalog] = useState<StoreProduct[]>(CURATED_CATALOG);
  const [cart, setCart] = useState<StoreProduct[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const [toastMsg, setToastMsg] = useState<string>('');

  const { wishlist, compareList, toggleWishlist, toggleCompare, clearCompare } =
    useWishlistAndCompare();

  // Merge live API inventory if available without discarding curated products
  useEffect(() => {
    let active = true;
    async function syncInventory() {
      try {
        const res = await fetch('/api/inventory');
        if (!res.ok) return;
        const data = await res.json();
        const apiItems: StoreProduct[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.products)
          ? data.products
          : [];
        if (active && apiItems.length > 0) {
          const seen = new Set(CURATED_CATALOG.map((x) => String(x.id)));
          const merged = [
            ...CURATED_CATALOG,
            ...apiItems.filter((item) => item && item.id && !seen.has(String(item.id))),
          ];
          setCatalog(merged);
        }
      } catch {
        // retain curated catalog gracefully
      }
    }
    syncInventory();

    try {
      const savedCart = JSON.parse(window.localStorage.getItem('mstore_cart') || '[]');
      if (Array.isArray(savedCart)) setCart(savedCart);
    } catch {}

    return () => {
      active = false;
    };
  }, []);

  // Auto-rotate cinematic hero slides smoothly
  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  // Reset visible count back to exactly 4 whenever category, search, or sort changes
  useEffect(() => {
    setVisibleCount(4);
  }, [selectedCategory, searchQuery, sortBy]);

  const filteredProducts = useMemo(() => {
    let list = [...catalog];

    if (selectedCategory && selectedCategory !== 'All Categories') {
      const target = selectedCategory.toLowerCase();
      list = list.filter((p) => {
        const cat = String(p.category || '').toLowerCase();
        return cat === target || cat.includes(target.split(' ')[0]);
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          String(p.category || '').toLowerCase().includes(q) ||
          String(p.description || '').toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    }

    return list;
  }, [catalog, selectedCategory, searchQuery, sortBy]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const hasMoreProducts = visibleCount < filteredProducts.length;

  const handleLoadMore = () => {
    if (loadingMore || !hasMoreProducts) return;
    setLoadingMore(true);
    window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 4, filteredProducts.length));
      setLoadingMore(false);
    }, 320);
  };

  const handleAddToCart = (item: StoreProduct) => {
    const next = [...cart, item];
    setCart(next);
    try {
      window.localStorage.setItem('mstore_cart', JSON.stringify(next));
    } catch {}
    setToastMsg(`Added "${item.name}" to your Luxury Bag`);
    window.setTimeout(() => setToastMsg(''), 2800);
  };

  const activeHero = HERO_SLIDES[heroIdx] || HERO_SLIDES[0];

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      {/* Top Luxury Header with Top-Right Account Menu & Smart Search */}
      <FuturisticHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          const el = document.getElementById('catalog');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        products={catalog}
        cartCount={cart.length}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
      />

      {toastMsg && (
        <div className="fixed bottom-5 left-5 z-50 rounded-2xl border border-amber-400/50 bg-[#080e20]/95 px-5 py-3 text-xs font-bold text-[#F5D061] shadow-2xl backdrop-blur-md">
          ✓ {toastMsg}
        </div>
      )}

      <main className="flex-1 space-y-14 pb-8">
      <Futuristic3DStorefrontShowcase />
        {/* CINEMATIC MULTI-SLIDE HERO SECTION */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
          <div className="relative overflow-hidden rounded-3xl border border-amber-400/35 bg-gradient-to-br from-[#070d20] via-[#0d1938] to-[#050914] shadow-[0_30px_80px_rgba(0,0,0,0.65)]">
            <img
              key={activeHero.image}
              src={activeHero.image}
              alt={activeHero.headline}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 transition-opacity duration-700"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050914] via-[#050914]/85 to-transparent" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-7 sm:p-12 lg:p-14">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-amber-400/15 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.22em] text-[#F5D061]">
                  <span className="h-2 w-2 rounded-full bg-[#F5D061]" />
                  {activeHero.tag}
                </span>

                <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black tracking-tight text-white leading-[1.08]">
                  {activeHero.headline}
                </h1>

                <p className="max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
                  {activeHero.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(activeHero.category);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 px-7 py-4 text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950 shadow-[0_12px_32px_rgba(245,208,97,0.35)] hover:brightness-110 transition"
                  >
                    {activeHero.ctaPrimary}
                  </button>
                  <a
                    href="#catalog"
                    className="rounded-2xl border border-white/25 bg-slate-950/75 px-7 py-4 text-xs sm:text-sm font-black uppercase tracking-wider text-white hover:border-amber-400 hover:text-[#F5D061] transition"
                  >
                    {activeHero.ctaSecondary}
                  </a>
                </div>

                {/* Slide Dots & Manual Controls */}
                <div className="flex items-center gap-3 pt-3">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.headline}
                      type="button"
                      onClick={() => setHeroIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all ${
                        heroIdx === idx ? 'w-9 bg-[#F5D061]' : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Floating Architectural Showcase Card */}
              <div className="lg:col-span-5">
                <div className="m2027-float m2027-glass rounded-3xl p-4 shadow-2xl">
                  <div className="relative h-60 sm:h-72 w-full overflow-hidden rounded-2xl">
                    <img
                      src={activeHero.image}
                      alt={activeHero.category}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent p-4">
                      <div className="text-[10px] font-black uppercase tracking-widest text-[#F5D061]">
                        Featured Showcase
                      </div>
                      <div className="text-sm font-black text-white">{activeHero.category}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 12 LUXURY EDITORIAL CATEGORIES GRID (6 Columns on Wide Desktop) */}
        <section id="categories" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.22em] text-[#F5D061]">
                Curated Departments
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Shop by International Category
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCategory('All Categories')}
              className={`self-start sm:self-auto rounded-xl border px-4 py-2 text-xs font-bold transition ${
                selectedCategory === 'All Categories'
                  ? 'border-amber-400 bg-[#F5D061] text-slate-950 font-black'
                  : 'border-white/15 bg-slate-900/80 text-slate-300 hover:border-amber-400'
              }`}
            >
              Show All 12 Categories
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {ALL_12_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`group text-left rounded-2xl overflow-hidden transition-all duration-300 ${
                    isSelected
                      ? 'ring-2 ring-[#F5D061] bg-[#0e1730] shadow-[0_14px_32px_rgba(245,208,97,0.22)]'
                      : 'm2027-card'
                  }`}
                >
                  <div className="relative h-28 w-full overflow-hidden bg-slate-900">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060b19] via-transparent to-transparent" />
                    <span className="absolute bottom-2 left-2.5 text-[10px] font-bold text-[#F5D061]">
                      {cat.itemCount}
                    </span>
                  </div>
                  <div className="p-3">
                    <div className="text-xs font-black text-white group-hover:text-[#F5D061] transition line-clamp-1">
                      {cat.name}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dynamic Category-Specific Visual Banner */}
          <CategoryHeroBanner categoryName={selectedCategory} />
        </section>

        {/* PRODUCT DISCOVERY SECTION: INITIAL 4 PRODUCTS + LOAD MORE PRODUCTS */}
        <section id="catalog" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div id="offers" className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.22em] text-[#F5D061]">
                Verified Luxury Catalog
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                {selectedCategory === 'All Categories'
                  ? 'Trending & Exclusive Collections'
                  : selectedCategory}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Showing {displayedProducts.length} of {filteredProducts.length} verified products
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2.5 font-bold text-slate-200 focus:border-amber-400 focus:outline-none"
              >
                <option value="featured" className="bg-slate-950">Sort: Featured Luxury</option>
                <option value="price-asc" className="bg-slate-950">Price: Low to High</option>
                <option value="price-desc" className="bg-slate-950">Price: High to Low</option>
                <option value="rating" className="bg-slate-950">Highest Rated</option>
              </select>
            </div>
          </div>

          {displayedProducts.length === 0 ? (
            <div className="m2027-glass rounded-3xl p-12 text-center space-y-3">
              <div className="text-lg font-black text-white">No matching products found</div>
              <p className="text-xs text-slate-400">
                Try clearing your search filter or exploring another luxury department.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All Categories');
                  setSearchQuery('');
                }}
                className="rounded-xl bg-[#F5D061] px-5 py-2.5 text-xs font-black text-slate-950"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {/* 4-Column Responsive Product Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {displayedProducts.map((product) => {
                  const isSaved = wishlist.includes(String(product.id));
                  return (
                    <article
                      key={product.id}
                      className="m2027-card group rounded-3xl overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-56 w-full overflow-hidden bg-slate-900">
                          <img
                            src={
                              product.image ||
                              'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80'
                            }
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {product.discountPercent && (
                            <span className="absolute left-3 top-3 rounded-full bg-[#F5D061] px-3 py-1 text-[10px] font-black text-slate-950 shadow">
                              -{product.discountPercent}% OFF
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleWishlist(String(product.id))}
                            aria-label="Toggle wishlist"
                            className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md text-xs font-bold transition ${
                              isSaved
                                ? 'border-rose-400 bg-rose-500 text-white'
                                : 'border-white/20 bg-slate-950/75 text-white hover:border-amber-400'
                            }`}
                          >
                            {isSaved ? '♥' : '♡'}
                          </button>
                        </div>

                        <div className="p-5 space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            <span className="truncate">{product.category}</span>
                            <span className="text-[#F5D061] shrink-0">★ {product.rating || 4.9}</span>
                          </div>

                          <Link
                            href={`/store/product/${encodeURIComponent(product.id)}`}
                            className="block text-sm font-black text-white group-hover:text-[#F5D061] transition line-clamp-2"
                          >
                            {product.name}
                          </Link>

                          <div className="text-[11px] text-slate-400">
                            Sold by <span className="text-slate-200 font-semibold">{product.sellerName || 'M STORE Verified'}</span> •{' '}
                            <span className="text-emerald-300">In Stock ({product.stock || 12})</span>
                          </div>

                          <div className="flex items-baseline gap-2 pt-1">
                            <span className="text-lg font-black text-[#F5D061]">
                              PKR {Number(product.price || 0).toLocaleString()}
                            </span>
                            {product.originalPrice && (
                              <span className="text-xs text-slate-500 line-through">
                                PKR {Number(product.originalPrice).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product)}
                          className="flex-1 rounded-xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 py-2.5 text-xs font-black text-slate-950 hover:brightness-110 transition"
                        >
                          Add to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuickViewProduct(product)}
                          title="Quick View"
                          className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-200 hover:border-amber-400"
                        >
                          Quick
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompare(product)}
                          title="Compare Product"
                          className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-200 hover:border-amber-400"
                        >
                          ⇄
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* CENTERED LOAD MORE PRODUCTS BUTTON */}
              <div className="pt-6 flex flex-col items-center justify-center space-y-2">
                {hasMoreProducts ? (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="rounded-2xl border border-amber-400/60 bg-gradient-to-r from-[#0e1730] via-[#16244a] to-[#0e1730] px-9 py-4 text-xs sm:text-sm font-black uppercase tracking-[0.2em] text-[#F5D061] shadow-[0_12px_36px_rgba(245,208,97,0.18)] hover:bg-amber-400 hover:text-slate-950 transition disabled:opacity-50"
                  >
                    {loadingMore ? 'Loading Next 4 Products...' : 'LOAD MORE PRODUCTS'}
                  </button>
                ) : (
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    All {filteredProducts.length} curated products in this view are displayed
                  </p>
                )}
              </div>
            </>
          )}
        </section>
      </main>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="m2027-glass w-full max-w-2xl rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-black uppercase tracking-widest text-[#F5D061]">
                {quickViewProduct.category}
              </span>
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                className="rounded-lg border border-white/15 px-3 py-1 text-xs font-bold text-slate-300"
              >
                Close ✕
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.name}
                className="h-56 w-full rounded-2xl object-cover"
              />
              <div className="space-y-3">
                <h3 className="text-lg font-black text-white">{quickViewProduct.name}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {quickViewProduct.description || 'Verified luxury product with 100% escrow buyer protection.'}
                </p>
                <div className="text-xl font-black text-[#F5D061]">
                  PKR {Number(quickViewProduct.price).toLocaleString()}
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleAddToCart(quickViewProduct);
                      setQuickViewProduct(null);
                    }}
                    className="flex-1 rounded-xl bg-[#F5D061] py-2.5 text-xs font-black text-slate-950"
                  >
                    Add to Bag
                  </button>
                  <Link
                    href={`/store/product/${encodeURIComponent(quickViewProduct.id)}`}
                    className="rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-white"
                  >
                    Full Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Out Luxury Bag Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
          <div className="flex-1" onClick={() => setCartOpen(false)} />
          <div className="w-96 max-w-[90vw] bg-[#060b19] border-l border-amber-400/35 p-6 flex flex-col justify-between">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-base font-black text-white">Luxury Shopping Bag ({cart.length})</h3>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold"
                >
                  ✕
                </button>
              </div>
              {cart.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">Your luxury bag is currently empty.</p>
              ) : (
                <div className="space-y-3">
                  {cart.map((c, idx) => (
                    <div key={`${c.id}-${idx}`} className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/80 p-3 text-xs">
                      <div className="pr-2">
                        <div className="font-bold text-white line-clamp-1">{c.name}</div>
                        <div className="text-[#F5D061] font-black">PKR {Number(c.price).toLocaleString()}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = cart.filter((_, i) => i !== idx);
                          setCart(updated);
                          window.localStorage.setItem('mstore_cart', JSON.stringify(updated));
                        }}
                        className="text-slate-400 hover:text-rose-400"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-400">Escrow Subtotal:</span>
                <span className="text-base font-black text-[#F5D061]">
                  PKR {cart.reduce((sum, item) => sum + Number(item.price || 0), 0).toLocaleString()}
                </span>
              </div>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="block w-full rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 py-3.5 text-center text-xs font-black uppercase tracking-wider text-slate-950"
              >
                Proceed to Secure Checkout →
              </Link>
            </div>
          </div>
        </div>
      )}

      <ComparisonFloatingBar items={compareList} onClear={clearCompare} />
      <LiveAdminCatalogSection />
      <LuxuryMarketplaceFooter />
    </div>
  );
}
