export default function PoliciesPage() {
  return (
    <div className="min-h-screen bg-[#070B14] text-slate-200 font-sans">
      <header className="bg-[#0B1120] border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <h1 className="font-extrabold text-amber-400">M STORE GOVERNANCE, LEGAL & COMPLIANCE POLICIES</h1>
        <a href="/" className="text-xs bg-slate-800 text-white px-4 py-2 rounded-lg"> | Back to Marketplace</a>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-2">
          <h2 className="text-lg font-bold text-amber-400">1. Escrow & Buyer Protection Policy</h2>
          <p className="text-xs text-slate-300 leading-relaxed">All payments made via Raast, JazzCash, Easypaisa, Cards, or Stripe are held securely in M Store Escrow until the buyer confirms intact, tamper-proof box delivery.</p>
        </div>
        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-2">
          <h2 className="text-lg font-bold text-amber-400">2. 14-Day Return & Refund Policy</h2>
          <p className="text-xs text-slate-300 leading-relaxed">Customers may initiate full or partial return requests within 14 days for damaged, counterfeit, or mismatched items with automated reverse-pickup logistics.</p>
        </div>
        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-2">
          <h2 className="text-lg font-bold text-amber-400">3. Seller Verification & KYC Agreement</h2>
          <p className="text-xs text-slate-300 leading-relaxed">Every vendor undergoes CNIC/NTN business verification, anti-fraud monitoring, and strict SLA compliance before listing flagship inventory.</p>
        </div>
        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-2">
          <h2 className="text-lg font-bold text-amber-400">4. Privacy, Data & PCI-DSS Security</h2>
          <p className="text-xs text-slate-300 leading-relaxed">M Store never stores raw card numbers or CVVs. All personal data is encrypted at rest and in transit in compliance with Pakistani and international privacy standards.</p>
        </div>
      </main>
    </div>
  );
}