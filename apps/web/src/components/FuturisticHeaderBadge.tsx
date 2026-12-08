'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { clearActiveSession, getActiveSession, MStoreUser } from '@/lib/session';

export function FuturisticBrandLogo() {
  return (
    <Link href="/" className="group inline-flex items-center gap-3 select-none">
      <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-200 via-amber-400 to-yellow-600 text-slate-950 shadow-[0_0_26px_rgba(245,158,11,0.5)] ring-1 ring-amber-200/80 transition-all duration-300 group-hover:scale-105 group-hover:rotate-1">
        <svg
          viewBox="0 0 40 40"
          className="h-6 w-6 fill-none stroke-slate-950"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 29V11l13 11L33 11v18" />
          <polygon points="20,5 23,9 20,13 17,9" className="fill-slate-950 stroke-none" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-base font-black tracking-[0.12em] text-white">
          M<span className="text-amber-400 mx-0.5">✦</span>STORE
        </span>
        <span className="text-[9px] font-bold tracking-[0.24em] text-amber-300/90 uppercase mt-1">
          Luxury Global Marketplace
        </span>
      </span>
    </Link>
  );
}

export function FuturisticSessionBadge() {
  const [user, setUser] = useState<MStoreUser | null>(null);

  useEffect(() => {
    const sync = () => setUser(getActiveSession());
    sync();
    window.addEventListener('mstore-auth-changed', sync);
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    const timer = window.setInterval(sync, 1000);
    return () => {
      window.removeEventListener('mstore-auth-changed', sync);
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
      window.clearInterval(timer);
    };
  }, []);

  if (!user?.email) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/70 bg-gradient-to-r from-amber-500/20 to-yellow-500/10 px-4 py-2 text-xs font-black text-amber-300 hover:bg-amber-400 hover:text-slate-950 transition"
      >
        <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
        Login / Register
      </Link>
    );
  }

  const displayName = user.fullName || user.name || user.email.split('@')[0] || 'Member';
  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ZS';

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-amber-400/60 bg-slate-950/95 backdrop-blur-xl px-3 py-1.5 text-xs text-white shadow-[0_0_24px_rgba(245,158,11,0.22)]">
      {user.avatar ? (
        <img
          src={user.avatar}
          alt={displayName}
          loading="lazy"
          decoding="async"
          className="h-8 w-8 rounded-full object-cover ring-2 ring-amber-400"
        />
      ) : (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 font-black text-xs text-slate-950 ring-2 ring-amber-300/60">
          {initials}
        </span>
      )}
      <div className="flex flex-col leading-tight text-left">
        <span className="font-extrabold text-amber-300 capitalize">{displayName}</span>
        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Signed In • {user.role || 'CUSTOMER'}
        </span>
      </div>
      <Link
        href="/account"
        className="rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-3 py-1.5 font-black text-slate-950 hover:brightness-110 transition"
      >
        Dashboard
      </Link>
      {(user.role === 'SELLER' || user.role === 'ADMIN') && (
        <Link
          href="/seller"
          className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/20 transition"
        >
          Seller
        </Link>
      )}
      {user.role === 'ADMIN' && (
        <Link
          href="/admin-governance"
          className="rounded-xl border border-purple-400/40 bg-purple-500/10 px-2.5 py-1.5 text-[11px] font-bold text-purple-300 hover:bg-purple-500/20 transition"
        >
          Admin
        </Link>
      )}
      <button
        type="button"
        onClick={() => {
          clearActiveSession();
          setUser(null);
        }}
        className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[10px] font-bold text-rose-300 hover:bg-rose-500/20 transition"
      >
        Sign Out
      </button>
    </div>
  );
}
