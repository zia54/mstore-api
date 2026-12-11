'use client';

import React from 'react';
import Link from 'next/link';
import { MStoreBrandLogo } from './MStoreBrandLogo';

export function FuturisticBrandLogo() {
  return <MStoreBrandLogo variant="horizontal" theme="dark" />;
}

export function FuturisticSessionBadge() {
  return (
    <Link
      href="/account"
      className="inline-flex items-center gap-2 rounded-xl border border-amber-400/35 bg-slate-900/90 px-3 py-1.5 text-xs font-bold text-[#F5D061] hover:border-amber-400 transition"
    >
      <span className="h-2 w-2 rounded-full bg-emerald-400" />
      <span>Member Portal</span>
    </Link>
  );
}
