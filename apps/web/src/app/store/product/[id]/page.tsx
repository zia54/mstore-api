'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';
import { MSTORE_108_NEW_PRODUCTS } from '@/lib/mstore-new-catalog';

export default function DynamicProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = decodeURIComponent(Array.isArray(params?.id) ? params.id[0] : (params?.id || '')).trim().toLowerCase();

  const localFallback =
    MSTORE_108_NEW_PRODUCTS.find(
      (p) =>
        p.id.toLowerCase() === rawId ||
        p.sku.toLowerCase() === rawId ||
        p.slug.toLowerCase() === rawId
    ) || MSTORE_108_NEW_PRODUCTS[0];

  const [product, setProduct] = useState<any>(localFallback);
  const [related, setRelated] = useState<any[]>(
    MSTORE_108_NEW_PRODUCTS.filter((p) => p.category === localFallback.category && p.id !== localFallback.id).slice(0, 4)
  );
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(localFallback.colors?.[0] || 'Standard');
  const [selectedSize, setSelectedSize] = useState(localFallback.sizes?.[0] || 'Standard');
  const [qty, setQty] = useState(1);
  const [bannerMsg, setBannerMsg] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/api/products/${encodeURIComponent(rawId)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.ok || !data?.product) return;
        setProduct(data.product);
        if (Array.isArray(data.related) && data.related.length > 0) setRelated(data.related);
        setSelectedColor(data.product.colors?.[0] || 'Standard');
        setSelectedSize(data.product.sizes?.[0] || 'Standard');
      })
      .catch(() => {});
    return () => { active = false; };
  }, [rawId]);

  const regularPrice = Number(product?.sellingPrice || 0);
  const salePrice = Number(product?.discountedPrice || product?.sellingPrice || 0);
  const discountPct = regularPrice > salePrice && regularPrice > 0
    ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
    : 0;

  const handleAddToCart = (buyNow = false) => {
    try {
      const existing = JSON.parse(localStorage.getItem('mstore_cart') || '[]');
      existing.push({
        id: product.id,
        sku: product.sku,
        name: product.name,
        price: salePrice,
        image: product.images?.[0],
        color: selectedColor,
        size: selectedSize,
        quantity: qty,
      });
      localStorage.setItem('mstore_cart', JSON.stringify(existing));
      window.dispatchEvent(new Event('storage'));
      if (buyNow) router.push('/checkout');
      else setBannerMsg(`Added "${product.name}" (${qty}x) to your bag.`);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-[#0B0A08] text-[#F5F0E6]">
      <FuturisticHeader />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        {bannerMsg && (
          <div className="rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-5 py-3 text-sm font-bold text-[#F3DC96] flex items-center justify-between">
            <span>{bannerMsg}</span>
            <Link href="/cart" className="underline text-white">Go to Cart ?</Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-3xl border border-[#D4AF37]/25 bg-[#14120E]/90 p-6 sm:p-8 shadow-2xl">
          <div className="lg:col-span-5 space-y-3">
            <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/20 bg-[#0B0A08] aspect-square">
              <img
                src={product.images?.[selectedImage] || product.images?.[0]}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            {Array.isArray(product.images) && product.images.length > 1 && (
              <div className="flex gap-2.5">
                {product.images.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`h-16 w-16 rounded-xl overflow-hidden border-2 ${selectedImage === idx ? 'border-[#D4AF37]' : 'border-white/10'}`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
                {product.category} &bull; {product.sku}
              </div>
              <h1 className="mstore-luxury-serif text-3xl sm:text-4xl text-white">{product.name}</h1>
            </div>

            <div className="flex items-baseline gap-4">
              <span className="text-3xl font-black text-[#E5C878]">PKR {salePrice.toLocaleString()}</span>
              {discountPct > 0 && (
                <>
                  <span className="text-sm text-slate-500 line-through">PKR {regularPrice.toLocaleString()}</span>
                  <span className="rounded-full bg-rose-600/90 px-3 py-0.5 text-xs font-bold text-white">-{discountPct}%</span>
                </>
              )}
            </div>

            <p className="text-sm text-[#CFC7B5] leading-relaxed">{product.description}</p>

            <div className="flex flex-wrap gap-6">
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#D4AF37]">Option / Color: {selectedColor}</div>
                <div className="flex flex-wrap gap-2">
                  {(product.colors || ['Standard']).map((c: string) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold border ${selectedColor === c ? 'border-[#D4AF37] bg-[#D4AF37] text-black' : 'border-[#D4AF37]/30 text-[#F3DC96]'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#D4AF37]">Size: {selectedSize}</div>
                <div className="flex flex-wrap gap-2">
                  {(product.sizes || ['Standard']).map((s: string) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold border ${selectedSize === s ? 'border-[#D4AF37] bg-[#D4AF37] text-black' : 'border-[#D4AF37]/30 text-[#F3DC96]'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-[#D4AF37]">Quantity:</span>
              <div className="flex items-center rounded-full border border-[#D4AF37]/35 bg-[#0B0A08]">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-1.5 text-sm font-black text-white">-</button>
                <span className="px-4 py-1.5 text-xs font-black text-[#E5C878]">{qty}</span>
                <button type="button" onClick={() => setQty((q) => q + 1)} className="px-4 py-1.5 text-sm font-black text-white">+</button>
              </div>
              <span className="text-xs text-emerald-400 font-semibold">In Stock & Ready to Dispatch</span>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button type="button" onClick={() => handleAddToCart(true)} className="flex-1 rounded-full bg-emerald-400 py-3.5 text-xs font-black uppercase tracking-widest text-slate-950 hover:bg-emerald-300 transition">
                Buy Now
              </button>
              <button type="button" onClick={() => handleAddToCart(false)} className="mstore-gold-pill flex-1 rounded-full py-3.5 text-xs font-black uppercase tracking-widest">
                Add to Cart
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="mstore-luxury-serif text-2xl text-white">Related Collection</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <Link key={item.id} href={`/store/product/${encodeURIComponent(item.id)}`} className="rounded-2xl border border-[#D4AF37]/20 bg-[#14120E] p-4 space-y-2 hover:border-[#D4AF37] transition">
                <img src={item.images?.[0]} alt={item.name} className="h-44 w-full rounded-xl object-cover" />
                <div className="mstore-luxury-serif text-sm text-white line-clamp-1">{item.name}</div>
                <div className="text-xs font-bold text-[#E5C878]">PKR {Number(item.discountedPrice || item.sellingPrice).toLocaleString()}</div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <LuxuryMarketplaceFooter />
    </div>
  );
}
