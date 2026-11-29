'use client';
import React, { useState } from 'react';

export default function ProductDetailPage() {
  const [variant, setVariant] = useState('Royal Gold / Standard');
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [refCopied, setRefCopied] = useState(false);
  const [question, setQuestion] = useState('');
  const [qnaList, setQnaList] = useState([
    { q: 'Does this come with tamper-proof sealed packaging and official warranty?', a: 'Yes, every flagship order ships in a serialized tamper-proof box with 100% Escrow buyer protection.' },
    { q: 'Can I pay via Raast or Cash on Delivery?', a: 'Yes, Raast Instant Transfer, JazzCash, Easypaisa, Cards, and COD are all supported at checkout.' },
  ]);

  const affiliateLink = 'https://mstore-api.vercel.app/product?ref=MSTORE-PRO10';

  const handleCopyRef = () => {
    if (typeof navigator !== 'undefined') navigator.clipboard.writeText(affiliateLink);
    setRefCopied(true);
    setTimeout(() => setRefCopied(false), 2500);
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setQnaList([{ q: question.trim(), a: 'Seller Response Pending | Typical reply under 2 hours.' }, ...qnaList]);
    setQuestion('');
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans">
      <header className="bg-[#0B1120] border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-400 text-slate-950 font-black flex items-center justify-center">M</div>
          <div>
            <h1 className="font-extrabold text-white">M STORE FLAGSHIP SHOWCASE</h1>
            <p className="text-[11px] text-amber-400">Verified Authenticity | Escrow Protected | Affiliate Ready</p>
          </div>
        </div>
        <div className="flex gap-3">
          <a href="/checkout" className="text-xs bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg">Express Checkout</a>
          <a href="/" className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg"> | Back to Catalog</a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-[#0F172A] border border-slate-800 rounded-2xl p-6">
          <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
            <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85" alt="Geneva Chronograph Gold Edition" className="w-full h-96 object-cover" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="bg-amber-400/15 text-amber-300 border border-amber-400/30 text-xs font-bold px-3 py-1 rounded-full">Escrow Verified Flagship</span>
              <span className="text-xs text-emerald-400 font-semibold"> | In Stock (28 Units Ready)</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">Geneva Chronograph Gold Edition | Limited Series</h2>
            <p className="text-xs text-slate-400">Sold by <strong className="text-white">Chronos Royal Official</strong> | Rating: <span className="text-amber-400 font-bold"> | 4.9 (184 Verified Reviews)</span></p>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-3xl font-black text-amber-400">PKR 32,000</span>
              <span className="text-sm text-slate-500 line-through">PKR 40,000</span>
              <span className="text-xs bg-emerald-950 text-emerald-300 px-2.5 py-0.5 rounded font-bold">Save 20%</span>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-xs text-slate-300 font-semibold block">Select Edition / Variant:</label>
              <div className="flex flex-wrap gap-2">
                {['Royal Gold / Standard', 'Obsidian Black / Leather', 'Platinum Silver / Sapphire'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVariant(v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${variant === v ? 'bg-amber-400 text-slate-950 border-amber-400' : 'bg-slate-950 text-slate-300 border-slate-700'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center bg-slate-950 border border-slate-700 rounded-xl">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 text-sm font-bold">-</button>
                <span className="px-4 text-sm font-bold">{qty}</span>
                <button type="button" onClick={() => setQty(qty + 1)} className="px-3 py-2 text-sm font-bold">+</button>
              </div>
              <a href="/checkout" className="flex-1 text-center bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-3 rounded-xl text-sm shadow-lg">
                Buy Now with Escrow Protection
              </a>
              <button
                type="button"
                onClick={() => setWishlisted(!wishlisted)}
                className={`px-4 py-3 rounded-xl border text-xs font-bold ${wishlisted ? 'bg-rose-950 border-rose-500 text-rose-300' : 'bg-slate-950 border-slate-700 text-slate-300'}`}
              >
                {wishlisted ? ' | Saved' : ' | Wishlist'}
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
              <p className="text-xs font-bold text-amber-400">Affiliate Partner Program (Earn 5% Commission)</p>
              <div className="flex gap-2">
                <input readOnly value={affiliateLink} className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-[11px] text-slate-300 font-mono" />
                <button type="button" onClick={handleCopyRef} className="bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs">
                  {refCopied ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Reviews & Customer Q&A */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Verified Purchase Reviews</h3>
            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <div className="flex justify-between"><strong className="text-white">Hamza Tariq | Islamabad</strong><span className="text-amber-400"> | </span></div>
                <span className="text-[10px] text-emerald-400"> | Verified Escrow Purchase</span>
                <p className="text-slate-300 pt-1">Arrived in a sealed tamper-proof luxury box within 24 hours. Build quality rivals international luxury brands.</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <div className="flex justify-between"><strong className="text-white">Ayesha Khan | Lahore</strong><span className="text-amber-400"> | </span></div>
                <span className="text-[10px] text-emerald-400"> | Verified Escrow Purchase</span>
                <p className="text-slate-300 pt-1">Paid via Raast smoothly and tracked every step. Highly recommended flagship store.</p>
              </div>
            </div>
          </div>

          <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Product Questions & Answers</h3>
            <form onSubmit={handleAsk} className="flex gap-2">
              <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask verified seller about warranty, sizing, or shipping..." className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              <button type="submit" className="bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs">Ask</button>
            </form>
            <div className="space-y-2.5 text-xs">
              {qnaList.map((item, idx) => (
                <div key={idx} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                  <p className="font-bold text-amber-300">Q: {item.q}</p>
                  <p className="text-slate-300">A: {item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}