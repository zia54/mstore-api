'use client';

import React from 'react';
import Link from 'next/link';

export interface MStoreLogoProps {
  variant?: 'horizontal' | 'compact';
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
    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#060a16] to-[#020617] shadow-[0_0_24px_rgba(245,158,11,0.38)] ring-1 ring-amber-400/75 transition-transform duration-300 group-hover:scale-105">
      <span
        className="pointer-events-none absolute inset-0.5 rounded-[14px] border border-amber-200/20"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 48 48"
        className="h-7 w-7"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mstore3dGold" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <path
          d="M11 36V15L24 27.5L37 15V36"
          stroke="url(#mstore3dGold)"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 7.5L26.2 12.2L31 13.2L26.2 14.2L24 19L21.8 14.2L17 13.2L21.8 12.2L24 7.5Z"
          fill="#FDE68A"
        />
      </svg>
    </span>
  );

  const content = (
    <span className={`group inline-flex items-center gap-3 select-none ${className}`}>
      {emblem}
      {variant === 'horizontal' && (
        <span className="flex flex-col leading-none text-left">
          <span
            className={`text-lg sm:text-xl font-black tracking-[0.15em] ${
              isLight ? 'text-slate-950' : 'text-white'
            }`}
          >
            M<span className={isLight ? 'text-amber-600 mx-0.5' : 'text-amber-400 mx-0.5'}>✦</span>STORE
          </span>
          <span
            className={`mt-1 text-[9px] font-extrabold uppercase tracking-[0.24em] ${
              isLight ? 'text-amber-800' : 'text-amber-300/90'
            }`}
          >
            International Luxury House
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="M-STORE Home">
      {content}
    </Link>
  );
}
