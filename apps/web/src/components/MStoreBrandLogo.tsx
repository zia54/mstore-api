'use client';

import React from 'react';
import Link from 'next/link';

export interface MStoreLogoProps {
  variant?: 'horizontal' | 'compact' | 'mobile';
  theme?: 'dark' | 'light';
  href?: string;
  className?: string;
}

export function MStoreBrandLogo({
  variant = 'horizontal',
  theme = 'dark',
  href = '/',
  className = '',
}: MStoreLogoProps) {
  const isLight = theme === 'light';

  const emblem = (
    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105">
      <svg viewBox="0 0 76 76" className="h-11 w-11 drop-shadow-[0_0_14px_rgba(245,208,97,0.35)]" fill="none">
        <defs>
          <linearGradient id="m2027Gold" x1="8" y1="4" x2="68" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="45%" stopColor="#F5D061" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="m2027Silver" x1="14" y1="14" x2="62" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <polygon
          points="38,4 68,21 68,55 38,72 8,55 8,21"
          fill="#060A18"
          stroke="url(#m2027Gold)"
          strokeWidth="2.8"
        />
        <polygon
          points="38,10 62,24 62,52 38,66 14,52 14,24"
          fill="none"
          stroke="url(#m2027Silver)"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <path
          d="M21 51V26L38 41L55 26V51"
          stroke="url(#m2027Gold)"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M38 15L40.4 20.5L46 22L40.4 23.5L38 29L35.6 23.5L30 22L35.6 20.5L38 15Z"
          fill="#FEF3C7"
        />
      </svg>
    </span>
  );

  const node = (
    <span className={`group inline-flex items-center gap-3 select-none ${className}`}>
      {emblem}
      {variant !== 'compact' && (
        <span className="flex flex-col leading-none text-left">
          <span
            className={`font-black tracking-[0.16em] ${
              variant === 'mobile' ? 'text-base' : 'text-lg sm:text-xl'
            } ${isLight ? 'text-slate-950' : 'text-white'}`}
          >
            M<span className={isLight ? 'text-amber-600 mx-0.5' : 'text-[#F5D061] mx-0.5'}>✦</span>STORE
          </span>
          <span
            className={`mt-1 text-[9px] font-extrabold uppercase tracking-[0.24em] ${
              isLight ? 'text-slate-600' : 'text-slate-300/85'
            }`}
          >
            Luxury Global Marketplace
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return node;
  return (
    <Link href={href} aria-label="M-STORE Global Marketplace Home">
      {node}
    </Link>
  );
}
