'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

export default function AffiliatePortalPage() {
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [affiliateCode, setAffiliateCode] = useState('MSTORE-PARTNER-101');
  const [userName, setUserName] = useState('Partner');
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState('https://mstore.pk');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
    fetch('/api/auth/rbac-session', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        const role = d?.user?.role;
        if (d?.ok && (role === 'AFFILIATE' || role === 'OWNER_ADMIN' || role === 'ADMIN')) {
          setAuthorized(true);
          if (d?.user?.affiliateCode) setAffiliateCode(d.user.affiliateCode);
          if (d?.user?.name) setUserName(d.user.name);
        } else {
          window.location.replace('/login?role=AFFILIATE&redirect=/affiliate&auth_required=1');
        }
      })
      .catch(() => {
        window.location.replace('/login?role=AFFILIATE&redirect=/affiliate&auth_required=1');
      })
      .finally(() => setChecking(false));
  }, []);

  if (checking || !authorized) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center text-slate-200 text-sm font-bold">
        Verifying Affiliate Partner Credentials...
      </div>
    );
  }

  const referralUrl = `${origin}/store?ref=${encodeURIComponent(affiliateCode)}`;

  const copyLink = () => {
    navigator.clipboard?.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      <FuturisticHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="mstore-3d-glass rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest text-[#F5D061]">
              M STORE Verified Affiliate Partner Network
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Welcome, {userName}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Server-validated referral tracking, anti-fraud commission protection & real-time payout ledger.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3.5 py-1.5 text-xs font-black text-emerald-300">
              Status: ACTIVE
            </span>
            <Link href="/store" className="mstore-btn-gold-3d rounded-xl px-4 py-2 text-xs">
              Browse Products to Promote
            </Link>
          </div>
        </div>

        <div className="mstore-3d-glass rounded-2xl p-6 space-y-3">
          <div className="text-sm font-black text-white">Your Unique Referral Link ({affiliateCode})</div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              readOnly
              value={referralUrl}
              className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-4 py-2.5 text-xs text-amber-200"
            />
            <button type="button" onClick={copyLink} className="mstore-btn-gold-3d rounded-xl px-5 py-2.5 text-xs">
              {copied ? 'Copied!' : 'Copy Referral Link'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Verified Clicks', value: '0' },
            { label: 'Eligible Conversions', value: '0' },
            { label: 'Pending Commission', value: 'PKR 0' },
            { label: 'Approved Commission', value: 'PKR 0' },
            { label: 'Available Payout Balance', value: 'PKR 0' },
          ].map((stat) => (
            <div key={stat.label} className="mstore-3d-glass rounded-2xl p-4">
              <div className="text-[11px] text-slate-400">{stat.label}</div>
              <div className="text-xl font-black text-[#F5D061] mt-1">{stat.value}</div>
            </div>
          ))}
        </div>
      </main>

      <LuxuryMarketplaceFooter />
    </div>
  );
}
