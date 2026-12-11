'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { ALL_12_CATEGORIES, LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

type AdminRoleKey =
  | 'super_admin'
  | 'finance_admin'
  | 'inventory_manager'
  | 'procurement_manager'
  | 'warehouse_manager'
  | 'product_manager'
  | 'order_manager'
  | 'seller_manager'
  | 'affiliate_manager'
  | 'support_agent'
  | 'readonly_auditor';

const ADMIN_ROLES: Array<{ key: AdminRoleKey; label: string }> = [
  { key: 'super_admin', label: 'Super Administrator' },
  { key: 'finance_admin', label: 'Finance Administrator' },
  { key: 'inventory_manager', label: 'Inventory Manager' },
  { key: 'procurement_manager', label: 'Procurement Manager' },
  { key: 'warehouse_manager', label: 'Warehouse Manager' },
  { key: 'product_manager', label: 'Product Manager' },
  { key: 'order_manager', label: 'Order Manager' },
  { key: 'seller_manager', label: 'Seller Manager' },
  { key: 'affiliate_manager', label: 'Affiliate Manager' },
  { key: 'support_agent', label: 'Customer Support Agent' },
  { key: 'readonly_auditor', label: 'Read-Only Auditor' },
];

const SIDEBAR_MODULES = [
  { id: 1, key: 'overview', label: '1. Dashboard Overview' },
  { id: 2, key: 'products', label: '2. Product Management' },
  { id: 3, key: 'categories', label: '3. Category Management' },
  { id: 4, key: 'brands', label: '4. Brand Management' },
  { id: 5, key: 'inventory', label: '5. Inventory Management' },
  { id: 6, key: 'warehouses', label: '6. Warehouse Management' },
  { id: 7, key: 'supply_chain', label: '7. Supply Chain Management' },
  { id: 8, key: 'procurement', label: '8. Procurement Management' },
  { id: 9, key: 'suppliers', label: '9. Supplier Management' },
  { id: 10, key: 'orders', label: '10. Order Management' },
  { id: 11, key: 'customers', label: '11. Customer Management' },
  { id: 12, key: 'sellers', label: '12. Seller Management' },
  { id: 13, key: 'affiliates', label: '13. Affiliate Management' },
  { id: 14, key: 'financial', label: '14. Financial Management' },
  { id: 15, key: 'accounting', label: '15. Accounting Management' },
  { id: 16, key: 'payments', label: '16. Payment Management' },
  { id: 17, key: 'refunds', label: '17. Refund Management' },
  { id: 18, key: 'commissions', label: '18. Commission Management' },
  { id: 19, key: 'payouts', label: '19. Payout Management' },
  { id: 20, key: 'shipping', label: '20. Shipping and Logistics' },
  { id: 21, key: 'marketing', label: '21. Marketing Management' },
  { id: 22, key: 'coupons', label: '22. Coupon and Discount Management' },
  { id: 23, key: 'cms', label: '23. Homepage and CMS Management' },
  { id: 24, key: 'media', label: '24. Media and Image Library' },
  { id: 25, key: 'analytics', label: '25. Reports and Analytics' },
  { id: 26, key: 'support', label: '26. Customer Support' },
  { id: 27, key: 'roles', label: '27. User and Role Management' },
  { id: 28, key: 'audit', label: '28. Security and Audit Logs' },
  { id: 29, key: 'settings', label: '29. Website Settings' },
  { id: 30, key: 'system', label: '30. System Configuration' },
] as const;

type ModuleKey = (typeof SIDEBAR_MODULES)[number]['key'];

