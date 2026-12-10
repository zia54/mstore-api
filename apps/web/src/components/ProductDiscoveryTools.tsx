'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export interface DiscoveryProduct {
  id: string;
  name: string;
  price: number;
  category?: string;
  image?: string;
  rating?: number;
  stock?: number;
}

export function useWishlistAndCompare() {
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [compareList, setCompareList] = useState<DiscoveryProduct[]>([]);

  useEffect(() => {
    try {
      const w = JSON.parse(window.localStorage.getItem('mstore_wishlist') || '[]');
      const c = JSON.parse(window.localStorage.getItem('mstore_compare') || '[]');
      if (Array.isArray(w)) setWishlist(w);
      if (Array.isArray(c)) setCompareList(c);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem('mstore_wishlist', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleCompare = (item: DiscoveryProduct) => {
    setCompareList((prev) => {
      const exists = prev.some((x) => x.id === item.id);
      const next = exists ? prev.filter((x) => x.id !== item.id) : [...prev.slice(-2), item];
      try {
        window.localStorage.setItem('mstore_compare', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const clearCompare = () => {
    setCompareList([]);
    try {
      window.localStorage.removeItem('mstore_compare');
    } catch {}
  };

  return { wishlist, compareList, toggleWishlist, toggleCompare, clearCompare };
}

export function ComparisonFloatingBar({
  items,
  onClear,
}: {
  items: DiscoveryProduct[];
  onClear: () => void;
}) {
  const [openModal, setOpenModal] = useState(false);

  if (!items || items.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-2xl border border-amber-400/55 bg-slate-950/95 px-4 py-3 text-xs text-white shadow-2xl backdrop-blur-md">
        <span className="font-bold text-amber-300">Compare ({items.length}/3)</span>
        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="rounded-xl bg-amber-400 px-3.5 py-1.5 font-black text-slate-950 hover:bg-amber-300 transition"
        >
          Compare Now
        </button>
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg border border-white/15 px-2.5 py-1.5 text-slate-400 hover:text-white"
        >
          Clear
        </button>
      </div>

      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-4xl rounded-3xl border border-amber-400/40 bg-[#070b18] p-6 text-slate-100 shadow-2xl overflow-x-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-lg font-black text-white">Product Comparison Matrix</h3>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="rounded-xl border border-white/15 px-3 py-1.5 text-xs font-bold hover:border-amber-400"
              >
                Close ✕
              </button>
            </div>

            <table className="mt-4 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-amber-300">
                  <th className="py-2.5 pr-4">Feature</th>
                  {items.map((p) => (
                    <th key={p.id} className="py-2.5 px-3 font-black text-white">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate-400">Price</td>
                  {items.map((p) => (
                    <td key={p.id} className="py-3 px-3 font-black text-amber-300">
                      PKR {Number(p.price || 0).toLocaleString()}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate-400">Category</td>
                  {items.map((p) => (
                    <td key={p.id} className="py-3 px-3">{p.category || 'Luxury Collection'}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate-400">Buyer Protection</td>
                  {items.map((p) => (
                    <td key={p.id} className="py-3 px-3 text-emerald-300">100% Escrow Verified</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate-400">Action</td>
                  {items.map((p) => (
                    <td key={p.id} className="py-3 px-3">
                      <Link
                        href={`/store/product/${encodeURIComponent(p.id)}`}
                        onClick={() => setOpenModal(false)}
                        className="inline-block rounded-lg bg-amber-400 px-3 py-1.5 font-black text-slate-950"
                      >
                        View Details
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
