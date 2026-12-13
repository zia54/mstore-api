'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

export default function DynamicProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = Array.isArray(params?.id) ? params.id[0] : (params?.id || '');

  const [product, setProduct] = useState<any | null>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const [bannerMsg, setBannerMsg] = useState('');

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(rawId)}`, { cache: 'no-store' });
        const data = await res.json();
        if (active && data?.ok && data?.product) {
          setProduct(data.product);
          setRelated(Array.isArray(data.related) ? data.related : []);
          setSelectedImage(0);
          setSelectedColor(data.product.colors?.[0] || 'Standard');
          setSelectedSize(data.product.sizes?.[0] || 'Standard');
        }
      } catch {
        // handled via empty state
      } finally {
        if (active) setLoading(false);
      }
    }
    if (rawId) loadProduct();
    return () => { active = false; };
  }, [rawId]);

  const handleAddToCart = (redirectCheckout = false) => {
    if (!product) return;
    try {
      const existing = JSON.parse(localStorage.getItem('mstore_cart') || '[]');
      const unitPrice = Number(product.discountedPrice || product.sellingPrice || 0);
      const next = [
        ...existing,
        {
          id: product.id,
          sku: product.sku,
          name: product.name,
          price: unitPrice,
          image: product.images?.[0],
          color: selectedColor,
          size: selectedSize,
          quantity: qty,
        },
      ];
      localStorage.setItem('mstore_cart', JSON.stringify(next));
      window.dispatchEvent(new Event('storage'));
      if (redirectCheckout) {
        router.push('/checkout');
      } else {
        setBannerMsg(`Added "${product.name}" (${qty}x) to your M STORE Cart.`);
      }
    } catch {
      setBannerMsg('Added item to cart.');
    }
  };

  const handleAddWishlist = () => {
    if (!product) return;
    try {
      const existing = JSON.parse(localStorage.getItem('mstore_wishlist') || '[]');
      if (!existing.some((x: any) => x.id === product.id)) {
        existing.push({ id: product.id, name: product.name, price: product.discountedPrice || product.sellingPrice, image: product.images?.[0] });
        localStorage.setItem('mstore_wishlist', JSON.stringify(existing));
      }
      setBannerMsg(`Saved "${product.name}" to your Wishlist.`);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      <FuturisticHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {bannerMsg && (
          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm font-bold text-emerald-200 flex items-center justify-between">
            <span>{bannerMsg}</span>
            <Link href="/cart" className="underline text-[#F5D061]">View Cart →</Link>
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-12 text-center text-slate-300">
            Loading verified product details...
          </div>
        ) : !product ? (
          <div className="rounded-3xl border border-rose-500/30 bg-slate-900/60 p-12 text-center space-y-3">
            <h1 className="text-xl font-black text-white">Product Not Found</h1>
            <Link href="/store" className="inline-block rounded-xl bg-[#F5D061] px-5 py-2.5 text-xs font-black text-slate-950">
              Return to Marketplace
            </Link>
          </div>
        ) : (
          <>
            <nav className="text-xs text-slate-400 flex flex-wrap gap-2">
              <Link href="/" className="hover:text-[#F5D061]">Home</Link>
              <span>/</span>
              <Link href="/store" className="hover:text-[#F5D061]">{product.category}</Link>
              <span>/</span>
              <span className="text-white font-semibold">{product.name}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 rounded-3xl border border-white/10 bg-slate-950/80 p-6 sm:p-8">
              {/* Gallery */}
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900 aspect-square">
                  <img
                    src={product.images?.[selectedImage] || product.images?.[0]}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                {Array.isArray(product.images) && product.images.length > 1 && (
                  <div className="flex gap-2.5 overflow-x-auto">
                    {product.images.map((img: string, idx: number) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedImage(idx)}
                        className={`h-16 w-16 rounded-xl overflow-hidden border-2 ${selectedImage === idx ? 'border-[#F5D061]' : 'border-white/10'}`}
                      >
                        <img src={img} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Complete Product Details */}
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#F5D061]/20 border border-[#F5D061]/40 px-3 py-0.5 text-[11px] font-black text-[#F5D061]">
                    {product.brand || 'M STORE'}
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-0.5 text-[11px] text-slate-300">
                    SKU: {product.sku}
                  </span>
                  {product.isDemo && (
                    <span className="rounded-full bg-amber-500/20 px-3 py-0.5 text-[11px] font-bold text-amber-200">
                      Demo Catalog Preview
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-white">{product.name}</h1>

                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-black text-[#F5D061]">
                    PKR {Number(product.discountedPrice || product.sellingPrice || 0).toLocaleString()}
                  </span>
                  {Number(product.discountedPrice || 0) > 0 && Number(product.discountedPrice) < Number(product.sellingPrice) && (
                    <span className="text-base text-slate-500 line-through">
                      PKR {Number(product.sellingPrice).toLocaleString()}
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{product.description}</p>

                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-4 text-xs">
                  <div>
                    <span className="text-slate-400 block">Availability</span>
                    <strong className={Number(product.stockQuantity || 0) > 0 ? 'text-emerald-300' : 'text-rose-400'}>
                      {Number(product.stockQuantity || 0) > 0 ? `In Stock (${product.stockQuantity} units)` : 'Out of Stock'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Sold By</span>
                    <strong className="text-white">{product.sellerName || 'M STORE Official'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Delivery</span>
                    <strong className="text-slate-200">{product.shippingInfo}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Return Policy</span>
                    <strong className="text-slate-200">{product.returnPolicy}</strong>
                  </div>
                </div>

                {/* Variants: Colors & Sizes */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Color Option</label>
                    <select value={selectedColor} onChange={(e) => setSelectedColor(e.target.value)} className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-white">
                      {(product.colors || ['Standard']).map((c: string) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Size / Edition</label>
                    <select value={selectedSize} onChange={(e) => setSelectedSize(e.target.value)} className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-white">
                      {(product.sizes || ['Standard']).map((s: string) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Quantity</label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, Number(product.stockQuantity || 10))}
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                      className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-white"
                    />
                  </div>
                </div>

                {/* Actions: Add to Cart, Buy Now, Wishlist */}
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    disabled={Number(product.stockQuantity || 0) <= 0}
                    onClick={() => handleAddToCart(false)}
                    className="flex-1 rounded-2xl bg-[#F5D061] px-6 py-3.5 text-xs font-black text-slate-950 disabled:opacity-40"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    disabled={Number(product.stockQuantity || 0) <= 0}
                    onClick={() => handleAddToCart(true)}
                    className="flex-1 rounded-2xl bg-emerald-400 px-6 py-3.5 text-xs font-black text-slate-950 disabled:opacity-40"
                  >
                    Buy Now
                  </button>
                  <button
                    type="button"
                    onClick={handleAddWishlist}
                    className="rounded-2xl border border-white/15 bg-slate-900 px-5 py-3.5 text-xs font-bold text-white hover:border-[#F5D061]"
                  >
                    ♡ Wishlist
                  </button>
                </div>

                {product.specifications && (
                  <div className="border-t border-white/10 pt-4 text-xs text-slate-300">
                    <div className="font-bold text-white mb-1">Technical Specifications</div>
                    <div>{product.specifications}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Related Products */}
            {related.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-black text-white">Related Verified Products</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      href={`/store/product/${encodeURIComponent(item.id)}`}
                      className="rounded-2xl border border-white/10 bg-slate-950 p-4 space-y-2 hover:border-[#F5D061]"
                    >
                      <img src={item.images?.[0]} alt={item.name} className="h-40 w-full rounded-xl object-cover" />
                      <div className="text-xs font-black text-white line-clamp-1">{item.name}</div>
                      <div className="text-xs font-bold text-[#F5D061]">
                        PKR {Number(item.discountedPrice || item.sellingPrice).toLocaleString()}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <LuxuryMarketplaceFooter />
    </div>
  );
}