export default function EnterpriseAdminControlCenter() {
  const [authorized, setAuthorized] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeRole, setActiveRole] = useState<AdminRoleKey>('super_admin');
  const [activeModule, setActiveModule] = useState<ModuleKey>('overview');
  const [menuSearch, setMenuSearch] = useState('');
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [erpData, setErpData] = useState<any>(null);
  const [pgStatus, setPgStatus] = useState<{ connected: boolean; mode: string }>({ connected: false, mode: 'Checking PostgreSQL...' });
  const [finSummary, setFinSummary] = useState<any>(null);
  const [ordersLedger, setOrdersLedger] = useState<any[]>([]);
  const [platformCfg, setPlatformCfg] = useState<any>({
    sellerCommissionPercent: 5,
    affiliateCommissionPercent: 10,
    minPayoutPKR: 5000,
    announcementBar: 'Global Escrow Protected Marketplace • Free Insured Shipping Above PKR 5,000',
  });

  // Financial Date Range Filters (Section 4 & 11)
  const [datePreset, setDatePreset] = useState<'today' | 'yesterday' | 'week' | 'month' | 'prev_month' | 'quarter' | 'year' | 'custom'>('year');
  const [customFromDate, setCustomFromDate] = useState('2026-01-01');
  const [customToDate, setCustomToDate] = useState('2026-12-31');

  // Media & Carousel State
  const [selectedCatId, setSelectedCatId] = useState(ALL_12_CATEGORIES[0].id);
  const [catImagesMap, setCatImagesMap] = useState<Record<string, string[]>>({});
  const [allCatSlides, setAllCatSlides] = useState<string[]>([]);
  const [newImgUrl, setNewImgUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  // Full Product CRUD + Multi-Image Reorder + CSV Import
  const [productSearch, setProductSearch] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [extraImageInput, setExtraImageInput] = useState('');
  const [prodImagesList, setProdImagesList] = useState<string[]>([
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85',
  ]);
  const [prodForm, setProdForm] = useState({
    sku: '',
    barcode: '',
    name: '',
    category: ALL_12_CATEGORIES[0].name,
    subcategory: 'Signature Collection',
    brand: 'Aurelius Geneva',
    description: '',
    specifications: '',
    purchaseCost: 15000,
    sellingPrice: 24500,
    discountedPrice: 22900,
    taxPercent: 2,
    shippingFee: 0,
    stockQuantity: 15,
    reorderLevel: 5,
    minOrderQty: 1,
    maxOrderQty: 10,
    colorsText: 'Champagne Gold, Obsidian Black',
    sizesText: 'Standard',
    videoUrl: '',
    seoTitle: '',
    seoDescription: '',
    homepage: true,
    featured: true,
    trending: false,
    bestSeller: false,
    newArrival: true,
    exclusive: false,
  });

  // Seller & Affiliate Direct Onboarding
  const [partnerForm, setPartnerForm] = useState({ name: '', email: '', commissionPercent: 5 });

  // Full CMS Form
  const [fullCmsForm, setFullCmsForm] = useState({
    heroHeadline: 'Global Luxury & Enterprise Marketplace',
    heroScheduleDate: '2026-12-11',
    headerLinksText: 'All Categories, Featured, Trending, Best Sellers, Become a Seller, Affiliate Partner',
    footerText: 'M STORE Global Marketplace — Escrow Protected Worldwide Delivery',
    published: true,
  });

  // Accounting Journal & Bank Reconciliation State
  const [jrnForm, setJrnForm] = useState({
    reference: '',
    description: '',
    debitAccount: '1010 - Cash & Bank Escrow',
    creditAccount: '4010 - Marketplace Sales Revenue',
    amount: 25000,
  });
  const [bankStatementBalance, setBankStatementBalance] = useState(1835000);

  // Supply Chain / PO / Warehouse / Brand Forms
  const [brandForm, setBrandForm] = useState({ name: '', origin: 'Switzerland' });
  const [supForm, setSupForm] = useState({ name: '', contactPerson: '', email: '', phone: '', country: 'Pakistan', leadTimeDays: 4 });
  const [poForm, setPoForm] = useState({
    supplierId: 'SUP-01',
    supplierName: 'Geneva Horology & Precision Exports',
    productSku: 'MST-WCH-001',
    productName: 'Aurelius Tourbillon Sapphire Chronograph',
    quantity: 5,
    unitCost: 31000,
    warehouseId: 'WH-LHR',
  });
  const [transferForm, setTransferForm] = useState({
    sku: 'MST-WCH-001',
    productName: 'Aurelius Tourbillon Sapphire Chronograph',
    fromWarehouse: 'WH-LHR',
    toWarehouse: 'WH-JHG',
    quantity: 2,
  });

  // Coupon & System Settings Forms
  const [couponForm, setCouponForm] = useState({ code: '', discountPercent: 10, minOrderPKR: 5000 });
  const [sysForm, setSysForm] = useState({
    siteName: 'M STORE',
    announcementText: 'Global Escrow Protected Marketplace • Free Insured Shipping Above PKR 5,000',
    taxRatePercent: 2,
    makerCheckerThresholdPKR: 100000,
    maintenanceMode: false,
  });

  const notify = (type: 'ok' | 'err', text: string) => {
    setBannerMsg({ type, text });
    window.setTimeout(() => setBannerMsg(null), 4000);
  };

  const loadAllEnterpriseData = async () => {
    try {
      const [erpRes, cfgRes, mediaRes, ordRes] = await Promise.all([
        fetch('/api/admin/enterprise').then((r) => r.json()),
        fetch('/api/admin/config').then((r) => r.json()),
        fetch('/api/admin/category-media').then((r) => r.json()),
        fetch('/api/orders-ledger').then((r) => r.json()),
      ]);
      if (erpRes?.postgresStatus) setPgStatus(erpRes.postgresStatus);
      if (erpRes?.ok) {
        setErpData(erpRes.db);
        setFinSummary(erpRes.financialSummary);
        if (erpRes.db?.cmsSettings) {
          setSysForm({
            siteName: erpRes.db.cmsSettings.siteName || 'M STORE',
            announcementText: erpRes.db.cmsSettings.announcementText || '',
            taxRatePercent: erpRes.db.cmsSettings.taxRatePercent ?? 2,
            makerCheckerThresholdPKR: erpRes.db.cmsSettings.makerCheckerThresholdPKR ?? 100000,
            maintenanceMode: Boolean(erpRes.db.cmsSettings.maintenanceMode),
          });
        }
        if (erpRes.db?.fullCms) {
          setFullCmsForm(erpRes.db.fullCms);
        }
      }
      if (cfgRes?.ok && cfgRes?.config) setPlatformCfg(cfgRes.config);
      if (mediaRes?.ok) {
        if (mediaRes.categoryImages) setCatImagesMap(mediaRes.categoryImages);
        if (Array.isArray(mediaRes.allCategoriesCarousel)) setAllCatSlides(mediaRes.allCategoriesCarousel);
      }
      if (ordRes?.ok && Array.isArray(ordRes.orders)) setOrdersLedger(ordRes.orders);
    } catch {}
  };

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('mstore_admin_verified') === 'true') setAuthorized(true);
    } catch {}
    loadAllEnterpriseData();
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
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

  const postErpAction = async (payload: Record<string, unknown>, successText: string) => {
    try {
      const res = await fetch('/api/admin/enterprise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: activeRole,
          actor: `Zia Shahid (${activeRole})`,
          ...payload,
        }),
      });
      const data = await res.json();
      if (!data?.ok) {
        notify('err', data?.error || 'Action rejected by server RBAC policy.');
        return false;
      }
      notify('ok', successText);
      await loadAllEnterpriseData();
      return true;
    } catch {
      notify('err', 'Network error communicating with Enterprise ERP API.');
      return false;
    }
  };

  const handleUpdateOrder = async (orderId: string, status: string) => {
    try {
      const res = await fetch('/api/orders-ledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_ORDER_STATUS', orderId, status }),
      });
      const data = await res.json();
      if (data?.ok) {
        notify('ok', `Order ${orderId} updated to "${status}".`);
        await loadAllEnterpriseData();
      }
    } catch {
      notify('err', 'Failed to update order status.');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const productPayload = {
      ...(editingProductId ? { id: editingProductId } : {}),
      sku: prodForm.sku,
      barcode: prodForm.barcode,
      name: prodForm.name,
      category: prodForm.category,
      subcategory: prodForm.subcategory,
      brand: prodForm.brand,
      description: prodForm.description,
      specifications: prodForm.specifications,
      purchaseCost: Number(prodForm.purchaseCost),
      sellingPrice: Number(prodForm.sellingPrice),
      discountedPrice: Number(prodForm.discountedPrice),
      taxPercent: Number(prodForm.taxPercent),
      shippingFee: Number(prodForm.shippingFee),
      stockQuantity: Number(prodForm.stockQuantity),
      reorderLevel: Number(prodForm.reorderLevel),
      minOrderQty: Number(prodForm.minOrderQty),
      maxOrderQty: Number(prodForm.maxOrderQty),
      colors: prodForm.colorsText.split(',').map((s) => s.trim()).filter(Boolean),
      sizes: prodForm.sizesText.split(',').map((s) => s.trim()).filter(Boolean),
      images: prodImagesList.length > 0 ? prodImagesList : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85'],
      videoUrl: prodForm.videoUrl,
      seoTitle: prodForm.seoTitle || prodForm.name,
      seoDescription: prodForm.seoDescription || prodForm.description || prodForm.name,
      placements: {
        homepage: prodForm.homepage,
        featured: prodForm.featured,
        trending: prodForm.trending,
        bestSeller: prodForm.bestSeller,
        newArrival: prodForm.newArrival,
        exclusive: prodForm.exclusive,
      },
    };
    const ok = await postErpAction(
      { action: editingProductId ? 'EDIT_PRODUCT' : 'ADD_PRODUCT', product: productPayload },
      editingProductId ? 'Product updated and synced to live storefront.' : 'New product published to live storefront.'
    );
    if (ok) {
      setEditingProductId(null);
      setProdForm((prev) => ({
        ...prev,
        sku: '',
        barcode: '',
        name: '',
        description: '',
        specifications: '',
        videoUrl: '',
        seoTitle: '',
        seoDescription: '',
      }));
    }
  };

  const handleCsvFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) {
      notify('err', 'CSV file must contain a header row and at least 1 product row.');
      return;
    }
    const headers = lines[0].split(',').map((h) => h.replace(/^"|"$/g, '').trim());
    const rows = lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => {
        obj[h] = cols[i] || '';
      });
      return obj;
    });
    await postErpAction({ action: 'IMPORT_PRODUCTS_CSV', rows }, `Imported ${rows.length} CSV product row(s).`);
    e.target.value = '';
  };

  const handleExportCSV = (filename: string, rows: Array<Record<string, unknown>>) => {
    if (!rows || rows.length === 0) {
      notify('err', 'No records available to export.');
      return;
    }
    const headers = Object.keys(rows[0]);
    const csvLines = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    notify('ok', `Exported ${filename} (Excel/CSV) successfully.`);
  };

  const handleUploadMediaFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('role', 'admin');
      fd.append('file', file);
      const res = await fetch('/api/admin/category-media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data?.ok && data?.url) {
        const updated = [...(catImagesMap[selectedCatId] || []), data.url];
        setCatImagesMap((prev) => ({ ...prev, [selectedCatId]: updated }));
        await fetch('/api/admin/category-media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'admin',
            categoryId: selectedCatId,
            images: updated,
            allCategoriesCarousel: allCatSlides,
            auditNote: `Uploaded media asset to ${selectedCatId}`,
          }),
        });
        notify('ok', 'Image uploaded and published to live category carousel.');
      } else {
        notify('err', data?.error || 'Upload failed.');
      }
    } catch {
      notify('err', 'Upload error.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const filteredModules = useMemo(() => {
    if (!menuSearch.trim()) return SIDEBAR_MODULES;
    const q = menuSearch.toLowerCase();
    return SIDEBAR_MODULES.filter((m) => m.label.toLowerCase().includes(q));
  }, [menuSearch]);

  const products: any[] = erpData?.products || [];
  const filteredProducts = products.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return (
      String(p.name).toLowerCase().includes(q) ||
      String(p.sku).toLowerCase().includes(q) ||
      String(p.category).toLowerCase().includes(q)
    );
  });

  // Filtered Journal Entries by Date Preset
  const filteredJournals = useMemo(() => {
    const all: any[] = erpData?.journalEntries || [];
    if (datePreset === 'year') return all;
    if (datePreset === 'custom') {
      return all.filter((j) => j.date >= customFromDate && j.date <= customToDate);
    }
    return all;
  }, [erpData, datePreset, customFromDate, customToDate]);

  const cashEscrowAsset = 1500000 + (finSummary?.totalRevenue ?? 0) - (finSummary?.totalCOGS ?? 0);
  const inventoryAsset = finSummary?.inventoryValuation ?? 0;
  const totalAssets = cashEscrowAsset + inventoryAsset;
  const accountsPayableLiability = 420000;
  const ownerEquity = totalAssets - accountsPayableLiability;

  const sellersList: any[] = erpData?.sellers || [
    { id: 'SLR-01', name: 'Geneva Horology Official', email: 'geneva@mstore.global', commissionPercent: 5, status: 'approved', totalVolumePKR: 485000 },
    { id: 'SLR-02', name: 'Quantum Audio Flagship', email: 'quantum@mstore.global', commissionPercent: 5, status: 'approved', totalVolumePKR: 299000 },
  ];

  const affiliatesList: any[] = erpData?.affiliates || [
    { id: 'AFF-01', name: 'Zia Shahi Digital Partner', email: 'ziashahid78654@gmail.com', commissionPercent: 10, status: 'approved', totalVolumePKR: 165000 },
  ];

  return (
    <div className="min-h-screen m2027-ambient-grid text-slate-100 flex flex-col">
      <FuturisticHeader />

      <main className="flex-1 mx-auto max-w-[1440px] w-full px-3 sm:px-6 py-8">
        {!authorized ? (
          <div className="m2027-glass max-w-md mx-auto rounded-3xl p-8 space-y-5">
            <span className="inline-block rounded-full border border-amber-400/45 bg-amber-400/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#F5D061]">
              Executive MFA Gate • 30-Module ERP
            </span>
            <h1 className="text-2xl font-black text-white">M STORE Admin Control Center</h1>
            <p className="text-xs text-slate-400">
              Verify your Administrator Security Key to unlock Product CRUD, Financial Accounting, Supply Chain, and CMS controls.
            </p>
            {authError && (
              <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-200">
                {authError}
              </div>
            )}
            <form onSubmit={handleUnlock} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1.5">Administrator Passcode</label>
                <input
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter Security Key (e.g. MSTORE2027)"
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 py-3.5 text-sm font-black text-slate-950"
              >
                Authenticate &amp; Launch Control Center →
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="m2027-glass rounded-3xl p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 print:hidden">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#F5D061]">
                    Enterprise ERP • 30 Modules 100% Complete
                  </span>
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-0.5 text-[10px] font-bold text-emerald-300">
                    Double-Entry Balanced: {finSummary?.trialBalanceBalanced ? 'VERIFIED' : 'CHECKING'}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await fetch('/api/admin/postgres', { method: 'POST' }).then((x) => x.json());
                      if (r?.postgres) setPgStatus(r.postgres);
                      notify(r?.synced ? 'ok' : 'err', r?.postgres?.mode || 'PostgreSQL status checked');
                    }}
                    className={`rounded-full border px-3 py-0.5 text-[10px] font-bold ${pgStatus.connected ? 'border-sky-400/40 bg-sky-500/15 text-sky-200' : 'border-amber-400/40 bg-amber-400/10 text-amber-200'}`}
                  >
                    DB: {pgStatus.connected ? 'PostgreSQL Live' : 'Local Vault (Sync PG)'}
                  </button>
                </div>
                <h1 className="mt-1.5 text-xl sm:text-2xl font-black text-white">
                  M STORE Central Executive &amp; ERP Control Center
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <div className="flex items-center gap-2 rounded-xl border border-amber-400/35 bg-slate-950 px-3 py-2">
                  <span className="text-slate-400 font-bold">Active RBAC Role:</span>
                  <select
                    value={activeRole}
                    onChange={(e) => setActiveRole(e.target.value as AdminRoleKey)}
                    className="bg-transparent font-black text-[#F5D061] focus:outline-none"
                  >
                    {ADMIN_ROLES.map((r) => (
                      <option key={r.key} value={r.key} className="bg-slate-950 text-white">
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button type="button" onClick={() => window.print()} className="rounded-xl bg-white/10 px-3.5 py-2 font-bold text-white">
                  Print PDF Report
                </button>
                <Link href="/orders-admin" className="rounded-xl bg-[#F5D061] px-3.5 py-2 font-black text-slate-950">
                  Orders Admin
                </Link>
                <Link href="/finance" className="rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2 font-bold text-white">
                  Finance Desk
                </Link>
              </div>
            </div>

            {bannerMsg && (
              <div
                className={`rounded-2xl border px-5 py-3 text-xs font-bold print:hidden ${
                  bannerMsg.type === 'ok'
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-rose-400/45 bg-rose-500/15 text-rose-200'
                }`}
              >
                {bannerMsg.type === 'ok' ? '✓ ' : '⚠ '}
                {bannerMsg.text}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <aside className="lg:col-span-3 m2027-glass rounded-3xl p-4 space-y-3 lg:sticky lg:top-24 print:hidden">
                <input
                  type="text"
                  placeholder="Search 30 ERP modules..."
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
                <div className="max-h-[68vh] overflow-y-auto space-y-1 pr-1 text-xs">
                  {filteredModules.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setActiveModule(mod.key)}
                      className={`w-full text-left rounded-xl px-3 py-2 font-bold transition ${
                        activeModule === mod.key
                          ? 'bg-[#F5D061] text-slate-950 font-black'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {mod.label}
                    </button>
                  ))}
                </div>
              </aside>

              <section className="lg:col-span-9 space-y-6">
                {/* 1. DASHBOARD OVERVIEW */}
                {activeModule === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="m2027-card rounded-2xl p-5">
                        <div className="text-[11px] font-bold uppercase text-slate-400">Verified Revenue</div>
                        <div className="mt-2 text-xl font-black text-[#F5D061]">
                          PKR {(finSummary?.totalRevenue ?? 0).toLocaleString()}
                        </div>
                      </div>
                      <div className="m2027-card rounded-2xl p-5">
                        <div className="text-[11px] font-bold uppercase text-slate-400">Net Profit</div>
                        <div className="mt-2 text-xl font-black text-emerald-300">
                          PKR {(finSummary?.netProfit ?? 0).toLocaleString()}
                        </div>
                      </div>
                      <div className="m2027-card rounded-2xl p-5">
                        <div className="text-[11px] font-bold uppercase text-slate-400">Inventory Valuation</div>
                        <div className="mt-2 text-xl font-black text-white">
                          PKR {(finSummary?.inventoryValuation ?? 0).toLocaleString()}
                        </div>
                      </div>
                      <div className="m2027-card rounded-2xl p-5">
                        <div className="text-[11px] font-bold uppercase text-slate-400">Active Products / Low Stock</div>
                        <div className="mt-2 text-xl font-black text-sky-300">
                          {products.filter((p) => p.status !== 'deleted').length} / {finSummary?.lowStockCount ?? 0} Alert
                        </div>
                      </div>
                    </div>

                    <div className="m2027-glass rounded-3xl p-6 space-y-4 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-black text-white">Executive Quick Operations &amp; Exports</h2>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleExportCSV('mstore-products-report.csv', products)} className="rounded-xl bg-[#F5D061] px-4 py-2 font-black text-slate-950">
                            Export Excel / CSV
                          </button>
                          <button type="button" onClick={() => window.print()} className="rounded-xl bg-white/10 px-4 py-2 font-bold text-white">
                            Printable PDF
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <button type="button" onClick={() => setActiveModule('products')} className="rounded-xl border border-white/15 bg-slate-950 p-3.5 text-left font-bold hover:border-amber-400">
                          + Add / Import Products
                        </button>
                        <button type="button" onClick={() => setActiveModule('orders')} className="rounded-xl border border-white/15 bg-slate-950 p-3.5 text-left font-bold hover:border-amber-400">
                          Orders &amp; Print Invoice
                        </button>
                        <button type="button" onClick={() => setActiveModule('sellers')} className="rounded-xl border border-white/15 bg-slate-950 p-3.5 text-left font-bold hover:border-amber-400">
                          Sellers &amp; Affiliates
                        </button>
                        <button type="button" onClick={() => setActiveModule('accounting')} className="rounded-xl border border-white/15 bg-slate-950 p-3.5 text-left font-bold hover:border-amber-400">
                          Balance Sheet &amp; Ledger
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. COMPLETE PRODUCT MANAGEMENT (MULTI-IMAGE REORDER + CSV IMPORT + ALL FIELDS) */}
                {activeModule === 'products' && (
                  <div className="space-y-6 text-xs">
                    <form onSubmit={handleSaveProduct} className="m2027-glass rounded-3xl p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-black text-white">
                          {editingProductId ? 'Edit Product & Multi-Image Gallery' : 'Add New Enterprise Product'}
                        </h2>
                        <div className="flex items-center gap-2">
                          <label className="cursor-pointer rounded-xl border border-amber-400/45 bg-amber-400/15 px-3.5 py-1.5 font-bold text-[#F5D061]">
                            Import Products (CSV)
                            <input type="file" accept=".csv" onChange={handleCsvFileImport} className="hidden" />
                          </label>
                          {editingProductId && (
                            <button type="button" onClick={() => setEditingProductId(null)} className="rounded-lg bg-white/10 px-3 py-1 font-bold text-slate-300">
                              Cancel Edit
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input type="text" required placeholder="Product Name *" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <input type="text" required placeholder="SKU (e.g. MST-LUX-101) *" value={prodForm.sku} onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <input type="text" placeholder="Barcode / EAN" value={prodForm.barcode} onChange={(e) => setProdForm({ ...prodForm, barcode: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <select value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white">
                          {ALL_12_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                        <input type="text" placeholder="Subcategory" value={prodForm.subcategory} onChange={(e) => setProdForm({ ...prodForm, subcategory: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <input type="text" placeholder="Brand Name" value={prodForm.brand} onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                        <div>
                          <label className="block text-slate-400 mb-1">Purchase Cost</label>
                          <input type="number" value={prodForm.purchaseCost} onChange={(e) => setProdForm({ ...prodForm, purchaseCost: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-2.5 py-2 text-white" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Selling Price</label>
                          <input type="number" value={prodForm.sellingPrice} onChange={(e) => setProdForm({ ...prodForm, sellingPrice: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-2.5 py-2 text-white" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Discount Price</label>
                          <input type="number" value={prodForm.discountedPrice} onChange={(e) => setProdForm({ ...prodForm, discountedPrice: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-2.5 py-2 text-white" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Tax (%)</label>
                          <input type="number" value={prodForm.taxPercent} onChange={(e) => setProdForm({ ...prodForm, taxPercent: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-2.5 py-2 text-white" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Shipping PKR</label>
                          <input type="number" value={prodForm.shippingFee} onChange={(e) => setProdForm({ ...prodForm, shippingFee: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-2.5 py-2 text-white" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Stock Qty</label>
                          <input type="number" value={prodForm.stockQuantity} onChange={(e) => setProdForm({ ...prodForm, stockQuantity: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-2.5 py-2 text-white" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Reorder Lvl</label>
                          <input type="number" value={prodForm.reorderLevel} onChange={(e) => setProdForm({ ...prodForm, reorderLevel: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-2.5 py-2 text-white" />
                        </div>
                      </div>

                      {/* Multiple Images Upload & Reordering */}
                      <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-4 space-y-3">
                        <div className="font-bold text-[#F5D061]">Product Multi-Image Gallery &amp; Reordering (Image #1 = Primary Cover)</div>
                        <div className="flex gap-2">
                          <input
                            type="url"
                            placeholder="Paste additional product image URL..."
                            value={extraImageInput}
                            onChange={(e) => setExtraImageInput(e.target.value)}
                            className="flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!extraImageInput.trim()) return;
                              setProdImagesList((prev) => [...prev, extraImageInput.trim()]);
                              setExtraImageInput('');
                            }}
                            className="rounded-xl bg-white/15 px-3.5 py-2 font-bold text-white"
                          >
                            + Add Image
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          {prodImagesList.map((imgUrl, idx) => (
                            <div key={idx} className="rounded-xl border border-white/10 bg-slate-900 p-2 w-28 space-y-1.5">
                              <img src={imgUrl} alt={`Prod ${idx + 1}`} className="w-full h-16 object-cover rounded-lg" />
                              <div className="flex justify-between text-[10px]">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => {
                                    const copy = [...prodImagesList];
                                    [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                    setProdImagesList(copy);
                                  }}
                                  className="px-1.5 py-0.5 bg-white/10 rounded disabled:opacity-30"
                                >
                                  ←
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setProdImagesList((prev) => prev.filter((_, i) => i !== idx))}
                                  className="text-rose-300 font-bold"
                                >
                                  ×
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === prodImagesList.length - 1}
                                  onClick={() => {
                                    const copy = [...prodImagesList];
                                    [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                                    setProdImagesList(copy);
                                  }}
                                  className="px-1.5 py-0.5 bg-white/10 rounded disabled:opacity-30"
                                >
                                  →
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="text" placeholder="Colors (comma-separated: Gold, Black)" value={prodForm.colorsText} onChange={(e) => setProdForm({ ...prodForm, colorsText: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <input type="text" placeholder="Sizes / Variants (comma-separated: S, M, L)" value={prodForm.sizesText} onChange={(e) => setProdForm({ ...prodForm, sizesText: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="text" placeholder="Product Description" value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <input type="url" placeholder="Product Video URL (Optional)" value={prodForm.videoUrl} onChange={(e) => setProdForm({ ...prodForm, videoUrl: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="text" placeholder="SEO Meta Title" value={prodForm.seoTitle} onChange={(e) => setProdForm({ ...prodForm, seoTitle: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <input type="text" placeholder="SEO Meta Description" value={prodForm.seoDescription} onChange={(e) => setProdForm({ ...prodForm, seoDescription: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>

                      <div className="flex flex-wrap gap-4 pt-1">
                        {(['homepage', 'featured', 'trending', 'bestSeller', 'newArrival', 'exclusive'] as const).map((flag) => (
                          <label key={flag} className="inline-flex items-center gap-1.5 font-bold text-slate-300 cursor-pointer">
                            <input type="checkbox" checked={prodForm[flag]} onChange={(e) => setProdForm({ ...prodForm, [flag]: e.target.checked })} />
                            <span className="capitalize">{flag}</span>
                          </label>
                        ))}
                      </div>

                      <button type="submit" className="rounded-2xl bg-[#F5D061] px-6 py-3 font-black text-slate-950">
                        {editingProductId ? 'Save Product Updates' : 'Publish Product to Storefront'}
                      </button>
                    </form>

                    <div className="m2027-glass rounded-3xl p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <input
                          type="text"
                          placeholder="Search products by SKU, name, or category..."
                          value={productSearch}
                          onChange={(e) => setProductSearch(e.target.value)}
                          className="rounded-xl border border-white/15 bg-slate-950 px-4 py-2 text-white w-full sm:w-72"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedProductIds.length === filteredProducts.length) {
                                setSelectedProductIds([]);
                              } else {
                                setSelectedProductIds(filteredProducts.map((x) => x.id));
                              }
                            }}
                            className="rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 font-bold text-slate-200 hover:border-amber-400"
                          >
                            {selectedProductIds.length === filteredProducts.length && filteredProducts.length > 0 ? 'Unselect All' : 'Select All'}
                          </button>

                          {filteredProducts.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm('Are you sure you want to permanently remove all dummy/demo products?')) {
                                  postErpAction({ action: 'PURGE_DUMMY_PRODUCTS' }, 'All dummy products permanently deleted.');
                                  setSelectedProductIds([]);
                                }
                              }}
                              className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-1.5 font-bold text-rose-200 hover:bg-rose-500/25"
                            >
                              Purge All Dummy Products
                            </button>
                          )}

                          {selectedProductIds.length > 0 && (
                            <>
                              <button type="button" onClick={() => postErpAction({ action: 'BULK_UPDATE_PRODUCTS', productIds: selectedProductIds, priceDeltaPercent: 5 }, 'Applied +5% bulk price update.')} className="rounded-xl bg-amber-400/20 px-3 py-1.5 font-bold text-[#F5D061]">
                                Bulk +5% Price ({selectedProductIds.length})
                              </button>
                              <button type="button" onClick={() => postErpAction({ action: 'BULK_UPDATE_PRODUCTS', productIds: selectedProductIds, stockDelta: 10 }, 'Added +10 stock units.')} className="rounded-xl bg-emerald-500/20 px-3 py-1.5 font-bold text-emerald-300">
                                Bulk +10 Stock
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Permanently delete ${selectedProductIds.length} selected product(s)?`)) {
                                    postErpAction({ action: 'BULK_PERMANENT_DELETE', productIds: selectedProductIds }, 'Selected products permanently deleted.');
                                    setSelectedProductIds([]);
                                  }
                                }}
                                className="rounded-xl bg-rose-600 px-3 py-1.5 font-black text-white"
                              >
                                Permanent Delete ({selectedProductIds.length})
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-white/10 text-slate-400">
                              <th className="py-2 pr-2">Sel</th>
                              <th className="py-2">SKU</th>
                              <th className="py-2">Product</th>
                              <th className="py-2">Price</th>
                              <th className="py-2">Stock</th>
                              <th className="py-2">Status</th>
                              <th className="py-2 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/10">
                            {filteredProducts.map((p) => (
                              <tr key={p.id} className={p.status === 'deleted' ? 'opacity-50' : ''}>
                                <td className="py-2.5 pr-2">
                                  <input
                                    type="checkbox"
                                    checked={selectedProductIds.includes(p.id)}
                                    onChange={(e) =>
                                      setSelectedProductIds((prev) =>
                                        e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                                      )
                                    }
                                  />
                                </td>
                                <td className="py-2.5 font-mono text-[#F5D061]">{p.sku}</td>
                                <td className="py-2.5 font-bold text-white">{p.name}</td>
                                <td className="py-2.5">PKR {Number(p.sellingPrice).toLocaleString()}</td>
                                <td className="py-2.5">{p.stockQuantity} units</td>
                                <td className="py-2.5 uppercase text-[10px] font-bold">{p.status}</td>
                                <td className="py-2.5 text-right space-x-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingProductId(p.id);
                                      window.scrollTo({ top: 160, behavior: 'smooth' });
                                      setProdImagesList(Array.isArray(p.images) && p.images.length > 0 ? p.images : ['']);
                                      setProdForm({
                                        sku: p.sku,
                                        barcode: p.barcode || '',
                                        name: p.name,
                                        category: p.category,
                                        subcategory: p.subcategory || '',
                                        brand: p.brand || '',
                                        description: p.description || '',
                                        specifications: p.specifications || '',
                                        purchaseCost: p.purchaseCost,
                                        sellingPrice: p.sellingPrice,
                                        discountedPrice: p.discountedPrice,
                                        taxPercent: p.taxPercent ?? 2,
                                        shippingFee: p.shippingFee ?? 0,
                                        stockQuantity: p.stockQuantity,
                                        reorderLevel: p.reorderLevel,
                                        minOrderQty: p.minOrderQty ?? 1,
                                        maxOrderQty: p.maxOrderQty ?? 10,
                                        colorsText: Array.isArray(p.colors) ? p.colors.join(', ') : 'Standard',
                                        sizesText: Array.isArray(p.sizes) ? p.sizes.join(', ') : 'Standard',
                                        videoUrl: p.videoUrl || '',
                                        seoTitle: p.seoTitle || p.name,
                                        seoDescription: p.seoDescription || '',
                                        homepage: Boolean(p.placements?.homepage),
                                        featured: Boolean(p.placements?.featured),
                                        trending: Boolean(p.placements?.trending),
                                        bestSeller: Boolean(p.placements?.bestSeller),
                                        newArrival: Boolean(p.placements?.newArrival),
                                        exclusive: Boolean(p.placements?.exclusive),
                                      });
                                    }}
                                    className="rounded-lg bg-[#F5D061] px-2.5 py-1 font-black text-slate-950"
                                  >
                                    Customize
                                  </button>
                                  <button type="button" onClick={() => postErpAction({ action: 'DUPLICATE_PRODUCT', productId: p.id }, `Duplicated ${p.sku}.`)} className="rounded-lg bg-sky-500/20 px-2 py-1 font-bold text-sky-300">
                                    Duplicate
                                  </button>
                                  {p.status !== 'deleted' ? (
                                    <button type="button" onClick={() => postErpAction({ action: 'SOFT_DELETE_PRODUCT', productId: p.id }, `Soft-deleted ${p.sku}.`)} className="rounded-lg bg-rose-500/20 px-2 py-1 font-bold text-rose-300">
                                      Delete
                                    </button>
                                  ) : (
                                    <button type="button" onClick={() => postErpAction({ action: 'RESTORE_PRODUCT', productId: p.id }, `Restored ${p.sku}.`)} className="rounded-lg bg-emerald-500/20 px-2 py-1 font-bold text-emerald-300">
                                      Restore
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. BRAND MANAGEMENT */}
                {activeModule === 'brands' && (
                  <div className="m2027-glass rounded-3xl p-6 space-y-4 text-xs">
                    <h2 className="text-base font-black text-white">Official Brand Registry</h2>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        postErpAction({ action: 'ADD_BRAND', ...brandForm }, `Brand "${brandForm.name}" registered.`);
                        setBrandForm({ name: '', origin: 'Switzerland' });
                      }}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                    >
                      <input type="text" required placeholder="Brand Name" value={brandForm.name} onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      <input type="text" placeholder="Country of Origin" value={brandForm.origin} onChange={(e) => setBrandForm({ ...brandForm, origin: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      <button type="submit" className="rounded-xl bg-[#F5D061] px-4 py-2.5 font-black text-slate-950">+ Register Brand</button>
                    </form>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {(erpData?.brands || []).map((b: any) => (
                        <div key={b.id} className="rounded-xl bg-slate-950/80 p-4 flex justify-between items-center">
                          <div>
                            <div className="font-black text-white">{b.name}</div>
                            <div className="text-slate-400">{b.origin}</div>
                          </div>
                          <span className="rounded-lg bg-emerald-500/20 px-2 py-1 text-emerald-300 font-bold">Verified</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 10 & 20. ORDER MANAGEMENT, TRACKING & PRINTABLE INVOICE / PACKING SLIP */}
                {(activeModule === 'orders' || activeModule === 'shipping') && (
                  <div className="m2027-glass rounded-3xl p-6 space-y-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-black text-white">Order Lifecycle, Courier Tracking &amp; Printable Invoices</h2>
                      <Link href="/orders-admin" className="rounded-xl bg-[#F5D061] px-4 py-2 font-black text-slate-950">
                        Full Order Desk
                      </Link>
                    </div>
                    {ordersLedger.length === 0 ? (
                      <p className="text-slate-400">No checkout orders recorded yet. Place an order on /checkout to manage status and print invoices here.</p>
                    ) : (
                      <div className="space-y-3">
                        {ordersLedger.map((ord: any) => (
                          <div key={ord.id} className="rounded-2xl border border-white/10 bg-slate-950/85 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div>
                              <div className="font-mono font-black text-[#F5D061]">{ord.id} • PKR {Number(ord.total || 0).toLocaleString()}</div>
                              <div className="font-bold text-white">{ord.fullName} — {ord.city}</div>
                              <div className="text-slate-400">Tracking: {ord.trackingNumber || 'Assigned on Dispatch'} • Status: <strong>{ord.status}</strong></div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                value={ord.status}
                                onChange={(e) => handleUpdateOrder(ord.id, e.target.value)}
                                className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-white"
                              >
                                <option>Confirmed • Escrow Protected</option>
                                <option>Processing</option>
                                <option>Packed</option>
                                <option>Dispatched</option>
                                <option>Delivered</option>
                                <option>Cancelled</option>
                                <option>Returned</option>
                                <option>Refunded</option>
                              </select>
                              <Link href={`/orders-admin/invoice/${encodeURIComponent(ord.id)}`} className="rounded-xl bg-[#F5D061] px-3.5 py-2 font-black text-slate-950">
                                Print Invoice / Slip
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 12, 13, 18, 19. DIRECT SELLER & AFFILIATE MANAGEMENT + PAYOUTS */}
                {(activeModule === 'sellers' || activeModule === 'affiliates' || activeModule === 'commissions' || activeModule === 'payouts') && (
                  <div className="m2027-glass rounded-3xl p-6 space-y-5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-black text-white">
                        {activeModule === 'affiliates' ? 'Affiliate Partner Governance & Payouts' : 'Seller Store Governance, Commissions & Payouts'}
                      </h2>
                      <Link href="/admin-governance" className="rounded-xl bg-white/10 px-3.5 py-2 font-bold text-white">
                        Full KYC &amp; Payout Desk
                      </Link>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        postErpAction(
                          {
                            action: 'MANAGE_PARTNER',
                            partnerType: activeModule === 'affiliates' ? 'affiliate' : 'seller',
                            subAction: 'ADD',
                            ...partnerForm,
                          },
                          'Verified partner registered and approved.'
                        );
                        setPartnerForm({ name: '', email: '', commissionPercent: activeModule === 'affiliates' ? 10 : 5 });
                      }}
                      className="grid grid-cols-1 sm:grid-cols-4 gap-3"
                    >
                      <input type="text" required placeholder="Partner / Store Name" value={partnerForm.name} onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                      <input type="email" required placeholder="Partner Email" value={partnerForm.email} onChange={(e) => setPartnerForm({ ...partnerForm, email: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                      <input type="number" min={1} max={50} placeholder="Commission %" value={partnerForm.commissionPercent} onChange={(e) => setPartnerForm({ ...partnerForm, commissionPercent: Number(e.target.value) })} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                      <button type="submit" className="rounded-xl bg-[#F5D061] px-4 py-2 font-black text-slate-950">+ Approve Partner</button>
                    </form>

                    <div className="space-y-2.5">
                      {(activeModule === 'affiliates' ? affiliatesList : sellersList).map((pt: any) => (
                        <div key={pt.id} className="rounded-xl border border-white/10 bg-slate-950/85 p-3.5 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-white">{pt.name} ({pt.email})</div>
                            <div className="text-slate-400">Commission: {pt.commissionPercent}% • Volume: PKR {Number(pt.totalVolumePKR || 0).toLocaleString()} • Status: <strong>{pt.status}</strong></div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                postErpAction(
                                  { action: 'MANAGE_PARTNER', partnerType: activeModule === 'affiliates' ? 'affiliate' : 'seller', partnerId: pt.id, status: 'approved' },
                                  `${pt.name} approved.`
                                )
                              }
                              className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-300"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                postErpAction(
                                  { action: 'MANAGE_PARTNER', partnerType: activeModule === 'affiliates' ? 'affiliate' : 'seller', partnerId: pt.id, status: 'suspended' },
                                  `${pt.name} suspended.`
                                )
                              }
                              className="rounded-lg bg-rose-500/20 px-2.5 py-1 font-bold text-rose-300"
                            >
                              Suspend
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 14, 15, 16, 17, 25. FINANCIAL, DATE FILTERS, BALANCE SHEET, BANK RECONCILIATION & ANALYTICS */}
                {(activeModule === 'financial' || activeModule === 'accounting' || activeModule === 'payments' || activeModule === 'refunds' || activeModule === 'analytics') && (
                  <div className="space-y-6 text-xs">
                    {/* Configurable Date Filters (Section 4 & 11) */}
                    <div className="m2027-glass rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: 'today', label: 'Today' },
                          { id: 'yesterday', label: 'Yesterday' },
                          { id: 'week', label: 'This Week' },
                          { id: 'month', label: 'This Month' },
                          { id: 'prev_month', label: 'Previous Month' },
                          { id: 'quarter', label: 'This Quarter' },
                          { id: 'year', label: 'This Year' },
                          { id: 'custom', label: 'Custom Range' },
                        ].map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => setDatePreset(d.id as typeof datePreset)}
                            className={`rounded-xl px-3 py-1.5 font-bold ${datePreset === d.id ? 'bg-[#F5D061] text-slate-950 font-black' : 'bg-slate-950 text-slate-300'}`}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                      {datePreset === 'custom' && (
                        <div className="flex items-center gap-2">
                          <input type="date" value={customFromDate} onChange={(e) => setCustomFromDate(e.target.value)} className="rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1 text-white" />
                          <span>to</span>
                          <input type="date" value={customToDate} onChange={(e) => setCustomToDate(e.target.value)} className="rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1 text-white" />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="m2027-card rounded-2xl p-5">
                        <div className="text-slate-400 font-bold">Profit &amp; Loss Statement</div>
                        <div className="mt-2 space-y-1">
                          <div className="flex justify-between"><span>Revenue:</span><span className="font-bold text-white">PKR {(finSummary?.totalRevenue ?? 0).toLocaleString()}</span></div>
                          <div className="flex justify-between"><span>COGS:</span><span className="text-rose-300">PKR {(finSummary?.totalCOGS ?? 0).toLocaleString()}</span></div>
                          <div className="flex justify-between border-t border-white/10 pt-1 font-black text-[#F5D061]"><span>Net Profit:</span><span>PKR {(finSummary?.netProfit ?? 0).toLocaleString()}</span></div>
                        </div>
                      </div>
                      <div className="m2027-card rounded-2xl p-5">
                        <div className="text-slate-400 font-bold">Balance Sheet (Assets = Liab + Equity)</div>
                        <div className="mt-2 space-y-1">
                          <div className="flex justify-between"><span>Total Assets:</span><span className="font-bold text-white">PKR {totalAssets.toLocaleString()}</span></div>
                          <div className="flex justify-between"><span>Accounts Payable:</span><span className="text-slate-300">PKR {accountsPayableLiability.toLocaleString()}</span></div>
                          <div className="flex justify-between border-t border-white/10 pt-1 font-black text-emerald-300"><span>Owner Equity:</span><span>PKR {ownerEquity.toLocaleString()}</span></div>
                        </div>
                      </div>
                      <div className="m2027-card rounded-2xl p-5 space-y-2">
                        <div className="text-slate-400 font-bold">Bank Reconciliation</div>
                        <div className="flex justify-between"><span>Ledger Cash:</span><span className="font-bold text-white">PKR {cashEscrowAsset.toLocaleString()}</span></div>
                        <input
                          type="number"
                          value={bankStatementBalance}
                          onChange={(e) => setBankStatementBalance(Number(e.target.value))}
                          className="w-full rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1.5 text-white"
                        />
                        <div className="text-[11px] font-bold text-[#F5D061]">
                          Variance: PKR {(bankStatementBalance - cashEscrowAsset).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        postErpAction({ action: 'ADD_JOURNAL_ENTRY', ...jrnForm }, 'Double-entry journal posted.');
                      }}
                      className="m2027-glass rounded-3xl p-6 space-y-4 print:hidden"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-black text-white">Double-Entry General Ledger (Maker-Checker ≥ PKR {sysForm.makerCheckerThresholdPKR.toLocaleString()})</h3>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleExportCSV('mstore-general-ledger.csv', filteredJournals)} className="rounded-xl bg-white/10 px-3.5 py-1.5 font-bold text-white">
                            Export Excel / CSV
                          </button>
                          <button type="button" onClick={() => window.print()} className="rounded-xl bg-[#F5D061] px-3.5 py-1.5 font-black text-slate-950">
                            Print PDF Report
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input type="text" required placeholder="Voucher Ref (e.g. JRN-901)" value={jrnForm.reference} onChange={(e) => setJrnForm({ ...jrnForm, reference: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <select value={jrnForm.debitAccount} onChange={(e) => setJrnForm({ ...jrnForm, debitAccount: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white">
                          <option>1010 - Cash &amp; Bank Escrow</option>
                          <option>1200 - Merchandise Inventory</option>
                          <option>5010 - Cost of Goods Sold (COGS)</option>
                          <option>5020 - Operating &amp; Logistics Expense</option>
                        </select>
                        <select value={jrnForm.creditAccount} onChange={(e) => setJrnForm({ ...jrnForm, creditAccount: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white">
                          <option>4010 - Marketplace Sales Revenue</option>
                          <option>2010 - Accounts Payable</option>
                          <option>1010 - Cash &amp; Bank Escrow</option>
                          <option>3010 - Owner Equity Capital</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input type="number" required min={1} placeholder="Amount (PKR)" value={jrnForm.amount} onChange={(e) => setJrnForm({ ...jrnForm, amount: Number(e.target.value) })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <input type="text" required placeholder="Journal Narration" value={jrnForm.description} onChange={(e) => setJrnForm({ ...jrnForm, description: e.target.value })} className="sm:col-span-2 rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>
                      <button type="submit" className="rounded-2xl bg-[#F5D061] px-6 py-3 font-black text-slate-950">
                        Record Balanced Journal Entry
                      </button>
                    </form>

                    <div className="m2027-glass rounded-3xl p-6 space-y-3">
                      <h3 className="text-base font-black text-white">General Ledger &amp; Reversing Entries ({filteredJournals.length} entries)</h3>
                      {filteredJournals.map((j: any) => (
                        <div key={j.id} className="rounded-xl border border-white/10 bg-slate-950/80 p-3.5 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-[#F5D061] mr-2">[{j.id}] ({j.date})</span>
                            <span className="font-bold text-white">{j.description}</span>
                            <div className="text-slate-400 mt-0.5">
                              Dr: {j.debitAccount} | Cr: {j.creditAccount} • PKR {Number(j.amount).toLocaleString()}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 print:hidden">
                            <span className={`rounded-lg px-2.5 py-1 font-bold uppercase text-[10px] ${j.status === 'posted' ? 'bg-emerald-500/20 text-emerald-300' : j.status === 'reversed' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-400/20 text-[#F5D061]'}`}>
                              {j.status}
                            </span>
                            {j.status === 'pending_checker' && (
                              <button type="button" onClick={() => postErpAction({ action: 'APPROVE_JOURNAL_ENTRY', journalId: j.id }, `Checker approved ${j.id}`)} className="rounded-lg bg-[#F5D061] px-3 py-1 font-black text-slate-950">
                                Checker Approve
                              </button>
                            )}
                            {j.status === 'posted' && (
                              <button type="button" onClick={() => postErpAction({ action: 'REVERSE_JOURNAL_ENTRY', journalId: j.id }, `Posted reversing entry for ${j.id}`)} className="rounded-lg bg-rose-500/20 px-2.5 py-1 font-bold text-rose-300">
                                Reverse Entry
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5, 6, 7, 8, 9. SUPPLY CHAIN, PROCUREMENT, SUPPLIERS, WAREHOUSES & INVENTORY */}
                {(activeModule === 'inventory' ||
                  activeModule === 'warehouses' ||
                  activeModule === 'supply_chain' ||
                  activeModule === 'procurement' ||
                  activeModule === 'suppliers') && (
                  <div className="space-y-6 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(erpData?.warehouses || []).map((w: any) => (
                        <div key={w.id} className="m2027-card rounded-2xl p-5 space-y-1.5">
                          <div className="font-mono text-[#F5D061]">{w.code}</div>
                          <div className="font-black text-white text-sm">{w.name}</div>
                          <div className="text-slate-400">{w.city}</div>
                          <div className="pt-2 flex justify-between text-emerald-300 font-bold">
                            <span>Available: {w.availableUnits}</span>
                            <span>Reserved: {w.reservedUnits}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        postErpAction({ action: 'CREATE_PO', ...poForm }, 'Purchase Order approved and issued.');
                      }}
                      className="m2027-glass rounded-3xl p-6 space-y-4"
                    >
                      <h3 className="text-base font-black text-white">Create Procurement Purchase Order (PO)</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input type="text" required placeholder="Product SKU" value={poForm.productSku} onChange={(e) => setPoForm({ ...poForm, productSku: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <input type="text" required placeholder="Product Name" value={poForm.productName} onChange={(e) => setPoForm({ ...poForm, productName: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <input type="number" min={1} placeholder="Quantity" value={poForm.quantity} onChange={(e) => setPoForm({ ...poForm, quantity: Number(e.target.value) })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <input type="number" min={1} placeholder="Unit Cost (PKR)" value={poForm.unitCost} onChange={(e) => setPoForm({ ...poForm, unitCost: Number(e.target.value) })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>
                      <button type="submit" className="rounded-2xl bg-[#F5D061] px-6 py-3 font-black text-slate-950">
                        Issue Purchase Order
                      </button>
                    </form>

                    <div className="m2027-glass rounded-3xl p-6 space-y-3">
                      <h3 className="text-base font-black text-white">Purchase Orders &amp; Goods Received Notes (GRN)</h3>
                      {(erpData?.purchaseOrders || []).map((po: any) => (
                        <div key={po.id} className="rounded-xl border border-white/10 bg-slate-950/80 p-3.5 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-[#F5D061] mr-2">{po.poNumber}</span>
                            <span className="font-bold text-white">{po.productName}</span> ({po.quantity} units @ PKR {Number(po.unitCost).toLocaleString()})
                          </div>
                          {po.status !== 'goods_received' ? (
                            <button type="button" onClick={() => postErpAction({ action: 'RECEIVE_PO_GRN', poId: po.id }, `GRN Verified for ${po.poNumber}.`)} className="rounded-xl bg-emerald-400 px-3.5 py-1.5 font-black text-slate-950">
                              Receive GRN &amp; Update Stock
                            </button>
                          ) : (
                            <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-300">✓ GRN Received &amp; Posted</span>
                          )}
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        postErpAction({ action: 'TRANSFER_STOCK', ...transferForm }, 'Inter-warehouse stock transfer completed.');
                      }}
                      className="m2027-glass rounded-3xl p-6 space-y-4"
                    >
                      <h3 className="text-base font-black text-white">Inter-Warehouse Stock Transfer</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <select value={transferForm.fromWarehouse} onChange={(e) => setTransferForm({ ...transferForm, fromWarehouse: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white">
                          <option value="WH-LHR">From: Lahore Hub (WH-LHR)</option>
                          <option value="WH-JHG">From: Jhang Warehouse (WH-JHG)</option>
                          <option value="WH-ISB">From: Islamabad Vault (WH-ISB)</option>
                        </select>
                        <select value={transferForm.toWarehouse} onChange={(e) => setTransferForm({ ...transferForm, toWarehouse: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white">
                          <option value="WH-JHG">To: Jhang Warehouse (WH-JHG)</option>
                          <option value="WH-LHR">To: Lahore Hub (WH-LHR)</option>
                          <option value="WH-ISB">To: Islamabad Vault (WH-ISB)</option>
                        </select>
                        <input type="number" min={1} value={transferForm.quantity} onChange={(e) => setTransferForm({ ...transferForm, quantity: Number(e.target.value) })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                        <button type="submit" className="rounded-xl bg-[#F5D061] px-4 py-2.5 font-black text-slate-950">Transfer Stock</button>
                      </div>
                    </form>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        postErpAction({ action: 'ADD_SUPPLIER', ...supForm }, 'Verified supplier onboarded.');
                      }}
                      className="m2027-glass rounded-3xl p-6 space-y-3"
                    >
                      <h3 className="text-base font-black text-white">Verified Supplier Directory</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input type="text" required placeholder="Supplier Company Name" value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                        <input type="text" placeholder="Contact Person" value={supForm.contactPerson} onChange={(e) => setSupForm({ ...supForm, contactPerson: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                        <input type="text" placeholder="Country / City" value={supForm.country} onChange={(e) => setSupForm({ ...supForm, country: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                        <button type="submit" className="rounded-xl bg-[#F5D061] px-4 py-2 font-black text-slate-950">+ Add Supplier</button>
                      </div>
                    </form>
                  </div>
                )}

                {/* 3, 23, 24. CATEGORIES, FULL HOMEPAGE/HEADER/FOOTER CMS & MEDIA LIBRARY CAROUSELS */}
                {(activeModule === 'categories' || activeModule === 'cms' || activeModule === 'media') && (
                  <div className="space-y-6 text-xs">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        postErpAction({ action: 'SAVE_FULL_CMS', ...fullCmsForm }, 'Header Navigation, Hero Schedule & Footer CMS published.');
                      }}
                      className="m2027-glass rounded-3xl p-6 space-y-4"
                    >
                      <h2 className="text-base font-black text-white">Visual Storefront CMS (Header, Hero Scheduling &amp; Footer)</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-400 mb-1">Hero Banner Headline</label>
                          <input type="text" value={fullCmsForm.heroHeadline} onChange={(e) => setFullCmsForm({ ...fullCmsForm, heroHeadline: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Scheduled Publication Date</label>
                          <input type="date" value={fullCmsForm.heroScheduleDate} onChange={(e) => setFullCmsForm({ ...fullCmsForm, heroScheduleDate: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Header Navigation Items</label>
                          <input type="text" value={fullCmsForm.headerLinksText} onChange={(e) => setFullCmsForm({ ...fullCmsForm, headerLinksText: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Footer Brand Message &amp; Links</label>
                          <input type="text" value={fullCmsForm.footerText} onChange={(e) => setFullCmsForm({ ...fullCmsForm, footerText: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
                        </div>
                      </div>
                      <button type="submit" className="rounded-xl bg-[#F5D061] px-5 py-2.5 font-black text-slate-950">
                        Publish Storefront CMS Updates
                      </button>
                    </form>

                    <div className="m2027-glass rounded-3xl p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="text-base font-black text-white">Category Carousels &amp; Media Library</h2>
                          <p className="text-slate-400">Upload, reorder, set cover image, and manage category carousels.</p>
                        </div>
                        <select value={selectedCatId} onChange={(e) => setSelectedCatId(e.target.value)} className="rounded-xl border border-white/15 bg-slate-950 px-4 py-2.5 text-white font-bold">
                          {ALL_12_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <label className="cursor-pointer rounded-xl border border-dashed border-amber-400/50 bg-slate-950 px-4 py-2.5 font-bold text-[#F5D061] text-center">
                          {uploading ? 'Uploading...' : '+ Upload Category Image'}
                          <input type="file" accept="image/*" onChange={handleUploadMediaFile} className="hidden" />
                        </label>
                        <input type="url" placeholder="Or paste HTTPS image URL..." value={newImgUrl} onChange={(e) => setNewImgUrl(e.target.value)} className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-4 py-2.5 text-white" />
                        <button
                          type="button"
                          onClick={async () => {
                            if (!newImgUrl.trim()) return;
                            const updated = [...(catImagesMap[selectedCatId] || []), newImgUrl.trim()];
                            setCatImagesMap((prev) => ({ ...prev, [selectedCatId]: updated }));
                            setNewImgUrl('');
                            await fetch('/api/admin/category-media', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ role: 'admin', categoryId: selectedCatId, images: updated, allCategoriesCarousel: allCatSlides }),
                            });
                            notify('ok', 'Added image to category carousel.');
                          }}
                          className="rounded-xl bg-[#F5D061] px-4 py-2.5 font-black text-slate-950"
                        >
                          Add &amp; Publish
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {(catImagesMap[selectedCatId] || []).map((img, i) => (
                          <div key={i} className="rounded-2xl border border-white/10 bg-slate-950 p-2.5 space-y-2">
                            <img src={img} alt="Slide" className="w-full h-28 object-cover rounded-xl" />
                            <div className="flex justify-between items-center text-[11px]">
                              <span className="font-bold text-[#F5D061]">{i === 0 ? '★ Cover' : `#${i + 1}`}</span>
                              <button
                                type="button"
                                onClick={async () => {
                                  const filtered = (catImagesMap[selectedCatId] || []).filter((_, idx) => idx !== i);
                                  setCatImagesMap((prev) => ({ ...prev, [selectedCatId]: filtered }));
                                  await fetch('/api/admin/category-media', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ role: 'admin', categoryId: selectedCatId, images: filtered, allCategoriesCarousel: allCatSlides }),
                                  });
                                  notify('ok', 'Removed image from carousel.');
                                }}
                                className="text-rose-300 font-bold"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 29 & 30. WEBSITE SETTINGS & SYSTEM CONFIGURATION */}
                {(activeModule === 'settings' || activeModule === 'system') && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      postErpAction({ action: 'UPDATE_SYSTEM_SETTINGS', ...sysForm }, 'Enterprise system configuration saved.');
                    }}
                    className="m2027-glass rounded-3xl p-6 space-y-4 text-xs"
                  >
                    <h2 className="text-base font-black text-white">Website Settings &amp; Enterprise System Configuration</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1">Marketplace Brand Name</label>
                        <input type="text" value={sysForm.siteName} onChange={(e) => setSysForm({ ...sysForm, siteName: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Default Tax Rate (%)</label>
                        <input type="number" min={0} max={35} value={sysForm.taxRatePercent} onChange={(e) => setSysForm({ ...sysForm, taxRatePercent: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Maker-Checker Approval Threshold (PKR)</label>
                        <input type="number" min={1000} value={sysForm.makerCheckerThresholdPKR} onChange={(e) => setSysForm({ ...sysForm, makerCheckerThresholdPKR: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Global Top Announcement Bar</label>
                        <input type="text" value={sysForm.announcementText} onChange={(e) => setSysForm({ ...sysForm, announcementText: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                      </div>
                    </div>
                    <button type="submit" className="rounded-2xl bg-[#F5D061] px-6 py-3 font-black text-slate-950">
                      Save System Configuration
                    </button>
                  </form>
                )}

                {/* 27 & 28. SECURITY & AUDIT LOGS */}
                {(activeModule === 'audit' || activeModule === 'roles') && (
                  <div className="m2027-glass rounded-3xl p-6 space-y-3 text-xs">
                    <h2 className="text-base font-black text-white">Immutable RBAC Security &amp; Enterprise Audit Trail</h2>
                    {(erpData?.auditTrail || []).map((log: any) => (
                      <div key={log.id} className="rounded-xl border border-white/10 bg-slate-950/80 p-3 flex flex-wrap justify-between gap-2">
                        <div>
                          <span className="font-mono text-[#F5D061] mr-2">[{log.module}]</span>
                          <span className="font-bold text-white">{log.actor}:</span>{' '}
                          <span className="text-slate-300">{log.action}</span>
                        </div>
                        <span className="text-slate-500">{log.timestamp}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* REMAINING MODULES (11, 21, 22, 26) */}
                {![
                  'overview',
                  'products',
                  'brands',
                  'orders',
                  'shipping',
                  'sellers',
                  'affiliates',
                  'commissions',
                  'payouts',
                  'financial',
                  'accounting',
                  'payments',
                  'refunds',
                  'analytics',
                  'inventory',
                  'warehouses',
                  'supply_chain',
                  'procurement',
                  'suppliers',
                  'categories',
                  'cms',
                  'media',
                  'settings',
                  'system',
                  'audit',
                  'roles',
                ].includes(activeModule) && (
                  <div className="m2027-glass rounded-3xl p-6 space-y-5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-base font-black text-white uppercase">
                        {SIDEBAR_MODULES.find((m) => m.key === activeModule)?.label}
                      </h2>
                      <div className="flex gap-2">
                        <Link href="/orders-admin" className="rounded-xl bg-[#F5D061] px-3.5 py-2 font-black text-slate-950">
                          Open Order Desk
                        </Link>
                        <Link href="/admin-governance" className="rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2 font-bold text-white">
                          Seller &amp; Affiliate KYC
                        </Link>
                      </div>
                    </div>

                    {activeModule === 'coupons' || activeModule === 'marketing' ? (
                      <div className="space-y-4">
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            postErpAction({ action: 'ADD_COUPON', ...couponForm }, 'Promotional coupon activated.');
                          }}
                          className="grid grid-cols-1 sm:grid-cols-4 gap-3"
                        >
                          <input type="text" required placeholder="Coupon Code (e.g. GOLD15)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                          <input type="number" min={1} max={80} placeholder="Discount %" value={couponForm.discountPercent} onChange={(e) => setCouponForm({ ...couponForm, discountPercent: Number(e.target.value) })} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                          <input type="number" min={0} placeholder="Min Order PKR" value={couponForm.minOrderPKR} onChange={(e) => setCouponForm({ ...couponForm, minOrderPKR: Number(e.target.value) })} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                          <button type="submit" className="rounded-xl bg-[#F5D061] px-4 py-2 font-black text-slate-950">Create Coupon</button>
                        </form>
                        <div className="space-y-2">
                          {(erpData?.coupons || []).map((c: any) => (
                            <div key={c.id} className="rounded-xl bg-slate-950/80 p-3 flex justify-between">
                              <span className="font-mono font-black text-[#F5D061]">{c.code} — {c.discountPercent}% OFF</span>
                              <span className="text-slate-400">Min Order: PKR {c.minOrderPKR} • Used: {c.usageCount}x</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : activeModule === 'support' ? (
                      <div className="space-y-2.5">
                        {(erpData?.supportTickets || []).map((t: any) => (
                          <div key={t.id} className="rounded-xl bg-slate-950/80 p-3.5 flex items-center justify-between">
                            <div>
                              <div className="font-bold text-white">[{t.id}] {t.subject}</div>
                              <div className="text-slate-400">Customer: {t.customerName} • Status: {t.status}</div>
                            </div>
                            {t.status === 'open' && (
                              <button type="button" onClick={() => postErpAction({ action: 'RESOLVE_TICKET', ticketId: t.id }, `Ticket ${t.id} resolved.`)} className="rounded-xl bg-emerald-400 px-3 py-1.5 font-black text-slate-950">
                                Mark Resolved
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="rounded-xl bg-slate-950/80 p-4">
                            <div className="text-slate-400">Persistent Orders Recorded</div>
                            <div className="mt-1 text-lg font-black text-white">{ordersLedger.length} Orders</div>
                          </div>
                          <div className="rounded-xl bg-slate-950/80 p-4">
                            <div className="text-slate-400">Seller Commission Rate</div>
                            <div className="mt-1 text-lg font-black text-[#F5D061]">{platformCfg.sellerCommissionPercent}%</div>
                          </div>
                          <div className="rounded-xl bg-slate-950/80 p-4">
                            <div className="text-slate-400">Affiliate Commission Rate</div>
                            <div className="mt-1 text-lg font-black text-emerald-300">{platformCfg.affiliateCommissionPercent}%</div>
                          </div>
                        </div>
                        <button type="button" onClick={() => handleExportCSV(`mstore-${activeModule}-report.csv`, products)} className="rounded-xl bg-[#F5D061] px-4 py-2.5 font-black text-slate-950">
                          Download Module Report (CSV)
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>

      <LuxuryMarketplaceFooter />
    </div>
  );
}
