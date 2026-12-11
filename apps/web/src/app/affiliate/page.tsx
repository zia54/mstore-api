'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

interface AffiliateProfile {
  id: string;
  name: string;
  email: string;
  referralCode: string;
  status: string;
  clicks: number;
  uniqueVisitors: number;
  conversions: number;
  pendingCommission: number;
  approvedCommission: number;
  paidCommission: number;
  payoutMethod: string;
}

export default function AffiliateDashboardPage() {
  const [profile, setProfile] = useState<AffiliateProfile | null>(null);
  const [campaignTag, setCampaignTag] = useState('luxury-launch-2027');
  const [copied, setCopied] = useState(false);
  const [payoutMsg, setPayoutMsg] = useState('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('mstore_affiliate_session');
      if (saved) {
        setProfile(JSON.parse(saved));
      }
    } catch {}
  }, []);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://mstore-api.vercel.app';
  const refCode = profile?.referralCode || 'MSTORE-VIP27';
  const generatedLink = `${origin}/?ref=${encodeURIComponent(refCode)}&utm_campaign=${encodeURIComponent(campaignTag)}`;

  const copyReferralLink = () => {
    try {
      navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  const requestPayout = async () => {
    if (!profile) return;
    setPayoutMsg('');
    const res = await fetch('/api/affiliate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'request-payout', email: profile.email }),
    });
    const data = await res.json();
    if (data.ok && data.affiliate) {
      setProfile(data.affiliate);
      window.localStorage.setItem('mstore_affiliate_session', JSON.stringify(data.affiliate));
      setPayoutMsg(`Payout request of PKR ${Number(data.payoutAmount).toLocaleString()} submitted to ${data.affiliate.payoutMethod}.`);
    } else {
      setPayoutMsg(data.error || 'Unable to process payout request.');
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem('mstore_affiliate_session');
    setProfile(null);
  };

  const clicks = profile?.clicks ?? 0;
  const visitors = profile?.uniqueVisitors ?? 0;
  const conversions = profile?.conversions ?? 0;
  const conversionRate = clicks > 0 ? ((conversions / clicks) * 100).toFixed(2) : '0.00';
  const pending = profile?.pendingCommission ?? 0;
  const approved = profile?.approvedCommission ?? 0;
  const paid = profile?.paidCommission ?? 0;
  const totalEarnings = pending + approved + paid;

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      <FuturisticHeader />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Top Bar & Authentication Status */}
        <div className="m2027-glass rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#F5D061]">
              Affiliate Command Center • 30-Day Attribution Window
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              {profile ? `Welcome, ${profile.name}` : 'M STORE Global Affiliate Program'}
            </h1>
            <p className="text-xs text-slate-300">
              {profile
                ? `Partner ID: ${profile.id} • Status: ${profile.status.toUpperCase()} • Payout Channel: ${profile.payoutMethod}`
                : 'Sign in or register as an official M STORE Partner to unlock live referral tracking, campaign analytics, and verified payouts.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            {!profile ? (
              <>
                <Link href="/affiliate/login" className="rounded-xl bg-[#F5D061] px-5 py-3 font-black text-slate-950 hover:bg-amber-300 transition">
                  Affiliate Login
                </Link>
                <Link href="/affiliate/register" className="rounded-xl border border-amber-400/50 bg-slate-950 px-5 py-3 text-[#F5D061] hover:bg-amber-400 hover:text-slate-950 transition">
                  Become an Affiliate
                </Link>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={requestPayout}
                  className="rounded-xl bg-[#F5D061] px-5 py-3 font-black text-slate-950 hover:bg-amber-300 transition"
                >
                  Request Payout (PKR {approved.toLocaleString()})
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-slate-300 hover:border-rose-400 hover:text-rose-200 transition"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>

        {payoutMsg && (
          <div className="rounded-2xl border border-amber-400/40 bg-amber-500/15 px-5 py-3.5 text-xs font-bold text-amber-200">
            {payoutMsg}
          </div>
        )}

        {/* 8 KPI Telemetry Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Total Clicks</div>
            <div className="mt-2 text-2xl font-black text-white">{clicks.toLocaleString()}</div>
          </div>
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Unique Visitors</div>
            <div className="mt-2 text-2xl font-black text-white">{visitors.toLocaleString()}</div>
          </div>
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Verified Conversions</div>
            <div className="mt-2 text-2xl font-black text-emerald-300">{conversions.toLocaleString()}</div>
          </div>
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Conversion Rate</div>
            <div className="mt-2 text-2xl font-black text-[#F5D061]">{conversionRate}%</div>
          </div>
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Pending Commissions</div>
            <div className="mt-2 text-2xl font-black text-amber-200">PKR {pending.toLocaleString()}</div>
          </div>
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Available Balance</div>
            <div className="mt-2 text-2xl font-black text-emerald-300">PKR {approved.toLocaleString()}</div>
          </div>
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Paid Commissions</div>
            <div className="mt-2 text-2xl font-black text-sky-300">PKR {paid.toLocaleString()}</div>
          </div>
          <div className="m2027-card rounded-2xl p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">Lifetime Earnings</div>
            <div className="mt-2 text-2xl font-black text-[#F5D061]">PKR {totalEarnings.toLocaleString()}</div>
          </div>
        </div>

        {/* Referral Link & Campaign Generator */}
        <div className="m2027-glass rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-black text-white">Referral Link &amp; Campaign Attribution Generator</h2>
          <p className="text-xs text-slate-400">
            Share your unique referral link across social channels, blogs, or YouTube reviews. Commissions are credited automatically after escrow delivery verification.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1.5">Campaign Tag</label>
              <input
                type="text"
                value={campaignTag}
                onChange={(e) => setCampaignTag(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-bold text-slate-300 mb-1.5">Your Tracked Referral URL</label>
              <div className="flex overflow-hidden rounded-xl border border-amber-400/40 bg-slate-950">
                <input
                  type="text"
                  readOnly
                  value={generatedLink}
                  className="w-full bg-transparent px-3.5 py-2.5 text-[#F5D061] font-mono text-xs focus:outline-none"
                />
                <button
                  type="button"
                  onClick={copyReferralLink}
                  className="bg-[#F5D061] px-5 py-2.5 font-black text-slate-950 hover:bg-amber-300 transition shrink-0"
                >
                  {copied ? 'Copied ✓' : 'Copy Link'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <LuxuryMarketplaceFooter />
    </div>
  );
}
