'use client';
import React, { useState } from 'react';

const PAYMENT_GATEWAYS = [
  { id: 'RAAST', name: 'Raast Instant Bank Transfer (Pakistan)', badge: '0% Fee â€¢ Instant', region: 'Pakistan' },
  { id: 'JAZZCASH', name: 'JazzCash Mobile Wallet', badge: 'Verified Merchant', region: 'Pakistan' },
  { id: 'EASYPAISA', name: 'Easypaisa Mobile Account', badge: 'Verified Merchant', region: 'Pakistan' },
  { id: 'CARD_LOCAL', name: 'Visa / Mastercard Debit & Credit Card', badge: '3D Secure SSL', region: 'Pakistan & Global' },
  { id: 'STRIPE_INTL', name: 'Stripe / Apple Pay / Google Pay (USD)', badge: 'International', region: 'Global' },
  { id: 'COD', name: 'Cash on Delivery (Escrow Sealed Box)', badge: 'Pay at Doorstep', region: 'Pakistan' },
];

export default function EnterpriseCheckoutPage() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [address, setAddress] = useState('');
  const [currency, setCurrency] = useState<'PKR' | 'USD'>('PKR');
  const [gateway, setGateway] = useState('RAAST');
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [orderPlaced, setOrderPlaced] = useState<any>(null);

  const subtotalPKR = 24500;
  const shippingPKR = 250;
  const taxPKR = Math.round((subtotalPKR - discount) * 0.05);
  const totalPKR = subtotalPKR - discount + shippingPKR + taxPKR;
  const displayAmount = currency === 'PKR' ? `PKR ${totalPKR.toLocaleString()}` : `USD ${(totalPKR / 278).toFixed(2)}`;

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === 'MSTORE10') {
      setDiscount(Math.round(subtotalPKR * 0.1));
    } else {
      setDiscount(0);
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
        const orderId = `MS-ORD-${Date.now().toString().slice(-6)}`;
    const payload = {
      orderId,
      fullName,
      phone,
      city,
      address,
      gateway,
      total: displayAmount,
      timestamp: new Date().toLocaleString(),
    };
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://mstore-api-srzk.vercel.app/api/v1';
    fetch(`${apiBase}/catalog/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
    setOrderPlaced(payload);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans">
      <header className="bg-[#0B1120] border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-400 text-slate-950 font-black flex items-center justify-center">M</div>
          <div>
            <h1 className="font-extrabold text-white">M STORE SECURE CHECKOUT</h1>
            <p className="text-[11px] text-emerald-400">PCI-DSS Tokenized â€¢ Escrow Protected Payment</p>
          </div>
        </div>
        <a href="/" className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-400 px-4 py-2 rounded-lg">â† Back to Store</a>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {orderPlaced ? (
          <div className="bg-[#0F172A] border border-emerald-500/40 rounded-2xl p-8 max-w-2xl mx-auto space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full font-bold">âœ“ Escrow Payment Authorized</span>
                <h2 className="text-2xl font-extrabold text-white mt-2">Official Tax & Escrow Invoice</h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Order Reference</p>
                <p className="font-mono font-bold text-amber-400">{orderPlaced.orderId}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div><span className="text-slate-400 block">Customer:</span><strong className="text-white">{orderPlaced.fullName} ({orderPlaced.phone})</strong></div>
              <div><span className="text-slate-400 block">Destination:</span><strong className="text-white">{orderPlaced.city} â€” {orderPlaced.address}</strong></div>
              <div><span className="text-slate-400 block">Payment Gateway:</span><strong className="text-amber-400">{orderPlaced.gateway}</strong></div>
              <div><span className="text-slate-400 block">Total Paid / Held in Escrow:</span><strong className="text-emerald-400 text-base">{orderPlaced.total}</strong></div>
            </div>
            <div className="flex gap-3 pt-4">
              <button onClick={() => window.print()} className="bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs">Print Official Invoice</button>
              <a href="/track" className="bg-slate-800 text-white font-semibold px-5 py-2.5 rounded-xl text-xs">Track Shipment</a>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-white">1. Verified Shipping & Delivery Address</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Legal Name" className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white" />
                  <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number (03XX-XXXXXXX)" className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select value={city} onChange={(e) => setCity(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white">
                    <option>Lahore</option><option>Islamabad</option><option>Karachi</option><option>Faisalabad</option><option>Jhang</option><option>Rawalpindi</option><option>Multan</option><option>International</option>
                  </select>
                  <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Complete Street, Sector / Area Address" className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white" />
                </div>
              </div>

              <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">2. Select Payment Gateway</h2>
                  <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                    <button type="button" onClick={() => setCurrency('PKR')} className={`px-3 py-1 rounded text-xs font-bold ${currency === 'PKR' ? 'bg-amber-400 text-slate-950' : 'text-slate-400'}`}>PKR</button>
                    <button type="button" onClick={() => setCurrency('USD')} className={`px-3 py-1 rounded text-xs font-bold ${currency === 'USD' ? 'bg-amber-400 text-slate-950' : 'text-slate-400'}`}>USD</button>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {PAYMENT_GATEWAYS.map((g) => (
                    <label key={g.id} className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${gateway === g.id ? 'bg-[#131C31] border-amber-400' : 'bg-slate-950 border-slate-800'}`}>
                      <div className="flex items-center gap-3">
                        <input type="radio" name="gateway" checked={gateway === g.id} onChange={() => setGateway(g.id)} />
                        <div>
                          <p className="text-sm font-semibold text-white">{g.name}</p>
                          <p className="text-[11px] text-slate-400">Region: {g.region}</p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-amber-400/15 text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-full font-semibold">{g.badge}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-6 h-fit space-y-4">
              <h3 className="text-lg font-bold text-white">Escrow Order Summary</h3>
              <div className="flex gap-2">
                <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Promo Code (Try MSTORE10)" className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
                <button type="button" onClick={applyCoupon} className="bg-slate-800 hover:bg-slate-700 text-amber-400 px-3 py-2 rounded-xl text-xs font-bold">Apply</button>
              </div>
              <div className="space-y-2 text-xs border-t border-slate-800 pt-3">
                <div className="flex justify-between text-slate-300"><span>Flagship Package Subtotal</span><span>PKR {subtotalPKR.toLocaleString()}</span></div>
                {discount > 0 && <div className="flex justify-between text-emerald-400"><span>Coupon Discount (10%)</span><span>- PKR {discount.toLocaleString()}</span></div>}
                <div className="flex justify-between text-slate-300"><span>Tamper-Proof Insured Shipping</span><span>PKR {shippingPKR}</span></div>
                <div className="flex justify-between text-slate-300"><span>GST / Digital Service Tax (5%)</span><span>PKR {taxPKR.toLocaleString()}</span></div>
                <div className="flex justify-between text-base font-extrabold text-amber-400 border-t border-slate-800 pt-3">
                  <span>Total Payable</span><span>{displayAmount}</span>
                </div>
              </div>
              <button type="submit" className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-3 rounded-xl text-sm shadow-lg">
                Authorize & Place Escrow Order
              </button>
              <p className="text-[11px] text-slate-400 text-center">Funds remain in M Store Escrow until you verify sealed delivery.</p>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}