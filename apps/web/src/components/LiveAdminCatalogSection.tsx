'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface LiveProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  sellingPrice: number;
  discountedPrice: number;
  stockQuantity: number;
  images: string[];
  status: string;
  placements?: {
    homepage?: boolean;
    featured?: boolean;
    trending?: boolean;
    bestSeller?: boolean;
    newArrival?: boolean;
    exclusive?: boolean;
  };
}

export function LiveAdminCatalogSection() {
  const [products, setProducts] = useState<LiveProduct[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'featured' | 'trending' | 'bestSeller' | 'newArrival' | 'exclusive'>('all');

  useEffect(() => {
    fetch('/api/admin/enterprise')
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data?.db?.products)) {
          const visible = data.db.products.filter(
            (p: LiveProduct) => p.status === 'published' && (p.placements?.homepage ?? true)
          );
          setProducts(visible);
        }
      })
      .catch(() => {});
  }, []);

  if (products.length === 0) return null;

  const displayed = products.filter((p) => {
    if (activeFilter === 'all') return true;
    return Boolean(p.placements?.[activeFilter]);
  });

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="m2027-glass rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-block rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#F5D061]">
              Live Curated Flagship Releases
            </span>
            <h2 className="mt-1.5 text-xl sm:text-2xl font-black text-white">
              M STORE Executive Showcase &amp; Verified Arrivals
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs font-bold">
            {[
              { id: 'all', label: 'All Storefront' },
              { id: 'featured', label: 'Featured' },
              { id: 'trending', label: 'Trending' },
              { id: 'bestSeller', label: 'Best Sellers' },
              { id: 'newArrival', label: 'New Arrivals' },
              { id: 'exclusive', label: 'Exclusive' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id as typeof activeFilter)}
                className={`rounded-xl px-3.5 py-2 transition ${
                  activeFilter === tab.id
                    ? 'bg-[#F5D061] text-slate-950 font-black'
                    : 'bg-slate-900/90 text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(displayed.length > 0 ? displayed : products).map((item) => (
            <div key={item.id} className="m2027-card rounded-2xl overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-52 bg-slate-900 overflow-hidden">
                  <img
                    src={item.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85'}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[10px] font-black text-[#F5D061]">
                    {item.brand}
                  </span>
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{item.category}</div>
                  <h3 className="text-sm font-black text-white line-clamp-2">{item.name}</h3>
                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-base font-black text-[#F5D061]">
                      PKR {Number(item.discountedPrice || item.sellingPrice).toLocaleString()}
                    </span>
                    {item.discountedPrice > 0 && item.discountedPrice < item.sellingPrice && (
                      <span className="text-xs text-slate-500 line-through">
                        PKR {Number(item.sellingPrice).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 pt-1 flex gap-2">
                <Link
                  href={`/store/product/${encodeURIComponent(item.sku)}`}
                  className="flex-1 text-center rounded-xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 py-2.5 text-xs font-black text-slate-950"
                >
                  View &amp; Buy
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
