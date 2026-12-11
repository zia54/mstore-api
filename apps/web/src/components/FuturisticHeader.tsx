'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MStoreBrandLogo } from './MStoreBrandLogo';

export interface HeaderSearchProduct {
  id: string;
  name: string;
  price: number;
  category?: string;
  image?: string;
}

const CATEGORIES_MENU = [
  'Electronics & Technology',
  'Fashion & Apparel',
  'Watches & Accessories',
  'Home & Living',
  'Beauty & Personal Care',
  'Sports & Fitness',
  'Automotive',
  'Jewelry',
  'Gaming',
  'Lifestyle',
  'Books & Education',
  'Food & Grocery',
];

export function FuturisticHeader({
  searchQuery = '',
  onSearchChange,
  onSelectCategory,
  products = [],
  cartCount = 0,
  wishlistCount = 0,
  onOpenCart,
}: {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onSelectCategory?: (cat: string) => void;
  products?: HeaderSearchProduct[];
  cartCount?: number;
  wishlistCount?: number;
  onOpenCart?: () => void;
}) {
  const router = useRouter();
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Luxury Chronograph Watch',
    'Wireless Noise-Canceling Headphones',
    'Royal Oud Parfum',
  ]);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currency, setCurrency] = useState('PKR');
  const [sessionUser, setSessionUser] = useState<{ name?: string; role?: string } | null>(null);

  const accountRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    try {
      const savedRecent = JSON.parse(window.localStorage.getItem('mstore_recent_searches') || 'null');
      if (Array.isArray(savedRecent) && savedRecent.length > 0) setRecentSearches(savedRecent);

      const rawSession = window.localStorage.getItem('mstore_session');
      if (rawSession) {
        const parsed = JSON.parse(rawSession);
        if (parsed && (parsed.email || parsed.name)) setSessionUser(parsed);
      }
    } catch {
      // ignore storage errors
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleQueryInput = (val: string) => {
    setLocalQuery(val);
    if (onSearchChange) onSearchChange(val);
  };

  const commitSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    handleQueryInput(clean);
    setSearchFocused(false);
    try {
      const updated = [clean, ...recentSearches.filter((x) => x !== clean)].slice(0, 5);
      setRecentSearches(updated);
      window.localStorage.setItem('mstore_recent_searches', JSON.stringify(updated));
    } catch {}
    if (!onSearchChange) {
      router.push(`/?q=${encodeURIComponent(clean)}#catalog`);
    }
  };

  const triggerCategory = (cat: string) => {
    setMobileMenuOpen(false);
    setSearchFocused(false);
    if (onSelectCategory) {
      onSelectCategory(cat);
    } else {
      router.push(`/?category=${encodeURIComponent(cat)}#catalog`);
    }
  };

  const suggestedProducts = localQuery.trim()
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(localQuery.toLowerCase()) ||
            String(p.category || '').toLowerCase().includes(localQuery.toLowerCase())
        )
        .slice(0, 4)
    : [];

  return (
    <header className="sticky top-0 z-40 border-b border-amber-400/20 bg-[#050914]/95 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.55)]">
      {/* Main Top Bar: Left Logo | Center Navigation | Right Controls & Account Dropdown */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          {/* LEFT: Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-xl border border-white/15 bg-slate-900/90 p-2.5 text-slate-200 hover:border-amber-400"
            >
              ☰
            </button>
            <MStoreBrandLogo variant="horizontal" theme="dark" />
          </div>

          {/* CENTER: Primary Luxury Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6 text-xs font-extrabold tracking-wider uppercase text-slate-200">
            <Link href="/" onClick={() => triggerCategory('All Categories')} className="hover:text-[#F5D061] transition">
              Home
            </Link>
            <a href="#categories" className="hover:text-[#F5D061] transition">
              Categories
            </a>
            <a href="#catalog" onClick={() => triggerCategory('All Categories')} className="hover:text-[#F5D061] transition">
              New Arrivals
            </a>
            <a href="#catalog" onClick={() => triggerCategory('Watches & Accessories')} className="hover:text-[#F5D061] transition">
              Best Sellers
            </a>
            <a href="#catalog" onClick={() => triggerCategory('Jewelry')} className="hover:text-[#F5D061] transition">
              Exclusive Collections
            </a>
            <a href="#offers" className="text-[#F5D061] hover:text-amber-200 transition">
              Offers
            </a>
          </nav>

          {/* RIGHT: Currency, Wishlist, Cart, Notifications & Top-Right Account Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Country / Currency Selector */}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Currency selector"
              className="hidden sm:block rounded-xl border border-white/15 bg-slate-900/90 px-2.5 py-2 text-xs font-bold text-[#F5D061] focus:border-amber-400 focus:outline-none"
            >
              <option value="PKR" className="bg-slate-950">PK • PKR</option>
              <option value="USD" className="bg-slate-950">US • USD</option>
              <option value="AED" className="bg-slate-950">AE • AED</option>
              <option value="GBP" className="bg-slate-950">UK • GBP</option>
            </select>

            {/* Wishlist Shortcut */}
            <Link
              href="/account"
              aria-label="Wishlist"
              className="relative rounded-xl border border-white/15 bg-slate-900/90 p-2.5 text-xs font-bold text-slate-200 hover:border-amber-400 hover:text-[#F5D061] transition"
            >
              <span>♡</span>
              {wishlistCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Live Shopping Cart */}
            {onOpenCart ? (
              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Shopping Cart"
                className="relative inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-slate-200 hover:border-amber-400 hover:text-[#F5D061] transition"
              >
                <span>Bag</span>
                <span className="rounded-full bg-[#F5D061] px-2 py-0.5 text-[10px] font-black text-slate-950">
                  {cartCount}
                </span>
              </button>
            ) : (
              <Link
                href="/checkout"
                className="relative inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-slate-200 hover:border-amber-400 hover:text-[#F5D061] transition"
              >
                <span>Bag</span>
                <span className="rounded-full bg-[#F5D061] px-2 py-0.5 text-[10px] font-black text-slate-950">
                  {cartCount}
                </span>
              </Link>
            )}

            {/* Notifications */}
            <Link
              href="/track"
              aria-label="Order Notifications"
              title="Order & Escrow Notifications"
              className="hidden md:inline-flex rounded-xl border border-white/15 bg-slate-900/90 p-2.5 text-xs font-bold text-slate-200 hover:border-amber-400 hover:text-[#F5D061] transition"
            >
              🔔
            </Link>

            {/* TOP-RIGHT ACCOUNT & SIGN IN / SIGN UP DROPDOWN */}
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                aria-expanded={accountOpen}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 px-3.5 py-2.5 text-xs font-black text-slate-950 shadow-lg hover:brightness-105 transition"
              >
                <span>{sessionUser?.name ? sessionUser.name.split(' ')[0] : 'Account'}</span>
                <span className="text-[10px]">▾</span>
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-3 w-72 rounded-2xl border border-amber-400/40 bg-[#080d1d] p-4 text-xs text-slate-200 shadow-[0_24px_60px_rgba(0,0,0,0.85)] z-50 space-y-3">
                  <div className="border-b border-white/10 pb-2.5">
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F5D061]">
                      M✦STORE Unified Access
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {sessionUser?.name ? `Signed in as ${sessionUser.name}` : 'Select your portal role'}
                    </div>
                  </div>

                  {/* Customer Portal */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Customer</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <Link href="/login" onClick={() => setAccountOpen(false)} className="rounded-lg bg-slate-900 px-2.5 py-2 font-bold hover:bg-amber-400 hover:text-slate-950 transition">
                        Customer Login
                      </Link>
                      <Link href="/login?mode=register" onClick={() => setAccountOpen(false)} className="rounded-lg bg-slate-900 px-2.5 py-2 font-bold hover:bg-amber-400 hover:text-slate-950 transition">
                        Sign Up
                      </Link>
                    </div>
                  </div>

                  {/* Seller Portal */}
                  <div className="space-y-1 border-t border-white/10 pt-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Vendor / Seller</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <Link href="/seller" onClick={() => setAccountOpen(false)} className="rounded-lg bg-slate-900 px-2.5 py-2 font-bold hover:bg-amber-400 hover:text-slate-950 transition">
                        Seller Login
                      </Link>
                      <Link href="/seller?mode=register" onClick={() => setAccountOpen(false)} className="rounded-lg bg-slate-900 px-2.5 py-2 font-bold hover:bg-amber-400 hover:text-slate-950 transition">
                        Seller Register
                      </Link>
                    </div>
                  </div>

                  {/* Affiliate Portal */}
                  <div className="space-y-1 border-t border-white/10 pt-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Affiliate Partner</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <Link href="/affiliate/login" onClick={() => setAccountOpen(false)} className="rounded-lg bg-slate-900 px-2.5 py-2 font-bold hover:bg-amber-400 hover:text-slate-950 transition">
                        Affiliate Login
                      </Link>
                      <Link href="/affiliate/register" onClick={() => setAccountOpen(false)} className="rounded-lg bg-slate-900 px-2.5 py-2 font-bold hover:bg-amber-400 hover:text-slate-950 transition">
                        Affiliate Register
                      </Link>
                    </div>
                  </div>

                  {/* Restricted Admin Access (Login Only — Public Registration Hidden) */}
                  <div className="border-t border-white/10 pt-2 flex items-center justify-between">
                    <Link href="/account" onClick={() => setAccountOpen(false)} className="font-bold text-slate-300 hover:text-[#F5D061]">
                      My Dashboard
                    </Link>
                    <Link href="/admin" onClick={() => setAccountOpen(false)} className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-[#F5D061] hover:bg-amber-400 hover:text-slate-950 transition">
                      Admin Login
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Smart Autocomplete Search Bar Row */}
        <div className="pb-3.5" ref={searchRef}>
          <div className="relative mx-auto max-w-3xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                commitSearch(localQuery);
              }}
              className="flex items-center overflow-hidden rounded-2xl border border-amber-400/30 bg-[#0a1024] shadow-inner focus-within:border-amber-400"
            >
              <input
                type="search"
                value={localQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => handleQueryInput(e.target.value)}
                placeholder="Search luxury watches, smartphones, couture fashion, perfumes, electronics..."
                aria-label="Smart marketplace search"
                className="w-full bg-transparent px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-amber-300 to-amber-500 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-slate-950 hover:brightness-110 transition"
              >
                Search
              </button>
            </form>

            {/* Smart Autocomplete Dropdown: Product Previews, Categories & Recent Searches */}
            {searchFocused && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-amber-400/35 bg-[#080d1e] p-4 text-xs text-slate-200 shadow-2xl z-50 space-y-3">
                {suggestedProducts.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-black uppercase tracking-widest text-[#F5D061]">
                      Instant Product Matches
                    </div>
                    {suggestedProducts.map((item) => (
                      <Link
                        key={item.id}
                        href={`/store/product/${encodeURIComponent(item.id)}`}
                        onClick={() => setSearchFocused(false)}
                        className="flex items-center justify-between rounded-xl bg-slate-900/90 px-3 py-2 hover:border-amber-400 border border-transparent transition"
                      >
                        <span className="font-bold text-white truncate">{item.name}</span>
                        <span className="font-black text-[#F5D061] ml-3 shrink-0">
                          PKR {Number(item.price || 0).toLocaleString()}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Suggested Categories
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES_MENU.slice(0, 6).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => triggerCategory(cat)}
                        className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold hover:border-amber-400 hover:text-[#F5D061]"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {recentSearches.length > 0 && (
                  <div className="space-y-1.5 border-t border-white/10 pt-2">
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Recent Searches
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {recentSearches.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => commitSearch(term)}
                          className="rounded-lg bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
                        >
                          ↺ {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Responsive Mobile Slide-Out Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/80 backdrop-blur-sm lg:hidden">
          <div className="w-80 max-w-[85vw] bg-[#060b19] border-r border-amber-400/30 p-5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <MStoreBrandLogo variant="mobile" theme="dark" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-slate-300"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-1.5 text-xs font-bold">
                <div className="text-[10px] font-black uppercase tracking-widest text-[#F5D061] pb-1">
                  All 12 Luxury Categories
                </div>
                {CATEGORIES_MENU.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => triggerCategory(cat)}
                    className="block w-full text-left rounded-xl px-3 py-2 text-slate-200 hover:bg-slate-900 hover:text-[#F5D061]"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 space-y-2 text-xs font-bold">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl bg-amber-400 py-2.5 text-center font-black text-slate-950">
                Customer Sign In / Register
              </Link>
              <Link href="/seller" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl border border-white/15 py-2.5 text-center text-slate-200">
                Seller Portal
              </Link>
              <Link href="/affiliate/login" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl border border-white/15 py-2.5 text-center text-slate-200">
                Affiliate Portal
              </Link>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}
    </header>
  );
}
