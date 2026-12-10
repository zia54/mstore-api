'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MStoreBrandLogo } from '@/components/MStoreBrandLogo';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

const SECTIONS: Record<string, { badge: string; title: string; subtitle: string; points: string[] }> = {
  about: {
    badge: 'Company Overview',
    title: 'About M✦STORE — International Luxury Global Marketplace',
    subtitle: 'Founded and owned by Zia Shahid (Jhang & Lahore, Pakistan), M✦STORE connects verified vendors and discerning global shoppers on a secure, escrow-protected luxury platform.',
    points: [
      'Multi-vendor international marketplace spanning Electronics, Luxury Watches, Fashion, Beauty, Sports, and Daily Essentials.',
      '100% Escrow Buyer Protection — funds are released only after verified delivery.',
      'Direct operations across Jhang, Lahore, and nationwide Pakistan with global expansion readiness.',
    ],
  },
  story: {
    badge: 'Our Heritage & Vision',
    title: 'Our Story — Building Pakistan’s Futuristic Global Commerce House',
    subtitle: 'Born from a vision to bring world-class design, transparent escrow trust, and multi-vendor opportunity together under one unified ecosystem.',
    points: [
      'Engineered with modern cloud infrastructure, real-time order tracking, and strict vendor KYC governance.',
      'Empowering independent sellers, brands, and affiliates across Pakistan to reach customers nationwide and internationally.',
    ],
  },
  careers: {
    badge: 'Careers at M✦STORE',
    title: 'Join Our Engineering, Operations & Luxury Retail Teams',
    subtitle: 'We welcome passionate builders, logistics specialists, brand curators, and growth partners in Lahore, Jhang, and remote roles.',
    points: [
      'Send your CV and portfolio directly to ziashahid78654@gmail.com or contact +92 347 2310484.',
      'Open tracks: Full-Stack Next.js Engineering, Vendor Onboarding, Quality Assurance, and Digital Growth.',
    ],
  },
  blog: {
    badge: 'Editorial & Insights',
    title: 'M✦STORE Journal — Luxury Trends, Tech & Commerce Insights',
    subtitle: 'Curated buying guides, horology spotlights, fashion lookbooks, and multi-vendor seller success stories.',
    points: [
      '2026 Horology & Luxury Accessories Spotlight: Selecting Sapphire-Crystal Chronographs.',
      'How Escrow-Protected Cash on Delivery is Transforming High-Value E-Commerce in Pakistan.',
    ],
  },
  press: {
    badge: 'Media & Press Room',
    title: 'Official Press Releases & Brand Assets',
    subtitle: 'For official media inquiries, brand verification, and executive statements from Founder Zia Shahid.',
    points: [
      'Official Brand Name: M✦STORE (International Luxury Global Marketplace).',
      'Press & Media Contact: ziashahid78654@gmail.com | +92 347 2310484.',
    ],
  },
  partnerships: {
    badge: 'Strategic Alliances',
    title: 'Business & Logistics Partnerships',
    subtitle: 'Partner with M✦STORE as an authorized brand distributor, courier partner, payment gateway, or enterprise vendor.',
    points: [
      'Dedicated Seller Portal (/seller) and Affiliate Program (/affiliate) with transparent real-time ledger tracking.',
      'Direct partnership desk: +92 330 6393992 / ziashahid78654@gmail.com.',
    ],
  },
  faqs: {
    badge: 'Customer Help Center',
    title: 'Frequently Asked Questions (FAQs)',
    subtitle: 'Clear answers on escrow protection, Cash on Delivery, seller verification, and returns.',
    points: [
      'How does Escrow Protection work? Your payment is safeguarded until your parcel is delivered and verified.',
      'Which payment methods are supported? Cash on Delivery (COD) nationwide across Pakistan, plus verified digital and card gateways.',
      'How can I track my order? Visit /track anytime with your Order ID for live dispatch updates.',
    ],
  },
  returns: {
    badge: 'Buyer Assurance',
    title: 'Returns & Refunds Policy',
    subtitle: '7-day transparent inspection and return window for eligible damaged, defective, or mismatched items.',
    points: [
      'Tamper-proof packaging verification on all luxury and electronics shipments.',
      'Fast refund processing directly through our Finance Ledger and Support Desk (/support).',
    ],
  },
  shipping: {
    badge: 'Global & Nationwide Logistics',
    title: 'Shipping & Insured Delivery Information',
    subtitle: 'Express insured courier dispatch across Lahore, Jhang, Islamabad, Karachi, and all major cities in Pakistan.',
    points: [
      'Standard nationwide delivery: 2–4 business days with real-time tracking at /track.',
      'Free nationwide delivery on qualifying orders above PKR 5,000.',
    ],
  },
};

function AboutContent() {
  const params = useSearchParams();
  const key = (params.get('section') || 'about').toLowerCase();
  const data = SECTIONS[key] || SECTIONS.about;

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100 flex flex-col">
      <header className="border-b border-amber-400/20 bg-[#060a16]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <MStoreBrandLogo variant="horizontal" theme="dark" />
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <Link href="/" className="rounded-xl border border-white/15 px-4 py-2 hover:border-amber-400 transition">
              ← Back to Marketplace
            </Link>
            <Link href="/seller" className="rounded-xl bg-amber-400 px-4 py-2 text-slate-950 font-black hover:bg-amber-300 transition">
              Seller Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="rounded-3xl border border-amber-400/30 bg-gradient-to-br from-slate-900 via-[#0b132b] to-slate-950 p-8 sm:p-10 shadow-2xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/10 px-3.5 py-1 text-xs font-bold text-amber-300">
            {data.badge}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">{data.title}</h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{data.subtitle}</p>
          <ul className="pt-4 space-y-3 border-t border-white/10">
            {data.points.map((pt) => (
              <li key={pt} className="flex items-start gap-3 text-sm text-slate-200">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(SECTIONS).map(([k, item]) => (
            <Link
              key={k}
              href={`/about?section=${k}`}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                key === k
                  ? 'border-amber-400 bg-amber-400 text-slate-950'
                  : 'border-white/10 bg-slate-900/80 text-slate-300 hover:border-amber-400/50'
              }`}
            >
              {item.badge}
            </Link>
          ))}
        </div>
      </main>

      <LuxuryMarketplaceFooter />
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050914] text-white p-10">Loading M✦STORE Information...</div>}>
      <AboutContent />
    </Suspense>
  );
}
