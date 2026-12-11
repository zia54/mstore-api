'use client';

import React, { useMemo, useState } from 'react';
import { ALL_12_CATEGORIES } from '@/components/CategoryHeroShowcase';

export interface ProductVariantItem {
  id: string;
  label: string;
  color: string;
  size: string;
  model: string;
  storage: string;
  price: number;
  stock: number;
}

export interface ProductAuditItem {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  details: string;
}

interface Props {
  products: any[];
  ordersLedger: any[];
  activeRole: string;
  postErpAction: (payload: Record<string, unknown>, successText: string) => Promise<boolean>;
  notify: (type: 'ok' | 'err', text: string) => void;
  handleExportCSV: (filename: string, rows: Array<Record<string, unknown>>) => void;
}

const ALL_STATUSES = [
  'published',
  'active',
  'draft',
  'pending_approval',
  'inactive',
  'out_of_stock',
  'rejected',
  'deleted',
  'archived',
] as const;


const GENERATED_168_STOREFRONT_CATALOG = ALL_12_CATEGORIES.flatMap((cat, cIdx) =>
  Array.from({ length: 14 }, (_, idx) => {
    const num = cIdx * 14 + idx + 1;
    const basePrice = 4500 + ((num * 1350) % 42000);
    return {
      id: `prod-seed-${cat.id}-${idx + 1}`,
      sku: `MST-SEED-${String(num).padStart(3, '0')}`,
      barcode: `896400${String(100000 + num)}`,
      name: `${cat.name.split('&')[0].trim()} Signature Edition #${idx + 1}`,
      category: cat.name,
      subcategory: 'Flagship Collection',
      brand: ['Aurelius Geneva', 'Vortex Acoustics', 'Valenti Milano', 'Maison Al-Noor', 'Casa Lumiere'][num % 5],
      ownerType: 'admin',
      sellerName: 'M STORE Official',
      isDemo: true,
      description: `Premium ${cat.name} catalog item #${idx + 1} with official M STORE verification.`,
      sellingPrice: basePrice,
      discountedPrice: Math.round(basePrice * 0.86),
      purchaseCost: Math.round(basePrice * 0.58),
      taxPercent: 2,
      shippingFee: 0,
      stockQuantity: 10 + (num % 35),
      reorderLevel: 5,
      colors: ['Obsidian Black', 'Champagne Gold'],
      sizes: ['Standard'],
      images: [cat.heroImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85'],
      status: 'published',
      placements: { homepage: idx < 2, featured: idx < 4, trending: idx % 2 === 0, bestSeller: idx % 3 === 0, newArrival: idx < 3, exclusive: idx === 0 },
      updatedAt: '2026-12-11T12:00:00.000Z',
    };
  })
);

export function AdminAdvancedProductManager({
  products,
  ordersLedger,
  activeRole,
  postErpAction,
  notify,
  handleExportCSV,
}: Props) {
  // View Tabs: Active Catalog vs Trash vs Demo/Dummy vs Seller Submissions
  const [viewTab, setViewTab] = useState<'all_active' | 'trash' | 'demo' | 'seller'>('all_active');

  // Search, Filters, Sorting & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [ownerFilter, setOwnerFilter] = useState('ALL');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'updated_desc' | 'price_asc' | 'price_desc' | 'stock_asc' | 'name_asc'>('updated_desc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Bulk Selection & Bulk Action Controls
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkCategoryValue, setBulkCategoryValue] = useState(ALL_12_CATEGORIES[0].name);
  const [bulkBrandValue, setBulkBrandValue] = useState('');

  // Guided 7-Step Form Modal / Drawer State (Add / Edit / Customize)
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<'add' | 'edit' | 'customize'>('add');
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Side Details Drawer
  const [inspectProduct, setInspectProduct] = useState<any | null>(null);

  // Image Gallery & Upload State
  const [imagesList, setImagesList] = useState<string[]>([
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85',
  ]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  // Variants Builder State
  const [variantsList, setVariantsList] = useState<ProductVariantItem[]>([]);
  const [varDraft, setVarDraft] = useState({
    color: 'Gold',
    size: 'Standard',
    model: '2026 Edition',
    storage: '256GB',
    price: 25000,
    stock: 10,
  });

  // Full 7-Step Form Fields
  const [form, setForm] = useState({
    // Step 1: Basic Info
    name: '',
    shortDescription: '',
    description: '',
    category: ALL_12_CATEGORIES[0].name,
    subcategory: 'Flagship Series',
    brand: 'Aurelius Geneva',
    productType: 'Physical Product',
    ownerType: 'admin' as 'admin' | 'seller',
    sellerName: 'M STORE Official',
    isDemo: false,
    // Step 3: Pricing
    sellingPrice: 24500,
    discountedPrice: 22900,
    purchaseCost: 15000,
    taxPercent: 2,
    discountLabel: 'Executive Privilege Offer',
    // Step 4: Inventory
    sku: '',
    barcode: '',
    stockQuantity: 15,
    stockStatus: 'in_stock',
    reorderLevel: 5,
    allowBackorders: false,
    minOrderQty: 1,
    maxOrderQty: 10,
    // Step 5: Variations summary
    colorsText: 'Champagne Gold, Obsidian Black',
    sizesText: 'Standard',
    modelsText: 'Standard',
    storageText: 'N/A',
    // Step 6: Shipping & Specs
    weightKg: 0.8,
    dimensions: '22 x 16 x 10 cm',
    shippingClass: 'Insured Express Courier',
    shippingFee: 0,
    specifications: '',
    material: 'Aerospace Grade Alloy & Sapphire',
    warranty: '2 Years International Official Warranty',
    // Step 7: Publishing & Customize
    status: 'published',
    schedulePublishDate: '',
    badgeText: 'VERIFIED LUXURY',
    displayOrder: 1,
    layoutStyle: 'Executive Gallery',
    relatedSkus: '',
    crossSellSkus: '',
    upsellSkus: '',
    seoTitle: '',
    seoDescription: '',
    homepage: true,
    featured: true,
    trending: false,
    bestSeller: false,
    newArrival: true,
    exclusive: false,
  });

  const isDemoProduct = (p: any) =>
    Boolean(p?.isDemo) ||
    String(p?.id || '').startsWith('prod-seed-') ||
    String(p?.sku || '').startsWith('MST-SEED-');

  const openAddForm = () => {
    setEditorMode('add');
    setEditingId(null);
    setActiveStep(1);
    setImagesList(['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85']);
    setVariantsList([]);
    setForm({
      name: '',
      shortDescription: '',
      description: '',
      category: ALL_12_CATEGORIES[0].name,
      subcategory: 'Flagship Series',
      brand: 'Aurelius Geneva',
      productType: 'Physical Product',
      ownerType: 'admin',
      sellerName: 'M STORE Official',
      isDemo: false,
      sellingPrice: 24500,
      discountedPrice: 22900,
      purchaseCost: 15000,
      taxPercent: 2,
      discountLabel: '',
      sku: `MST-${Math.floor(1000 + Math.random() * 9000)}`,
      barcode: '',
      stockQuantity: 15,
      stockStatus: 'in_stock',
      reorderLevel: 5,
      allowBackorders: false,
      minOrderQty: 1,
      maxOrderQty: 10,
      colorsText: 'Champagne Gold, Obsidian Black',
      sizesText: 'Standard',
      modelsText: 'Standard',
      storageText: 'N/A',
      weightKg: 0.8,
      dimensions: '22 x 16 x 10 cm',
      shippingClass: 'Insured Express Courier',
      shippingFee: 0,
      specifications: '',
      material: '',
      warranty: '1 Year Official Warranty',
      status: 'published',
      schedulePublishDate: '',
      badgeText: '',
      displayOrder: 1,
      layoutStyle: 'Executive Gallery',
      relatedSkus: '',
      crossSellSkus: '',
      upsellSkus: '',
      seoTitle: '',
      seoDescription: '',
      homepage: true,
      featured: true,
      trending: false,
      bestSeller: false,
      newArrival: true,
      exclusive: false,
    });
    setEditorOpen(true);
    window.scrollTo({ top: 130, behavior: 'smooth' });
  };

  const openEditOrCustomize = (p: any, mode: 'edit' | 'customize') => {
    setEditorMode(mode);
    setEditingId(p.id);
    setActiveStep(mode === 'customize' ? 7 : 1);
    setImagesList(Array.isArray(p.images) && p.images.length > 0 ? p.images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85']);
    setVariantsList(Array.isArray(p.variants) ? p.variants : []);
    setForm({
      name: p.name || '',
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      category: p.category || ALL_12_CATEGORIES[0].name,
      subcategory: p.subcategory || 'Flagship Series',
      brand: p.brand || 'M STORE',
      productType: p.productType || 'Physical Product',
      ownerType: p.ownerType || 'admin',
      sellerName: p.sellerName || 'M STORE Official',
      isDemo: isDemoProduct(p),
      sellingPrice: Number(p.sellingPrice || 0),
      discountedPrice: Number(p.discountedPrice || 0),
      purchaseCost: Number(p.purchaseCost || 0),
      taxPercent: Number(p.taxPercent ?? 2),
      discountLabel: p.discountLabel || '',
      sku: p.sku || '',
      barcode: p.barcode || '',
      stockQuantity: Number(p.stockQuantity || 0),
      stockStatus: p.stockStatus || (Number(p.stockQuantity || 0) > 0 ? 'in_stock' : 'out_of_stock'),
      reorderLevel: Number(p.reorderLevel ?? 5),
      allowBackorders: Boolean(p.allowBackorders),
      minOrderQty: Number(p.minOrderQty ?? 1),
      maxOrderQty: Number(p.maxOrderQty ?? 10),
      colorsText: Array.isArray(p.colors) ? p.colors.join(', ') : 'Standard',
      sizesText: Array.isArray(p.sizes) ? p.sizes.join(', ') : 'Standard',
      modelsText: Array.isArray(p.models) ? p.models.join(', ') : 'Standard',
      storageText: Array.isArray(p.storageOptions) ? p.storageOptions.join(', ') : 'N/A',
      weightKg: Number(p.weightKg ?? 0.5),
      dimensions: p.dimensions || '20 x 15 x 8 cm',
      shippingClass: p.shippingClass || 'Insured Express Courier',
      shippingFee: Number(p.shippingFee ?? 0),
      specifications: p.specifications || '',
      material: p.material || '',
      warranty: p.warranty || '1 Year Official Warranty',
      status: p.status || 'published',
      schedulePublishDate: p.schedulePublishDate || '',
      badgeText: p.badgeText || '',
      displayOrder: Number(p.displayOrder ?? 1),
      layoutStyle: p.layoutStyle || 'Executive Gallery',
      relatedSkus: p.relatedSkus || '',
      crossSellSkus: p.crossSellSkus || '',
      upsellSkus: p.upsellSkus || '',
      seoTitle: p.seoTitle || p.name || '',
      seoDescription: p.seoDescription || '',
      homepage: Boolean(p.placements?.homepage ?? true),
      featured: Boolean(p.placements?.featured),
      trending: Boolean(p.placements?.trending),
      bestSeller: Boolean(p.placements?.bestSeller),
      newArrival: Boolean(p.placements?.newArrival),
      exclusive: Boolean(p.placements?.exclusive),
    });
    setEditorOpen(true);
    window.scrollTo({ top: 130, behavior: 'smooth' });
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        setImagesList((prev) => [...prev, data.url]);
        notify('ok', 'Product image uploaded to gallery.');
      } else {
        notify('err', data?.error || 'Image upload failed.');
      }
    } catch {
      notify('err', 'Upload network error.');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSaveProductSubmit = async (overrideStatus?: string) => {
    if (!form.name.trim() || !form.sku.trim()) {
      notify('err', 'Product Name and SKU are required.');
      setActiveStep(1);
      return;
    }
    const finalStatus = overrideStatus || (Number(form.stockQuantity) <= 0 && form.status === 'published' ? 'out_of_stock' : form.status);
    const payload = {
      ...(editingId ? { id: editingId } : {}),
      name: form.name.trim(),
      shortDescription: form.shortDescription,
      description: form.description,
      category: form.category,
      subcategory: form.subcategory,
      brand: form.brand,
      productType: form.productType,
      ownerType: form.ownerType,
      sellerName: form.ownerType === 'admin' ? 'M STORE Official' : form.sellerName,
      isDemo: form.isDemo,
      sellingPrice: Number(form.sellingPrice),
      discountedPrice: Number(form.discountedPrice),
      purchaseCost: Number(form.purchaseCost),
      taxPercent: Number(form.taxPercent),
      discountLabel: form.discountLabel,
      sku: form.sku.trim(),
      barcode: form.barcode,
      stockQuantity: Number(form.stockQuantity),
      stockStatus: Number(form.stockQuantity) > 0 ? 'in_stock' : 'out_of_stock',
      reorderLevel: Number(form.reorderLevel),
      allowBackorders: form.allowBackorders,
      minOrderQty: Number(form.minOrderQty),
      maxOrderQty: Number(form.maxOrderQty),
      colors: form.colorsText.split(',').map((s) => s.trim()).filter(Boolean),
      sizes: form.sizesText.split(',').map((s) => s.trim()).filter(Boolean),
      models: form.modelsText.split(',').map((s) => s.trim()).filter(Boolean),
      storageOptions: form.storageText.split(',').map((s) => s.trim()).filter(Boolean),
      variants: variantsList,
      images: imagesList.length > 0 ? imagesList : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85'],
      weightKg: Number(form.weightKg),
      dimensions: form.dimensions,
      shippingClass: form.shippingClass,
      shippingFee: Number(form.shippingFee),
      specifications: form.specifications,
      material: form.material,
      warranty: form.warranty,
      status: finalStatus,
      schedulePublishDate: form.schedulePublishDate,
      badgeText: form.badgeText,
      displayOrder: Number(form.displayOrder),
      layoutStyle: form.layoutStyle,
      relatedSkus: form.relatedSkus,
      crossSellSkus: form.crossSellSkus,
      upsellSkus: form.upsellSkus,
      seoTitle: form.seoTitle || form.name,
      seoDescription: form.seoDescription || form.shortDescription || form.name,
      placements: {
        homepage: form.homepage,
        featured: form.featured,
        trending: form.trending,
        bestSeller: form.bestSeller,
        newArrival: form.newArrival,
        exclusive: form.exclusive,
      },
    };

    const ok = await postErpAction(
      { action: editingId ? 'EDIT_PRODUCT' : 'ADD_PRODUCT', product: payload },
      editingId ? `Product "${form.name}" saved & synced.` : `New product "${form.name}" created (${finalStatus}).`
    );
    if (ok) {
      setEditorOpen(false);
      setEditingId(null);
    }
  };

  // Filtered & Sorted Products
  const mergedAllProducts = useMemo(() => {
    const dbMap = new Map<string, any>();
    for (const item of products) {
      dbMap.set(String(item.id), item);
      if (item.sku) dbMap.set(String(item.sku), item);
    }
    const staticRaw: any[] = Array.isArray([]) && [].length > 0 ? [] : GENERATED_168_STOREFRONT_CATALOG;
    const combined: any[] = [...products];
    for (const raw of staticRaw) {
      const rid = String(raw.id || raw.sku || '');
      const rsku = String(raw.sku || raw.id || '');
      if (!dbMap.has(rid) && !dbMap.has(rsku)) {
        combined.push({
          id: rid || `prod-seed-${combined.length + 1}`,
          sku: rsku || `MST-SEED-${combined.length + 1}`,
          barcode: raw.barcode || '',
          name: raw.name || raw.title || 'Storefront Product',
          category: raw.category || ALL_12_CATEGORIES[0].name,
          subcategory: raw.subcategory || 'General',
          brand: raw.brand || 'M STORE',
          ownerType: raw.ownerType || 'admin',
          sellerName: raw.sellerName || 'M STORE Official',
          isDemo: true,
          description: raw.description || '',
          sellingPrice: Number(raw.sellingPrice ?? raw.price ?? 9900),
          discountedPrice: Number(raw.discountedPrice ?? raw.salePrice ?? 0),
          purchaseCost: Number(raw.purchaseCost ?? 5000),
          taxPercent: Number(raw.taxPercent ?? 2),
          shippingFee: Number(raw.shippingFee ?? 0),
          stockQuantity: Number(raw.stockQuantity ?? raw.stock ?? 15),
          reorderLevel: Number(raw.reorderLevel ?? 5),
          colors: Array.isArray(raw.colors) ? raw.colors : ['Standard'],
          sizes: Array.isArray(raw.sizes) ? raw.sizes : ['Standard'],
          images: Array.isArray(raw.images) && raw.images.length > 0 ? raw.images : [raw.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85'],
          status: raw.status || 'published',
          placements: raw.placements || { homepage: true, featured: true },
          updatedAt: raw.updatedAt || '2026-12-11T12:00:00.000Z',
        });
      }
    }
    return combined;
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = [...mergedAllProducts];

    if (viewTab === 'trash') {
      list = list.filter((p) => p.status === 'deleted');
    } else {
      list = list.filter((p) => p.status !== 'deleted' && p.status !== 'archived');
      if (viewTab === 'demo') list = list.filter((p) => isDemoProduct(p));
      if (viewTab === 'seller') list = list.filter((p) => p.ownerType === 'seller');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          String(p.name || '').toLowerCase().includes(q) ||
          String(p.sku || '').toLowerCase().includes(q) ||
          String(p.id || '').toLowerCase().includes(q) ||
          String(p.brand || '').toLowerCase().includes(q)
      );
    }

    if (categoryFilter !== 'ALL') {
      list = list.filter((p) => p.category === categoryFilter);
    }

    if (ownerFilter !== 'ALL') {
      list = list.filter((p) => (ownerFilter === 'seller' ? p.ownerType === 'seller' : p.ownerType !== 'seller'));
    }

    if (stockFilter === 'IN_STOCK') list = list.filter((p) => Number(p.stockQuantity || 0) > Number(p.reorderLevel ?? 5));
    if (stockFilter === 'LOW_STOCK') list = list.filter((p) => Number(p.stockQuantity || 0) > 0 && Number(p.stockQuantity || 0) <= Number(p.reorderLevel ?? 5));
    if (stockFilter === 'OUT_OF_STOCK') list = list.filter((p) => Number(p.stockQuantity || 0) <= 0);

    if (statusFilter !== 'ALL') {
      list = list.filter((p) => p.status === statusFilter);
    }

    list.sort((a, b) => {
      if (sortBy === 'price_asc') return Number(a.sellingPrice || 0) - Number(b.sellingPrice || 0);
      if (sortBy === 'price_desc') return Number(b.sellingPrice || 0) - Number(a.sellingPrice || 0);
      if (sortBy === 'stock_asc') return Number(a.stockQuantity || 0) - Number(b.stockQuantity || 0);
      if (sortBy === 'name_asc') return String(a.name || '').localeCompare(String(b.name || ''));
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });

    return list;
  }, [mergedAllProducts, viewTab, searchQuery, categoryFilter, ownerFilter, stockFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const trashCount = mergedAllProducts.filter((p) => p.status === 'deleted').length;
  const demoCount = mergedAllProducts.filter((p) => p.status !== 'deleted' && isDemoProduct(p)).length;
  const sellerCount = mergedAllProducts.filter((p) => p.status !== 'deleted' && p.ownerType === 'seller').length;
  const activeCount = mergedAllProducts.filter((p) => p.status !== 'deleted' && p.status !== 'archived').length;

  const isProductLinkedToOrders = (p: any) =>
    ordersLedger.some((o: any) =>
      Array.isArray(o.items) && o.items.some((it: any) => it.id === p.id || it.sku === p.sku || it.name === p.name)
    );

  return (
    <div className="space-y-6 text-xs">
      {/* Top Executive Header & Primary Action Buttons */}
      <div className="m2027-glass rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#F5D061]">
            Enterprise Catalog Engine • RBAC: {activeRole}
          </span>
          <h2 className="mt-1.5 text-xl font-black text-white">Complete Advanced Product Management</h2>
          <p className="text-slate-400">
            Manage individual &amp; bulk products, multi-image galleries, variants, demo listings, seller approvals, Trash &amp; safe permanent deletion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openAddForm}
            className="rounded-2xl bg-gradient-to-r from-amber-300 via-[#F5D061] to-amber-500 px-5 py-3 text-xs font-black text-slate-950 shadow-lg"
          >
            + Add New Product
          </button>
          <button
            type="button"
            onClick={() => handleExportCSV('mstore-complete-catalog.csv', filteredProducts)}
            className="rounded-2xl border border-white/15 bg-slate-900 px-4 py-3 font-bold text-white hover:border-amber-400"
          >
            Export Products (CSV)
          </button>
        </div>
      </div>

      {/* Guided 7-Step Add / Edit / Customize Form */}
      {editorOpen && (
        <div className="m2027-glass rounded-3xl p-6 space-y-5 border border-amber-400/40">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F5D061]">
                {editorMode === 'add' ? 'Guided 7-Step Product Creator' : editorMode === 'customize' ? 'Product Storefront & Layout Customizer' : 'Edit Full Product Record'}
              </span>
              <h3 className="text-lg font-black text-white">
                {editingId ? `${form.name} (${form.sku})` : 'Create New Storefront Product'}
              </h3>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPreviewOpen(!previewOpen)} className="rounded-xl bg-sky-500/20 px-3.5 py-2 font-bold text-sky-200">
                {previewOpen ? 'Hide Preview' : 'Preview Product'}
              </button>
              <button type="button" onClick={() => setEditorOpen(false)} className="rounded-xl bg-white/10 px-3.5 py-2 font-bold text-slate-300">
                Close Form
              </button>
            </div>
          </div>

          {/* Live Preview Box */}
          {previewOpen && (
            <div className="rounded-2xl border border-amber-400/30 bg-slate-950 p-4 flex flex-col sm:flex-row gap-4 items-center">
              <img src={imagesList[0]} alt="Preview" className="w-28 h-28 rounded-xl object-cover border border-white/15" />
              <div className="space-y-1">
                <span className="rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-black text-[#F5D061]">{form.badgeText || form.brand}</span>
                <div className="text-base font-black text-white">{form.name || 'Untitled Product'}</div>
                <div className="text-slate-400">{form.shortDescription || form.description || 'Product description preview...'}</div>
                <div className="font-black text-[#F5D061]">
                  PKR {Number(form.discountedPrice || form.sellingPrice).toLocaleString()}{' '}
                  <span className="text-slate-500 line-through font-normal">PKR {Number(form.sellingPrice).toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* 7-Step Navigation Bar */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { s: 1, t: '1. Basic Info' },
              { s: 2, t: '2. Product Images' },
              { s: 3, t: '3. Pricing & Tax' },
              { s: 4, t: '4. Inventory & SKU' },
              { s: 5, t: '5. Variations' },
              { s: 6, t: '6. Shipping & Specs' },
              { s: 7, t: '7. Customize & Publish' },
            ].map((st) => (
              <button
                key={st.s}
                type="button"
                onClick={() => setActiveStep(st.s as typeof activeStep)}
                className={`rounded-xl px-3.5 py-2 font-bold transition ${
                  activeStep === st.s ? 'bg-[#F5D061] text-slate-950 font-black' : 'bg-slate-950 text-slate-300 hover:text-white'
                }`}
              >
                {st.t}
              </button>
            ))}
          </div>

          {/* STEP 1: BASIC INFORMATION */}
          {activeStep === 1 && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Product Name *</label>
                  <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Aurelius Chronograph" className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Category *</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white">
                    {ALL_12_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Subcategory</label>
                  <input type="text" value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Brand</label>
                  <input type="text" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Product Type</label>
                  <select value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white">
                    <option>Physical Product</option>
                    <option>Variable Product (Multi-Variant)</option>
                    <option>Luxury Collectible</option>
                    <option>Digital / Service</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Listing Ownership &amp; Demo Flag</label>
                  <div className="flex items-center gap-2">
                    <select value={form.ownerType} onChange={(e) => setForm({ ...form, ownerType: e.target.value as 'admin' | 'seller' })} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2.5 text-white">
                      <option value="admin">Admin Owned</option>
                      <option value="seller">Seller Submitted</option>
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-amber-200 font-bold">
                      <input type="checkbox" checked={form.isDemo} onChange={(e) => setForm({ ...form, isDemo: e.target.checked })} />
                      Demo/Dummy
                    </label>
                  </div>
                </div>
              </div>

              {form.ownerType === 'seller' && (
                <div>
                  <label className="block text-slate-400 mb-1">Seller Store Name (Ownership Preserved)</label>
                  <input type="text" value={form.sellerName} onChange={(e) => setForm({ ...form, sellerName: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
                </div>
              )}

              <div>
                <label className="block text-slate-400 mb-1">Short Description</label>
                <input type="text" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} placeholder="Concise summary for product cards & quick view" className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Full Product Description</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Detailed luxury & technical description..." className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
              </div>
            </div>
          )}

          {/* STEP 2: PRODUCT IMAGES & GALLERY REORDER */}
          {activeStep === 2 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <label className="cursor-pointer rounded-xl border border-dashed border-amber-400/50 bg-slate-950 px-4 py-2.5 font-bold text-[#F5D061] text-center">
                  {uploadingImg ? 'Uploading Image...' : '+ Upload Main / Gallery Image'}
                  <input type="file" accept="image/*" onChange={handleImageFileUpload} className="hidden" />
                </label>
                <input type="url" placeholder="Or paste HTTPS image URL..." value={newImageUrl} onChange={(e) => setNewImageUrl(e.target.value)} className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
                <button
                  type="button"
                  onClick={() => {
                    if (!newImageUrl.trim()) return;
                    setImagesList((prev) => [...prev, newImageUrl.trim()]);
                    setNewImageUrl('');
                  }}
                  className="rounded-xl bg-[#F5D061] px-4 py-2 font-black text-slate-950"
                >
                  Add to Gallery
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {imagesList.map((url, idx) => (
                  <div key={idx} className="rounded-2xl border border-white/10 bg-slate-950 p-2.5 space-y-2">
                    <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-28 object-cover rounded-xl" />
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-black text-[#F5D061]">{idx === 0 ? '★ Main Cover' : `Slide #${idx + 1}`}</span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const copy = [...imagesList];
                            [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                            setImagesList(copy);
                          }}
                          className="rounded bg-white/10 px-1.5 py-0.5 disabled:opacity-30"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          disabled={idx === imagesList.length - 1}
                          onClick={() => {
                            const copy = [...imagesList];
                            [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                            setImagesList(copy);
                          }}
                          className="rounded bg-white/10 px-1.5 py-0.5 disabled:opacity-30"
                        >
                          →
                        </button>
                        <button
                          type="button"
                          onClick={() => setImagesList((prev) => prev.filter((_, i) => i !== idx))}
                          className="rounded bg-rose-500/20 px-1.5 py-0.5 font-bold text-rose-300"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: PRICING & TAX */}
          {activeStep === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Regular Price (PKR) *</label>
                <input type="number" min={0} value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Sale Price (PKR)</label>
                <input type="number" min={0} value={form.discountedPrice} onChange={(e) => setForm({ ...form, discountedPrice: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Cost Price (Authorized Admin Only)</label>
                <input
                  type="number"
                  min={0}
                  disabled={!['super_admin', 'finance_admin', 'product_manager'].includes(activeRole)}
                  value={form.purchaseCost}
                  onChange={(e) => setForm({ ...form, purchaseCost: Number(e.target.value) })}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white disabled:opacity-40"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Tax Class / GST (%)</label>
                <input type="number" min={0} max={35} value={form.taxPercent} onChange={(e) => setForm({ ...form, taxPercent: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-400 mb-1">Discount Campaign Label</label>
                <input type="text" value={form.discountLabel} onChange={(e) => setForm({ ...form, discountLabel: e.target.value })} placeholder="e.g. Limited Flagship Offer" className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
              </div>
            </div>
          )}

          {/* STEP 4: INVENTORY & SKU */}
          {activeStep === 4 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">SKU (Unique Code) *</label>
                <input type="text" required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white font-mono" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Barcode / EAN (Optional)</label>
                <input type="text" value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Stock Quantity</label>
                <input type="number" min={0} value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Low Stock Alert Threshold</label>
                <input type="number" min={0} value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Backorders Policy</label>
                <select value={form.allowBackorders ? 'yes' : 'no'} onChange={(e) => setForm({ ...form, allowBackorders: e.target.value === 'yes' })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white">
                  <option value="no">Disallow Backorders</option>
                  <option value="yes">Allow Backorders</option>
                </select>
              </div>
            </div>
          )}

          {/* STEP 5: VARIATIONS (COLORS, SIZES, MODELS, STORAGE + SEPARATE PRICE/STOCK) */}
          {activeStep === 5 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Colors (comma-separated)</label>
                  <input type="text" value={form.colorsText} onChange={(e) => setForm({ ...form, colorsText: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Sizes (comma-separated)</label>
                  <input type="text" value={form.sizesText} onChange={(e) => setForm({ ...form, sizesText: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Models</label>
                  <input type="text" value={form.modelsText} onChange={(e) => setForm({ ...form, modelsText: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Storage Options</label>
                  <input type="text" value={form.storageText} onChange={(e) => setForm({ ...form, storageText: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white" />
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950 p-4 space-y-3">
                <div className="font-bold text-[#F5D061]">Add Individual Variant with Separate Price &amp; Stock</div>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  <input type="text" placeholder="Color" value={varDraft.color} onChange={(e) => setVarDraft({ ...varDraft, color: e.target.value })} className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1.5 text-white" />
                  <input type="text" placeholder="Size" value={varDraft.size} onChange={(e) => setVarDraft({ ...varDraft, size: e.target.value })} className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1.5 text-white" />
                  <input type="text" placeholder="Model" value={varDraft.model} onChange={(e) => setVarDraft({ ...varDraft, model: e.target.value })} className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1.5 text-white" />
                  <input type="number" placeholder="Variant Price" value={varDraft.price} onChange={(e) => setVarDraft({ ...varDraft, price: Number(e.target.value) })} className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1.5 text-white" />
                  <input type="number" placeholder="Variant Stock" value={varDraft.stock} onChange={(e) => setVarDraft({ ...varDraft, stock: Number(e.target.value) })} className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1.5 text-white" />
                  <button
                    type="button"
                    onClick={() => {
                      setVariantsList((prev) => [
                        ...prev,
                        {
                          id: `var-${Date.now()}`,
                          label: `${varDraft.color} / ${varDraft.size} / ${varDraft.model}`,
                          ...varDraft,
                        },
                      ]);
                    }}
                    className="rounded-lg bg-[#F5D061] px-3 py-1.5 font-black text-slate-950"
                  >
                    + Add Variant
                  </button>
                </div>

                {variantsList.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    {variantsList.map((v) => (
                      <div key={v.id} className="flex justify-between items-center rounded-lg bg-slate-900 px-3 py-1.5">
                        <span className="font-bold text-white">{v.label} — PKR {Number(v.price).toLocaleString()} ({v.stock} in stock)</span>
                        <button type="button" onClick={() => setVariantsList((prev) => prev.filter((x) => x.id !== v.id))} className="text-rose-300 font-bold">
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 6: SHIPPING & SPECIFICATIONS */}
          {activeStep === 6 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Weight (kg)</label>
                <input type="number" step="0.1" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Dimensions (L x W x H)</label>
                <input type="text" value={form.dimensions} onChange={(e) => setForm({ ...form, dimensions: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Shipping Class &amp; Fee (PKR)</label>
                <input type="number" value={form.shippingFee} onChange={(e) => setForm({ ...form, shippingFee: Number(e.target.value) })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Material</label>
                <input type="text" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Warranty</label>
                <input type="text" value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Technical Specifications</label>
                <input type="text" value={form.specifications} onChange={(e) => setForm({ ...form, specifications: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
              </div>
            </div>
          )}

          {/* STEP 7: CUSTOMIZE & PUBLISHING */}
          {activeStep === 7 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Product Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white">
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>{st.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Custom Badge Label</label>
                  <input type="text" value={form.badgeText} onChange={(e) => setForm({ ...form, badgeText: e.target.value })} placeholder="e.g. LIMITED EDITION" className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-white" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Display Order &amp; Schedule Date</label>
                  <div className="flex gap-2">
                    <input type="number" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} className="w-20 rounded-xl border border-white/15 bg-slate-950 px-2.5 py-2 text-white" />
                    <input type="date" value={form.schedulePublishDate} onChange={(e) => setForm({ ...form, schedulePublishDate: e.target.value })} className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-2.5 py-2 text-white" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input type="text" placeholder="Related Product SKUs (comma-separated)" value={form.relatedSkus} onChange={(e) => setForm({ ...form, relatedSkus: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
                <input type="text" placeholder="Cross-Sell SKUs" value={form.crossSellSkus} onChange={(e) => setForm({ ...form, crossSellSkus: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
                <input type="text" placeholder="Upsell SKUs" value={form.upsellSkus} onChange={(e) => setForm({ ...form, upsellSkus: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" placeholder="SEO Meta Title" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
                <input type="text" placeholder="SEO Meta Description" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className="rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white" />
              </div>

              <div className="flex flex-wrap gap-4">
                {(['homepage', 'featured', 'trending', 'bestSeller', 'newArrival', 'exclusive'] as const).map((flag) => (
                  <label key={flag} className="inline-flex items-center gap-1.5 font-bold text-slate-200 cursor-pointer">
                    <input type="checkbox" checked={form[flag]} onChange={(e) => setForm({ ...form, [flag]: e.target.checked })} />
                    <span className="capitalize">{flag}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Step Controls & Save / Draft / Publish Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <div className="flex gap-2">
              <button type="button" disabled={activeStep === 1} onClick={() => setActiveStep((s) => (s > 1 ? ((s - 1) as typeof activeStep) : s))} className="rounded-xl bg-white/10 px-4 py-2 font-bold text-white disabled:opacity-30">
                ← Previous Step
              </button>
              <button type="button" disabled={activeStep === 7} onClick={() => setActiveStep((s) => (s < 7 ? ((s + 1) as typeof activeStep) : s))} className="rounded-xl bg-white/10 px-4 py-2 font-bold text-white disabled:opacity-30">
                Next Step →
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => handleSaveProductSubmit('draft')} className="rounded-xl border border-white/15 bg-slate-900 px-4 py-2.5 font-bold text-slate-200">
                Save as Draft
              </button>
              <button type="button" onClick={() => handleSaveProductSubmit('published')} className="rounded-xl bg-[#F5D061] px-6 py-2.5 font-black text-slate-950">
                {editingId ? 'Save & Update Product' : 'Publish Product Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Catalog Views: Active Catalog | Demo/Dummy | Seller Submissions | Trash */}
      <div className="m2027-glass rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { setViewTab('all_active'); setCurrentPage(1); setSelectedIds([]); }}
              className={`rounded-xl px-4 py-2 font-black ${viewTab === 'all_active' ? 'bg-[#F5D061] text-slate-950' : 'bg-slate-950 text-slate-300'}`}
            >
              All Products ({activeCount})
            </button>
            <button
              type="button"
              onClick={() => { setViewTab('demo'); setCurrentPage(1); setSelectedIds([]); }}
              className={`rounded-xl px-4 py-2 font-black ${viewTab === 'demo' ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-amber-200'}`}
            >
              Dummy / Demo ({demoCount})
            </button>
            <button
              type="button"
              onClick={() => { setViewTab('seller'); setCurrentPage(1); setSelectedIds([]); }}
              className={`rounded-xl px-4 py-2 font-black ${viewTab === 'seller' ? 'bg-sky-400 text-slate-950' : 'bg-slate-950 text-sky-200'}`}
            >
              Seller Products ({sellerCount})
            </button>
            <button
              type="button"
              onClick={() => { setViewTab('trash'); setCurrentPage(1); setSelectedIds([]); }}
              className={`rounded-xl px-4 py-2 font-black ${viewTab === 'trash' ? 'bg-rose-600 text-white' : 'bg-slate-950 text-rose-300'}`}
            >
              Trash ({trashCount})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (selectedIds.length === paginatedProducts.length && paginatedProducts.length > 0) {
                  setSelectedIds([]);
                } else {
                  setSelectedIds(paginatedProducts.map((x) => x.id));
                }
              }}
              className="rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 font-bold text-slate-200"
            >
              {selectedIds.length === paginatedProducts.length && paginatedProducts.length > 0 ? 'Unselect Page' : 'Select Page'}
            </button>
          </div>
        </div>

        {/* Search, Multi-Filters & Sorting Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <input
            type="text"
            placeholder="Search name, SKU, ID, brand..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            className="lg:col-span-2 rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2 text-white"
          />
          <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white">
            <option value="ALL">All Categories</option>
            {ALL_12_CATEGORIES.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
          <select value={ownerFilter} onChange={(e) => { setOwnerFilter(e.target.value); setCurrentPage(1); }} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white">
            <option value="ALL">All Owners (Admin &amp; Seller)</option>
            <option value="admin">Admin Owned Only</option>
            <option value="seller">Seller Submitted Only</option>
          </select>
          <select value={stockFilter} onChange={(e) => { setStockFilter(e.target.value as typeof stockFilter); setCurrentPage(1); }} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white">
            <option value="ALL">All Stock Levels</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock Alert</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-white">
            <option value="ALL">All Statuses</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>{st.toUpperCase()}</option>
            ))}
          </select>
        </div>

        {/* Bulk Actions Bar (Appears when 1+ products selected) */}
        {selectedIds.length > 0 && (
          <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-3.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-black text-[#F5D061]">{selectedIds.length} Product(s) Selected</span>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => postErpAction({ action: 'BULK_UPDATE_PRODUCTS', productIds: selectedIds, status: 'published' }, 'Bulk activated selected products.')} className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-200">
                Bulk Activate
              </button>
              <button type="button" onClick={() => postErpAction({ action: 'BULK_UPDATE_PRODUCTS', productIds: selectedIds, status: 'inactive' }, 'Bulk deactivated selected products.')} className="rounded-lg bg-slate-800 px-2.5 py-1 font-bold text-slate-200">
                Bulk Deactivate
              </button>
              <button type="button" onClick={() => postErpAction({ action: 'BULK_UPDATE_PRODUCTS', productIds: selectedIds, priceDeltaPercent: 5 }, 'Applied +5% bulk price update.')} className="rounded-lg bg-amber-400/20 px-2.5 py-1 font-bold text-[#F5D061]">
                Bulk +5% Price
              </button>
              <button type="button" onClick={() => postErpAction({ action: 'BULK_UPDATE_PRODUCTS', productIds: selectedIds, stockDelta: 10 }, 'Added +10 stock units.')} className="rounded-lg bg-sky-500/20 px-2.5 py-1 font-bold text-sky-200">
                Bulk +10 Stock
              </button>
              <select value={bulkCategoryValue} onChange={(e) => setBulkCategoryValue(e.target.value)} className="rounded-lg bg-slate-950 border border-white/15 px-2 py-1 text-white">
                {ALL_12_CATEGORIES.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <button type="button" onClick={() => postErpAction({ action: 'BULK_UPDATE_PRODUCTS', productIds: selectedIds, category: bulkCategoryValue }, 'Updated category for selected products.')} className="rounded-lg bg-white/15 px-2.5 py-1 font-bold text-white">
                Apply Category
              </button>
              <input type="text" placeholder="Brand..." value={bulkBrandValue} onChange={(e) => setBulkBrandValue(e.target.value)} className="w-24 rounded-lg bg-slate-950 border border-white/15 px-2 py-1 text-white" />
              <button type="button" onClick={() => { if (bulkBrandValue.trim()) postErpAction({ action: 'BULK_UPDATE_PRODUCTS', productIds: selectedIds, brand: bulkBrandValue.trim() }, 'Assigned brand to selected products.'); }} className="rounded-lg bg-white/15 px-2.5 py-1 font-bold text-white">
                Assign Brand
              </button>
              {viewTab !== 'trash' ? (
                <button type="button" onClick={() => { postErpAction({ action: 'BULK_UPDATE_PRODUCTS', productIds: selectedIds, status: 'deleted' }, 'Moved selected products to Trash.'); setSelectedIds([]); }} className="rounded-lg bg-amber-600 px-2.5 py-1 font-bold text-white">
                  Bulk Move to Trash
                </button>
              ) : (
                <button type="button" onClick={() => { postErpAction({ action: 'BULK_UPDATE_PRODUCTS', productIds: selectedIds, status: 'published' }, 'Restored selected products.'); setSelectedIds([]); }} className="rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white">
                  Bulk Restore
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Permanently delete ${selectedIds.length} selected product(s)? Products linked to orders will be safely archived.`)) {
                    postErpAction({ action: 'BULK_PERMANENT_DELETE', productIds: selectedIds }, 'Processed bulk permanent deletion safely.');
                    setSelectedIds([]);
                  }
                }}
                className="rounded-lg bg-rose-600 px-3 py-1 font-black text-white"
              >
                Bulk Permanent Delete
              </button>
            </div>
          </div>
        )}

        {/* Complete Management Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2.5 pr-2">Sel</th>
                <th className="py-2.5">Product &amp; ID</th>
                <th className="py-2.5">SKU / Category / Brand</th>
                <th className="py-2.5">Owner</th>
                <th className="py-2.5">Regular / Sale Price</th>
                <th className="py-2.5">Stock</th>
                <th className="py-2.5">Status &amp; Dates</th>
                <th className="py-2.5 text-right">Individual Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No products match the current filter. Click <strong>+ Add New Product</strong> to create one.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((p) => {
                  const demo = isDemoProduct(p);
                  const linked = isProductLinkedToOrders(p);
                  return (
                    <tr key={p.id} className="hover:bg-white/[0.03]">
                      <td className="py-3 pr-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={(e) =>
                            setSelectedIds((prev) => (e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)))
                          }
                        />
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80'}
                            alt={p.name}
                            className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
                          />
                          <div>
                            <button type="button" onClick={() => setInspectProduct(p)} className="text-left font-black text-white hover:text-[#F5D061]">
                              {p.name}
                            </button>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="font-mono text-[10px] text-slate-400">ID: {p.id}</span>
                              {demo && (
                                <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-black text-[#F5D061]">
                                  DEMO / DUMMY
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="font-mono font-bold text-[#F5D061]">{p.sku}</div>
                        <div className="text-slate-300">{p.category}</div>
                        <div className="text-slate-400 text-[11px]">{p.brand || 'M STORE'}</div>
                      </td>
                      <td className="py-3">
                        <span className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${p.ownerType === 'seller' ? 'bg-sky-500/20 text-sky-200' : 'bg-white/10 text-slate-200'}`}>
                          {p.ownerType === 'seller' ? `Seller: ${p.sellerName || 'Verified Seller'}` : 'Admin Owned'}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="font-bold text-white">Reg: PKR {Number(p.sellingPrice || 0).toLocaleString()}</div>
                        {Number(p.discountedPrice || 0) > 0 && (
                          <div className="text-emerald-300 font-bold">Sale: PKR {Number(p.discountedPrice).toLocaleString()}</div>
                        )}
                      </td>
                      <td className="py-3">
                        <span className={`font-bold ${Number(p.stockQuantity || 0) <= 0 ? 'text-rose-400' : Number(p.stockQuantity || 0) <= Number(p.reorderLevel ?? 5) ? 'text-amber-300' : 'text-emerald-300'}`}>
                          {p.stockQuantity} units
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="rounded-lg bg-white/10 px-2 py-0.5 uppercase text-[10px] font-black text-white">
                          {p.status}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-1">
                          Updated: {String(p.updatedAt || '2026-12-11').slice(0, 10)}
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <button type="button" onClick={() => setInspectProduct(p)} className="rounded-lg bg-white/10 px-2.5 py-1 font-bold text-white">
                            View
                          </button>

                          {viewTab !== 'trash' ? (
                            <>
                              <button type="button" onClick={() => openEditOrCustomize(p, 'edit')} className="rounded-lg bg-sky-500/20 px-2.5 py-1 font-bold text-sky-200">
                                Edit
                              </button>
                              <button type="button" onClick={() => openEditOrCustomize(p, 'customize')} className="rounded-lg bg-[#F5D061] px-2.5 py-1 font-black text-slate-950">
                                Customize
                              </button>
                              {demo && (
                                <button
                                  type="button"
                                  onClick={() => postErpAction({ action: 'CONVERT_DEMO_TO_REAL', productId: p.id }, `Converted "${p.name}" to verified live product.`)}
                                  className="rounded-lg bg-emerald-500/20 px-2 py-1 font-bold text-emerald-200"
                                >
                                  Verify Real
                                </button>
                              )}
                              {p.ownerType === 'seller' && p.status === 'pending_approval' && (
                                <>
                                  <button type="button" onClick={() => postErpAction({ action: 'SELLER_PRODUCT_DECISION', productId: p.id, decision: 'published' }, `Approved seller product ${p.sku}.`)} className="rounded-lg bg-emerald-500 px-2 py-1 font-black text-slate-950">
                                    Approve
                                  </button>
                                  <button type="button" onClick={() => postErpAction({ action: 'SELLER_PRODUCT_DECISION', productId: p.id, decision: 'rejected' }, `Rejected seller product ${p.sku}.`)} className="rounded-lg bg-rose-500/20 px-2 py-1 font-bold text-rose-200">
                                    Reject
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => postErpAction({ action: 'SOFT_DELETE_PRODUCT', productId: p.id, productSnapshot: p }, `Moved "${p.name}" to Trash.`)}
                                className="rounded-lg bg-amber-500/20 px-2.5 py-1 font-bold text-amber-200"
                              >
                                Move to Trash
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => postErpAction({ action: 'RESTORE_PRODUCT', productId: p.id }, `Restored "${p.name}" from Trash.`)}
                              className="rounded-lg bg-emerald-500 px-2.5 py-1 font-black text-slate-950"
                            >
                              Restore
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              const warnMsg = linked
                                ? `"${p.name}" (ID: ${p.id}) is linked to existing orders/financial history. Confirming will safely ARCHIVE it so accounting records remain intact. Proceed?`
                                : `PERMANENTLY DELETE "${p.name}" (ID: ${p.id}) forever? This cannot be undone.`;
                              if (window.confirm(warnMsg)) {
                                postErpAction({ action: 'PERMANENT_DELETE_PRODUCT', productId: p.id }, `Processed permanent deletion for ${p.sku}.`);
                              }
                            }}
                            className="rounded-lg bg-rose-600 px-2.5 py-1 font-black text-white"
                          >
                            Permanently Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="text-slate-400">
            Showing {paginatedProducts.length} of {filteredProducts.length} product(s) • Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center gap-2">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-1.5 text-white">
              <option value="updated_desc">Sort: Latest Updated</option>
              <option value="name_asc">Sort: Name (A–Z)</option>
              <option value="price_asc">Sort: Price (Low to High)</option>
              <option value="price_desc">Sort: Price (High to Low)</option>
              <option value="stock_asc">Sort: Lowest Stock First</option>
            </select>
            <button type="button" disabled={currentPage <= 1} onClick={() => setCurrentPage((c) => Math.max(1, c - 1))} className="rounded-xl bg-white/10 px-3 py-1.5 font-bold text-white disabled:opacity-30">
              Prev
            </button>
            <button type="button" disabled={currentPage >= totalPages} onClick={() => setCurrentPage((c) => Math.min(totalPages, c + 1))} className="rounded-xl bg-white/10 px-3 py-1.5 font-bold text-white disabled:opacity-30">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Product Details View & Audit History Drawer */}
      {inspectProduct && (
        <div className="m2027-glass rounded-3xl p-6 space-y-5 border border-sky-400/40">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-sky-300">Full Product Inspection &amp; Audit History</span>
              <h3 className="text-lg font-black text-white">{inspectProduct.name} ({inspectProduct.sku})</h3>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { openEditOrCustomize(inspectProduct, 'edit'); setInspectProduct(null); }} className="rounded-xl bg-[#F5D061] px-3.5 py-2 font-black text-slate-950">
                Edit Product
              </button>
              <button type="button" onClick={() => setInspectProduct(null)} className="rounded-xl bg-white/10 px-3.5 py-2 font-bold text-white">
                Close Details
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <img src={inspectProduct.images?.[0]} alt={inspectProduct.name} className="w-full h-48 object-cover rounded-2xl border border-white/15" />
              <div className="flex gap-2 overflow-x-auto">
                {(inspectProduct.images || []).map((img: string, idx: number) => (
                  <img key={idx} src={img} alt="Gallery" className="w-14 h-14 rounded-lg object-cover border border-white/15" />
                ))}
              </div>
            </div>
            <div className="space-y-1.5 bg-slate-950/80 p-4 rounded-2xl">
              <div className="font-bold text-[#F5D061]">Core Specifications &amp; Ownership</div>
              <div>Product ID: <span className="font-mono">{inspectProduct.id}</span></div>
              <div>Category: {inspectProduct.category} / {inspectProduct.subcategory}</div>
              <div>Brand: {inspectProduct.brand}</div>
              <div>Owner: {inspectProduct.ownerType === 'seller' ? `Seller (${inspectProduct.sellerName})` : 'Admin Owned'}</div>
              <div>Regular Price: PKR {Number(inspectProduct.sellingPrice || 0).toLocaleString()}</div>
              <div>Sale Price: PKR {Number(inspectProduct.discountedPrice || 0).toLocaleString()}</div>
              <div>Stock Quantity: {inspectProduct.stockQuantity} units</div>
              <div>Status: <strong>{inspectProduct.status}</strong></div>
            </div>
            <div className="space-y-2 bg-slate-950/80 p-4 rounded-2xl max-h-64 overflow-y-auto">
              <div className="font-bold text-sky-300">Product Change &amp; Audit History</div>
              {(inspectProduct.history || []).length === 0 ? (
                <div className="text-slate-400">Created and tracked under Enterprise Audit Trail.</div>
              ) : (
                inspectProduct.history.map((h: any, idx: number) => (
                  <div key={idx} className="border-b border-white/10 pb-1.5">
                    <div className="font-bold text-white">{h.action} — {h.actor}</div>
                    <div className="text-slate-400 text-[10px]">{h.details} ({h.timestamp})</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
