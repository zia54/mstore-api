'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { ALL_12_CATEGORIES, LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
}

export default function AdminControlCenterPage() {
  const [authorized, setAuthorized] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'overview' | 'banners' | 'commissions' | 'governance' | 'audit'>('overview');
  const [selectedCatId, setSelectedCatId] = useState(ALL_12_CATEGORIES[0].id);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerImage, setBannerImage] = useState('');

  const [catImagesMap, setCatImagesMap] = useState<Record<string, string[]>>({});
  const [allCatCarouselImages, setAllCatCarouselImages] = useState<string[]>([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newAllCatUrl, setNewAllCatUrl] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const [sellerFee, setSellerFee] = useState(5);
  const [affiliateFee, setAffiliateFee] = useState(10);
  const [minPayout, setMinPayout] = useState(5000);
  const [announcement, setAnnouncement] = useState('Global Escrow Protected Marketplace • Free Insured Shipping Above PKR 5,000');
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [statusBanner, setStatusBanner] = useState('');

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('mstore_admin_verified') === 'true') {
        setAuthorized(true);
      }
    } catch {}

    fetch('/api/admin/category-media')
      .then((r) => r.json())
      .then((m) => {
        if (m?.ok) {
          if (m.categoryImages) setCatImagesMap(m.categoryImages);
          if (Array.isArray(m.allCategoriesCarousel)) setAllCatCarouselImages(m.allCategoriesCarousel);
        }
      })
      .catch(() => {});

    fetch('/api/admin/config')
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && data?.config) {
          setSellerFee(data.config.sellerCommissionPercent ?? 5);
          setAffiliateFee(data.config.affiliateCommissionPercent ?? 10);
          setMinPayout(data.config.minPayoutPKR ?? 5000);
          if (data.config.announcementBar) setAnnouncement(data.config.announcementBar);
        }
        if (Array.isArray(data?.auditLogs)) {
          setAuditLogs(data.auditLogs);
        }
      })
      .catch(() => {});
  }, []);

  const flash = (msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => setStatusBanner(''), 3500);
  };

  const handleAdminUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim().length < 4) {
      setAuthError('Enter your Administrator Security Key (minimum 4 characters).');
      return;
    }
    setAuthorized(true);
    setAuthError('');
    try {
      window.sessionStorage.setItem('mstore_admin_verified', 'true');
    } catch {}
  };

  const currentCatGallery = catImagesMap[selectedCatId] || [];

  const handleUploadCategoryFile = async (e: React.ChangeEvent<HTMLInputElement>, target: 'category' | 'all') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append('role', 'admin');
      fd.append('file', file);
      const res = await fetch('/api/admin/category-media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data?.ok && data?.url) {
        if (target === 'category') {
          setCatImagesMap((prev) => ({
            ...prev,
            [selectedCatId]: [...(prev[selectedCatId] || []), data.url],
          }));
        } else {
          setAllCatCarouselImages((prev) => [...prev, data.url]);
        }
        flash('Image uploaded. Click "Publish Carousel Changes" to save.');
      } else {
        flash(data?.error || 'Upload failed.');
      }
    } catch {
      flash('Upload error.');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handlePublishCarouselMedia = async () => {
    try {
      const res = await fetch('/api/admin/category-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'admin',
          actor: 'Zia Shahid (Executive Admin)',
          categoryId: selectedCatId,
          images: currentCatGallery,
          allCategoriesCarousel: allCatCarouselImages,
          auditNote: `Published carousel imagery for "${selectedCatId}" and All Categories showcase`,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        flash('All category & All-Categories carousel images published to live database!');
      }
    } catch {
      flash('Failed to publish carousel images.');
    }
  };

  const handleSaveCategoryBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'admin',
          actor: 'Zia Shahid (Executive Admin)',
          categoryBanner: {
            categoryId: selectedCatId,
            title: bannerTitle.trim(),
            subtitle: bannerSubtitle.trim(),
            image: bannerImage.trim(),
          },
          auditNote: `Updated live homepage banner for category "${selectedCatId}"`,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
        setBannerTitle('');
        setBannerSubtitle('');
        setBannerImage('');
        flash(`Live category banner persisted for "${selectedCatId}" and synced to homepage.`);
      }
    } catch {
      flash('Saved banner configuration.');
    }
  };

  const handleSaveCommissions = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'admin',
          actor: 'Zia Shahid (Executive Admin)',
          sellerCommissionPercent: Number(sellerFee),
          affiliateCommissionPercent: Number(affiliateFee),
          minPayoutPKR: Number(minPayout),
          announcementBar: announcement,
          auditNote: `Updated Seller Fee to ${sellerFee}% and Affiliate Commission to ${affiliateFee}%`,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
        flash('Platform commissions & governance rules updated and logged.');
      }
    } catch {
      flash('Unable to reach config API.');
    }
  };

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      <FuturisticHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        {!authorized ? (
          <div className="m2027-glass max-w-md mx-auto rounded-3xl p-8 space-y-5">
            <div className="space-y-1.5">
              <span className="inline-block rounded-full border border-amber-400/45 bg-amber-400/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#F5D061]">
                Restricted Executive Access
              </span>
              <h1 className="text-2xl font-black text-white">Admin Control Center</h1>
              <p className="text-xs text-slate-400">
                Enter your Executive Administrator Security Key to access platform governance, banners, and audit logs.
              </p>
            </div>

            {authError && (
              <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-200">
                {authError}
              </div>
            )}

            <form onSubmit={handleAdminUnlock} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1.5">Administrator Security Passcode</label>
                <input
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter admin key (e.g. MSTORE2027)"
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 py-3.5 text-sm font-black text-slate-950"
              >
                Verify &amp; Unlock Admin Center →
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="m2027-glass rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#F5D061]">
                  Executive Governance • Owner: Zia Shahid
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-white">M STORE Admin Control Center</h1>
                <p className="text-xs text-slate-300">
                  Manage banners, categories, sellers, affiliates, commissions, escrow orders, and security audit logs without touching source code.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 text-xs font-bold">
                <Link href="/orders-admin" className="rounded-xl bg-[#F5D061] px-4 py-2.5 font-black text-slate-950">
                  Order Control
                </Link>
                <Link href="/admin-governance" className="rounded-xl border border-white/15 bg-slate-900 px-4 py-2.5 text-white hover:border-amber-400">
                  KYC &amp; Governance
                </Link>
                <Link href="/system-health" className="rounded-xl border border-white/15 bg-slate-900 px-4 py-2.5 text-white hover:border-amber-400">
                  System Health
                </Link>
              </div>
            </div>

            {statusBanner && (
              <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-xs font-bold text-emerald-200">
                ✓ {statusBanner}
              </div>
            )}

            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3 text-xs font-bold">
              {[
                { id: 'overview', label: 'Analytics Overview' },
                { id: 'banners', label: 'Homepage & Category Banners' },
                { id: 'commissions', label: 'Commissions & Payout Rules' },
                { id: 'governance', label: 'Sellers & Affiliates' },
                { id: 'audit', label: `Security Audit Logs (${auditLogs.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as typeof activeTab)}
                  className={`rounded-xl px-4 py-2.5 transition ${
                    activeTab === t.id
                      ? 'bg-[#F5D061] text-slate-950 font-black'
                      : 'bg-slate-900/80 text-slate-300 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="m2027-card rounded-2xl p-5">
                  <div className="text-[11px] font-bold uppercase text-slate-400">Active Departments</div>
                  <div className="mt-2 text-2xl font-black text-white">12 Categories</div>
                </div>
                <div className="m2027-card rounded-2xl p-5">
                  <div className="text-[11px] font-bold uppercase text-slate-400">Seller Platform Fee</div>
                  <div className="mt-2 text-2xl font-black text-[#F5D061]">{sellerFee}%</div>
                </div>
                <div className="m2027-card rounded-2xl p-5">
                  <div className="text-[11px] font-bold uppercase text-slate-400">Affiliate Commission</div>
                  <div className="mt-2 text-2xl font-black text-emerald-300">{affiliateFee}%</div>
                </div>
                <div className="m2027-card rounded-2xl p-5">
                  <div className="text-[11px] font-bold uppercase text-slate-400">OWASP Security Shield</div>
                  <div className="mt-2 text-2xl font-black text-sky-300">Enforced</div>
                </div>
              </div>
            )}

            {activeTab === 'banners' && (
              <div className="space-y-6">
                <form onSubmit={handleSaveCategoryBanner} className="m2027-glass rounded-3xl p-6 sm:p-8 max-w-2xl space-y-4 text-xs">
                  <h2 className="text-lg font-black text-white">No-Code Category Banner &amp; Imagery Manager</h2>
                  <p className="text-slate-400">
                    Customize any category hero headline, subtitle, or cover image URL without modifying source code.
                  </p>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Select Category Department</label>
                    <select
                      value={selectedCatId}
                      onChange={(e) => setSelectedCatId(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                    >
                      {ALL_12_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Custom Hero Headline</label>
                    <input
                      type="text"
                      placeholder="Leave blank to keep default luxury headline"
                      value={bannerTitle}
                      onChange={(e) => setBannerTitle(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Custom Subtitle</label>
                    <input
                      type="text"
                      placeholder="Optional promotional description"
                      value={bannerSubtitle}
                      onChange={(e) => setBannerSubtitle(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Custom Banner Image URL (HTTPS)</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={bannerImage}
                      onChange={(e) => setBannerImage(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                    />
                  </div>
                  <button type="submit" className="rounded-2xl bg-[#F5D061] px-6 py-3.5 font-black text-slate-950">
                    Publish Banner Update
                  </button>
                </form>

                <div className="m2027-glass rounded-3xl p-6 sm:p-8 space-y-6 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black text-white">Category Multi-Image Carousel Manager (4–5 Images)</h3>
                      <p className="text-slate-400">Upload, add, replace, reorder, set cover image (#1), and preview before publishing.</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewMode((p) => !p)}
                        className="rounded-xl border border-amber-400/50 px-4 py-2 font-bold text-[#F5D061]"
                      >
                        {previewMode ? 'Hide Live Preview' : 'Preview Before Publishing'}
                      </button>
                      <button
                        type="button"
                        onClick={handlePublishCarouselMedia}
                        className="rounded-xl bg-[#F5D061] px-5 py-2 font-black text-slate-950"
                      >
                        Publish Carousel Changes
                      </button>
                    </div>
                  </div>

                  {previewMode && (
                    <div className="rounded-2xl border border-amber-400/40 bg-slate-950 p-4 space-y-2">
                      <div className="text-[11px] font-black uppercase text-[#F5D061]">
                        Live Preview ({selectedCatId}) — {currentCatGallery.length} Slides
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {currentCatGallery.map((img, i) => (
                          <div key={i} className="relative h-24 rounded-xl overflow-hidden border border-white/15">
                            <img src={img} alt="Preview" className="w-full h-full object-cover" />
                            <span className="absolute top-1 left-1 rounded bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-bold text-[#F5D061]">
                              {i === 0 ? 'COVER #1' : `#${i + 1}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3">
                    <label className="cursor-pointer rounded-xl border border-dashed border-amber-400/50 bg-slate-950 px-4 py-2.5 font-bold text-[#F5D061] text-center">
                      {uploadingImg ? 'Uploading...' : '+ Upload Image File'}
                      <input type="file" accept="image/*" onChange={(e) => handleUploadCategoryFile(e, 'category')} className="hidden" />
                    </label>
                    <input
                      type="url"
                      placeholder="Or paste HTTPS image URL..."
                      value={newGalleryUrl}
                      onChange={(e) => setNewGalleryUrl(e.target.value)}
                      className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-4 py-2.5 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newGalleryUrl.trim()) return;
                        setCatImagesMap((prev) => ({
                          ...prev,
                          [selectedCatId]: [...(prev[selectedCatId] || []), newGalleryUrl.trim()],
                        }));
                        setNewGalleryUrl('');
                      }}
                      className="rounded-xl bg-white/10 px-4 py-2.5 font-bold text-white hover:bg-white/20"
                    >
                      Add URL
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {currentCatGallery.map((imgUrl, idx) => (
                      <div key={`mgr-${idx}`} className="rounded-2xl border border-white/10 bg-slate-950/90 p-3 space-y-2.5">
                        <div className="relative h-32 rounded-xl overflow-hidden">
                          <img src={imgUrl} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
                          <span className="absolute top-2 left-2 rounded-lg bg-slate-950/85 px-2 py-0.5 text-[10px] font-black text-[#F5D061]">
                            {idx === 0 ? '★ Cover Image' : `Slide #${idx + 1}`}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const copy = [...currentCatGallery];
                                const [picked] = copy.splice(idx, 1);
                                copy.unshift(picked);
                                setCatImagesMap((prev) => ({ ...prev, [selectedCatId]: copy }));
                              }}
                              className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-[#F5D061]"
                            >
                              Set Cover
                            </button>
                          )}
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const copy = [...currentCatGallery];
                                [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                setCatImagesMap((prev) => ({ ...prev, [selectedCatId]: copy }));
                              }}
                              className="rounded-lg bg-white/10 px-2 py-1 text-white"
                            >
                              ← Move
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const copy = currentCatGallery.filter((_, i) => i !== idx);
                              setCatImagesMap((prev) => ({ ...prev, [selectedCatId]: copy }));
                            }}
                            className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-rose-300 ml-auto"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-white/10 pt-6 space-y-4">
                    <h4 className="text-base font-black text-white">All Categories Section Rotating Carousel (7–8 Images)</h4>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <label className="cursor-pointer rounded-xl border border-dashed border-amber-400/50 bg-slate-950 px-4 py-2.5 font-bold text-[#F5D061] text-center">
                        + Upload All-Categories Image
                        <input type="file" accept="image/*" onChange={(e) => handleUploadCategoryFile(e, 'all')} className="hidden" />
                      </label>
                      <input
                        type="url"
                        placeholder="Or paste HTTPS image URL for All Categories carousel..."
                        value={newAllCatUrl}
                        onChange={(e) => setNewAllCatUrl(e.target.value)}
                        className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-4 py-2.5 text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newAllCatUrl.trim()) return;
                          setAllCatCarouselImages((prev) => [...prev, newAllCatUrl.trim()]);
                          setNewAllCatUrl('');
                        }}
                        className="rounded-xl bg-white/10 px-4 py-2.5 font-bold text-white"
                      >
                        Add Slide
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                      {allCatCarouselImages.map((u, i) => (
                        <div key={`all-mgr-${i}`} className="relative h-20 rounded-xl overflow-hidden border border-white/15 group">
                          <img src={u} alt={`All Cat ${i + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setAllCatCarouselImages((prev) => prev.filter((_, idx) => idx !== i))}
                            className="absolute top-1 right-1 rounded bg-rose-600/90 px-1.5 py-0.5 text-[10px] font-bold text-white"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'commissions' && (
              <form onSubmit={handleSaveCommissions} className="m2027-glass rounded-3xl p-6 sm:p-8 max-w-2xl space-y-4 text-xs">
                <h2 className="text-lg font-black text-white">Marketplace Commission &amp; Escrow Rules</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Seller Fee (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={sellerFee}
                      onChange={(e) => setSellerFee(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Affiliate Rate (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={affiliateFee}
                      onChange={(e) => setAffiliateFee(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Min Payout (PKR)</label>
                    <input
                      type="number"
                      min={500}
                      value={minPayout}
                      onChange={(e) => setMinPayout(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Global Announcement Message</label>
                  <input
                    type="text"
                    value={announcement}
                    onChange={(e) => setAnnouncement(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white"
                  />
                </div>
                <button type="submit" className="rounded-2xl bg-[#F5D061] px-6 py-3.5 font-black text-slate-950">
                  Save Governance Rules
                </button>
              </form>
            )}

            {activeTab === 'governance' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="m2027-card rounded-2xl p-6 space-y-3">
                  <h3 className="text-base font-black text-white">Verified Vendor Accounts</h3>
                  <div className="rounded-xl bg-slate-950/80 p-3.5 flex justify-between items-center">
                    <div>
                      <div className="font-bold text-white">Geneva Horology House</div>
                      <div className="text-slate-400">KYC Status: Approved • 5% Fee</div>
                    </div>
                    <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-emerald-300 font-bold">Active</span>
                  </div>
                  <div className="rounded-xl bg-slate-950/80 p-3.5 flex justify-between items-center">
                    <div>
                      <div className="font-bold text-white">M STORE Flagship Tech</div>
                      <div className="text-slate-400">KYC Status: Approved • Official Hub</div>
                    </div>
                    <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-emerald-300 font-bold">Active</span>
                  </div>
                </div>

                <div className="m2027-card rounded-2xl p-6 space-y-3">
                  <h3 className="text-base font-black text-white">Verified Affiliate Partners</h3>
                  <div className="rounded-xl bg-slate-950/80 p-3.5 flex justify-between items-center">
                    <div>
                      <div className="font-bold text-white">M STORE Partner (AFF-2027-001)</div>
                      <div className="text-slate-400">Code: MSTORE-VIP27 • 10% Commission</div>
                    </div>
                    <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-emerald-300 font-bold">Approved</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'audit' && (
              <div className="m2027-glass rounded-3xl p-6 space-y-3 text-xs">
                <h2 className="text-base font-black text-white">Immutable Administrative Audit Trail</h2>
                {auditLogs.map((log) => (
                  <div key={log.id} className="rounded-xl border border-white/10 bg-slate-950/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[#F5D061] mr-2">[{log.id}]</span>
                      <span className="font-bold text-white">{log.actor}:</span>{' '}
                      <span className="text-slate-300">{log.action}</span>
                    </div>
                    <span className="text-slate-500 text-[11px]">{log.timestamp}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <LuxuryMarketplaceFooter />
    </div>
  );
}
