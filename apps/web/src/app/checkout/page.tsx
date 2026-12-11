'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

interface CheckoutItem {
  id: string;
  name: string;
  price: number;
  quantity?: number;
}

export default function TransparentCheckoutPage() {
  const [items, setItems] = useState<CheckoutItem[]>([]);
  const [fullName, setFullName] = useState('Zia Shahid');
  const [phone, setPhone] = useState('+92 347 2310484');
  const [city, setCity] = useState('Jhang, Punjab, Pakistan');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery (COD)');
  const [promoCode, setPromoCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('mstore_cart') || '[]');
      if (Array.isArray(saved) && saved.length > 0) {
        setItems(saved);
      } else {
        setItems([
          { id: 'm27-watch-01', name: 'Aurelius Tourbillon Sapphire Chronograph', price: 48500, quantity: 1 },
        ]);
      }
    } catch {}
  }, []);

  const subtotal = items.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 1), 0);
  const shippingFee = subtotal >= 5000 || subtotal === 0 ? 0 : 350;
  const taxAmount = Math.round(subtotal * 0.02);
  const discountAmount = discountApplied ? Math.round(subtotal * 0.05) : 0;
  const grandTotal = Math.max(0, subtotal + shippingFee + taxAmount - discountAmount);

  const applyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'LUXURY2027' || promoCode.trim().length >= 4) {
      setDiscountApplied(true);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const orderNum = `MST-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    try {
      await fetch('/api/orders-ledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: orderNum,
          fullName,
          phone,
          city,
          address,
          paymentMethod,
          total: grandTotal,
          items,
        }),
      });
      const existingOrders = JSON.parse(window.localStorage.getItem('mstore_orders') || '[]');
      existingOrders.unshift({
        id: orderNum,
        fullName,
        city,
        paymentMethod,
        total: grandTotal,
        status: 'Escrow Verified • Preparing Dispatch',
        createdAt: new Date().toLocaleDateString(),
      });
      window.localStorage.setItem('mstore_orders', JSON.stringify(existingOrders));
      window.localStorage.removeItem('mstore_cart');
    } catch {}
    setConfirmedOrderId(orderNum);
  };

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      <FuturisticHeader />

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-10">
        {confirmedOrderId ? (
          <div className="m2027-glass rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-5">
            <span className="inline-block rounded-full border border-emerald-400/50 bg-emerald-500/15 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-emerald-300">
              ✓ Escrow Protected Order Confirmed
            </span>
            <h1 className="text-3xl font-black text-white">Order #{confirmedOrderId}</h1>
            <p className="text-sm text-slate-300">
              Thank you, <span className="font-bold text-white">{fullName}</span>. Your order to{' '}
              <span className="font-bold text-[#F5D061]">{city}</span> via{' '}
              <span className="font-bold text-white">{paymentMethod}</span> is locked under M STORE Escrow Protection.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-3">
              <Link href="/track" className="rounded-2xl bg-[#F5D061] px-6 py-3.5 text-xs font-black text-slate-950">
                Track Shipment Live →
              </Link>
              <Link href="/" className="rounded-2xl border border-white/20 px-6 py-3.5 text-xs font-bold text-white">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Delivery & Payment Selection */}
            <div className="lg:col-span-7 m2027-glass rounded-3xl p-6 sm:p-8 space-y-5 text-xs">
              <h1 className="text-2xl font-black text-white">Secure Escrow Checkout</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-300 mb-1.5">Recipient Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1.5">Mobile / WhatsApp Number</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1.5">City &amp; Region</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1.5">Complete Street Delivery Address</label>
                <input
                  type="text"
                  required
                  placeholder="House / Plaza, Sector, Landmark"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                />
              </div>

              <div className="space-y-2 pt-2">
                <label className="block font-bold text-slate-300">Select Verified Payment Method</label>
                {[
                  'Cash on Delivery (COD)',
                  'Raast / Bank Escrow Transfer',
                  'JazzCash / EasyPaisa Merchant',
                  'Visa / Mastercard 3D-Secure',
                ].map((method) => (
                  <label
                    key={method}
                    className={`flex items-center justify-between rounded-xl border p-3.5 cursor-pointer transition ${
                      paymentMethod === method
                        ? 'border-amber-400 bg-amber-400/15 text-white'
                        : 'border-white/10 bg-slate-950/70 text-slate-300'
                    }`}
                  >
                    <span className="font-bold">{method}</span>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                      className="accent-amber-400"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Right: Transparent Order Breakdown */}
            <div className="lg:col-span-5 m2027-glass rounded-3xl p-6 sm:p-8 space-y-5 text-xs h-fit">
              <h2 className="text-lg font-black text-white">Order Summary &amp; Transparent Breakdown</h2>

              <div className="space-y-2.5 border-b border-white/10 pb-4">
                {items.map((item, i) => (
                  <div key={`${item.id}-${i}`} className="flex justify-between gap-2">
                    <span className="text-slate-300 line-clamp-1">
                      {item.name} × {item.quantity || 1}
                    </span>
                    <span className="font-bold text-white shrink-0">
                      PKR {(Number(item.price) * Number(item.quantity || 1)).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              {/* Promo Code */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Promo code (e.g. LUXURY2027)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white"
                />
                <button
                  type="button"
                  onClick={applyPromo}
                  className="rounded-xl border border-amber-400/50 px-4 py-2.5 font-bold text-[#F5D061]"
                >
                  Apply
                </button>
              </div>

              {/* Charges Breakdown */}
              <div className="space-y-2 border-t border-white/10 pt-4 text-slate-300">
                <div className="flex justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-white">PKR {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Insured Shipping Charges</span>
                  <span className="font-bold text-emerald-300">
                    {shippingFee === 0 ? 'FREE (Above PKR 5,000)' : `PKR ${shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>GST / Platform Escrow Tax (2%)</span>
                  <span className="font-bold text-white">PKR {taxAmount.toLocaleString()}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-300 font-bold">
                    <span>VIP Promo Discount (5%)</span>
                    <span>− PKR {discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-white/15 pt-3 text-base font-black text-[#F5D061]">
                  <span>Total Payable</span>
                  <span>PKR {grandTotal.toLocaleString()}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 py-4 text-sm font-black uppercase tracking-wider text-slate-950 shadow-lg hover:brightness-110 transition"
              >
                Confirm Escrow Order →
              </button>
            </div>
          </form>
        )}
      </main>

      <LuxuryMarketplaceFooter />
    </div>
  );
}

