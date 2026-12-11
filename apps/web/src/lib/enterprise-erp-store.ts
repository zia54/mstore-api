import fs from 'node:fs';
import path from 'node:path';

export type AdminRoleKey =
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

export interface EnterpriseProduct {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  subcategory: string;
  brand: string;
  description: string;
  specifications: string;
  purchaseCost: number;
  sellingPrice: number;
  discountedPrice: number;
  taxPercent: number;
  shippingFee: number;
  stockQuantity: number;
  reorderLevel: number;
  minOrderQty: number;
  maxOrderQty: number;
  colors: string[];
  sizes: string[];
  images: string[];
  videoUrl: string;
  status: 'published' | 'draft' | 'pending_approval' | 'deleted';
  placements: {
    homepage: boolean;
    featured: boolean;
    trending: boolean;
    bestSeller: boolean;
    newArrival: boolean;
    exclusive: boolean;
  };
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  reference: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  status: 'posted' | 'pending_checker' | 'reversed';
  createdBy: string;
  approvedBy?: string;
}

export interface SupplierRecord {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  country: string;
  verified: boolean;
  rating: number;
  leadTimeDays: number;
}

export interface PurchaseOrderRecord {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  productSku: string;
  productName: string;
  quantity: number;
  unitCost: number;
  totalAmount: number;
  status: 'requisition' | 'approved' | 'goods_received' | 'invoiced_paid';
  warehouseId: string;
  createdAt: string;
}

export interface WarehouseRecord {
  id: string;
  code: string;
  name: string;
  city: string;
  capacityUnits: number;
  availableUnits: number;
  reservedUnits: number;
  damagedUnits: number;
}

export interface StockMovementRecord {
  id: string;
  date: string;
  type: 'STOCK_IN' | 'TRANSFER' | 'ADJUSTMENT' | 'RESERVATION' | 'DISPATCH';
  sku: string;
  productName: string;
  fromWarehouse: string;
  toWarehouse: string;
  quantity: number;
  note: string;
}

export interface CouponRecord {
  id: string;
  code: string;
  discountPercent: number;
  minOrderPKR: number;
  active: boolean;
  usageCount: number;
}

export interface SupportTicketRecord {
  id: string;
  customerName: string;
  subject: string;
  priority: 'high' | 'normal';
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface EnterpriseERPDatabase {
  products: EnterpriseProduct[];
  brands: Array<{ id: string; name: string; origin: string; active: boolean }>;
  journalEntries: JournalEntry[];
  suppliers: SupplierRecord[];
  purchaseOrders: PurchaseOrderRecord[];
  warehouses: WarehouseRecord[];
  stockMovements: StockMovementRecord[];
  coupons: CouponRecord[];
  supportTickets: SupportTicketRecord[];
  cmsSettings: {
    siteName: string;
    announcementText: string;
    maintenanceMode: boolean;
    defaultCurrency: string;
    taxRatePercent: number;
    makerCheckerThresholdPKR: number;
  };
  auditTrail: Array<{
    id: string;
    role: string;
    actor: string;
    module: string;
    action: string;
    timestamp: string;
  }>;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const ERP_FILE = path.join(DATA_DIR, 'enterprise-erp-db.json');

const INITIAL_ERP_DB: EnterpriseERPDatabase = {
  products: [
    {
      id: 'prod-m27-01',
      sku: 'MST-WCH-001',
      barcode: '8964001270011',
      name: 'Aurelius Tourbillon Sapphire Chronograph',
      category: 'Watches & Accessories',
      subcategory: 'Mechanical Chronographs',
      brand: 'Aurelius Geneva',
      description: 'Precision tourbillon movement encased in grade-5 titanium with anti-reflective sapphire crystal.',
      specifications: 'Movement: Automatic Tourbillon | Water Resistance: 100m | Strap: Alligator Leather',
      purchaseCost: 31000,
      sellingPrice: 48500,
      discountedPrice: 45900,
      taxPercent: 2,
      shippingFee: 0,
      stockQuantity: 18,
      reorderLevel: 5,
      minOrderQty: 1,
      maxOrderQty: 5,
      colors: ['Champagne Gold', 'Obsidian Black'],
      sizes: ['40mm', '42mm'],
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1000&q=85',
      ],
      videoUrl: '',
      status: 'published',
      placements: {
        homepage: true,
        featured: true,
        trending: true,
        bestSeller: true,
        newArrival: false,
        exclusive: true,
      },
      seoTitle: 'Aurelius Tourbillon Sapphire Chronograph | M STORE',
      seoDescription: 'Buy Aurelius Tourbillon Sapphire Chronograph with Escrow Buyer Protection.',
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'prod-m27-02',
      sku: 'MST-ELC-002',
      barcode: '8964001270028',
      name: 'Quantum ANC Studio Reference Headphones',
      category: 'Electronics & Technology',
      subcategory: 'Audio & Acoustics',
      brand: 'Quantum Acoustics',
      description: 'Lossless spatial audio wireless studio headphones with 60-hour battery endurance.',
      specifications: 'Driver: 50mm Beryllium | ANC: -48dB Hybrid | Codec: LDAC / aptX Lossless',
      purchaseCost: 18500,
      sellingPrice: 29900,
      discountedPrice: 27500,
      taxPercent: 2,
      shippingFee: 0,
      stockQuantity: 32,
      reorderLevel: 8,
      minOrderQty: 1,
      maxOrderQty: 10,
      colors: ['Midnight Navy', 'Titanium Silver'],
      sizes: ['Standard'],
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85',
      ],
      videoUrl: '',
      status: 'published',
      placements: {
        homepage: true,
        featured: true,
        trending: true,
        bestSeller: false,
        newArrival: true,
        exclusive: false,
      },
      seoTitle: 'Quantum ANC Studio Headphones | M STORE',
      seoDescription: 'Flagship lossless wireless headphones on M STORE.',
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'prod-m27-03',
      sku: 'MST-BTY-003',
      barcode: '8964001270035',
      name: 'Imperial Oud & Smoked Amber Extrait 100ml',
      category: 'Beauty & Personal Care',
      subcategory: 'Niche Perfumery',
      brand: 'Maison Royale',
      description: 'Aged Cambodian oud blended with smoked ambergris and saffron.',
      specifications: 'Concentration: 35% Extrait de Parfum | Volume: 100ml | Longevity: 18+ Hours',
      purchaseCost: 9200,
      sellingPrice: 16500,
      discountedPrice: 15500,
      taxPercent: 2,
      shippingFee: 0,
      stockQuantity: 4,
      reorderLevel: 10,
      minOrderQty: 1,
      maxOrderQty: 6,
      colors: ['Gold Flacon'],
      sizes: ['100ml'],
      images: [
        'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=85',
      ],
      videoUrl: '',
      status: 'published',
      placements: {
        homepage: true,
        featured: false,
        trending: true,
        bestSeller: true,
        newArrival: true,
        exclusive: true,
      },
      seoTitle: 'Imperial Oud & Smoked Amber Extrait | M STORE',
      seoDescription: 'Luxury niche fragrance with verified authenticity.',
      updatedAt: new Date().toISOString(),
    },
  ],
  brands: [
    { id: 'brd-1', name: 'Aurelius Geneva', origin: 'Switzerland', active: true },
    { id: 'brd-2', name: 'Quantum Acoustics', origin: 'Germany', active: true },
    { id: 'brd-3', name: 'Maison Royale', origin: 'UAE / France', active: true },
  ],
  journalEntries: [
    {
      id: 'JRN-2027-001',
      date: '2026-12-01',
      reference: 'CAP-INIT-01',
      description: 'Initial Marketplace Escrow Reserve & Operating Capital',
      debitAccount: '1010 - Cash & Bank Escrow',
      creditAccount: '3010 - Owner Equity Capital',
      amount: 1500000,
      status: 'posted',
      createdBy: 'Zia Shahid (Super Admin)',
      approvedBy: 'Zia Shahid (Super Admin)',
    },
    {
      id: 'JRN-2027-002',
      date: '2026-12-05',
      reference: 'INV-PO-101',
      description: 'Flagship Horology & Audio Inventory Procurement',
      debitAccount: '1200 - Merchandise Inventory',
      creditAccount: '2010 - Accounts Payable',
      amount: 420000,
      status: 'posted',
      createdBy: 'Procurement Manager',
      approvedBy: 'Finance Admin',
    },
    {
      id: 'JRN-2027-003',
      date: '2026-12-10',
      reference: 'SLS-DEC-01',
      description: 'Verified Marketplace Sales Revenue Settlement',
      debitAccount: '1010 - Cash & Bank Escrow',
      creditAccount: '4010 - Marketplace Sales Revenue',
      amount: 645000,
      status: 'posted',
      createdBy: 'Finance Admin',
      approvedBy: 'Zia Shahid (Super Admin)',
    },
    {
      id: 'JRN-2027-004',
      date: '2026-12-10',
      reference: 'COGS-DEC-01',
      description: 'Cost of Goods Sold & Logistics Fulfillment Expense',
      debitAccount: '5010 - Cost of Goods Sold (COGS)',
      creditAccount: '1200 - Merchandise Inventory',
      amount: 310000,
      status: 'posted',
      createdBy: 'Finance Admin',
      approvedBy: 'Zia Shahid (Super Admin)',
    },
  ],
  suppliers: [
    {
      id: 'SUP-01',
      name: 'Geneva Horology & Precision Exports',
      contactPerson: 'Henrik Lindqvist',
      email: 'supply@genevahorology.example',
      phone: '+41 22 819 0400',
      country: 'Switzerland',
      verified: true,
      rating: 4.9,
      leadTimeDays: 7,
    },
    {
      id: 'SUP-02',
      name: 'Lahore & Dubai Luxury Distribution Hub',
      contactPerson: 'Tariq Mahmood',
      email: 'ops@dubaiflagship.example',
      phone: '+92 42 3578 9012',
      country: 'Pakistan / UAE',
      verified: true,
      rating: 4.8,
      leadTimeDays: 3,
    },
  ],
  purchaseOrders: [
    {
      id: 'PO-2027-01',
      poNumber: 'PO-2027-8801',
      supplierId: 'SUP-01',
      supplierName: 'Geneva Horology & Precision Exports',
      productSku: 'MST-WCH-001',
      productName: 'Aurelius Tourbillon Sapphire Chronograph',
      quantity: 10,
      unitCost: 31000,
      totalAmount: 310000,
      status: 'goods_received',
      warehouseId: 'WH-LHR',
      createdAt: '2026-12-04',
    },
  ],
  warehouses: [
    {
      id: 'WH-LHR',
      code: 'WH-LHR-01',
      name: 'Lahore Central Fulfillment Hub',
      city: 'Lahore, Punjab',
      capacityUnits: 10000,
      availableUnits: 4820,
      reservedUnits: 310,
      damagedUnits: 12,
    },
    {
      id: 'WH-JHG',
      code: 'WH-JHG-02',
      name: 'Jhang Regional Operations Warehouse',
      city: 'Jhang, Punjab',
      capacityUnits: 5000,
      availableUnits: 2150,
      reservedUnits: 95,
      damagedUnits: 4,
    },
    {
      id: 'WH-ISB',
      code: 'WH-ISB-03',
      name: 'Islamabad North Express Vault',
      city: 'Islamabad Capital Territory',
      capacityUnits: 6000,
      availableUnits: 2940,
      reservedUnits: 140,
      damagedUnits: 5,
    },
  ],
  stockMovements: [
    {
      id: 'MOV-001',
      date: '2026-12-08',
      type: 'STOCK_IN',
      sku: 'MST-WCH-001',
      productName: 'Aurelius Tourbillon Sapphire Chronograph',
      fromWarehouse: 'Supplier Direct',
      toWarehouse: 'WH-LHR',
      quantity: 10,
      note: 'GRN Verified Batch #2027-A',
    },
  ],
  coupons: [
    { id: 'CPN-1', code: 'LUXURY2027', discountPercent: 5, minOrderPKR: 5000, active: true, usageCount: 42 },
    { id: 'CPN-2', code: 'VIP10', discountPercent: 10, minOrderPKR: 25000, active: true, usageCount: 19 },
  ],
  supportTickets: [
    {
      id: 'TKT-901',
      customerName: 'Ayesha Khan',
      subject: 'Express insured courier delivery confirmation for Lahore',
      priority: 'normal',
      status: 'open',
      createdAt: '2026-12-11',
    },
  ],
  cmsSettings: {
    siteName: 'M STORE',
    announcementText: 'Global Escrow Protected Marketplace • Free Insured Shipping Above PKR 5,000',
    maintenanceMode: false,
    defaultCurrency: 'PKR',
    taxRatePercent: 2,
    makerCheckerThresholdPKR: 100000,
  },
  auditTrail: [
    {
      id: 'AUD-ERP-01',
      role: 'super_admin',
      actor: 'Zia Shahid (Executive Owner)',
      module: 'System Configuration',
      action: 'Initialized M STORE Enterprise ERP, Double-Entry Ledger & Supply Chain Engine',
      timestamp: new Date().toISOString(),
    },
  ],
};

export function readEnterpriseDB(): EnterpriseERPDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(ERP_FILE)) {
      fs.writeFileSync(ERP_FILE, JSON.stringify(INITIAL_ERP_DB, null, 2), 'utf8');
      return structuredClone(INITIAL_ERP_DB);
    }
    const parsed = JSON.parse(fs.readFileSync(ERP_FILE, 'utf8'));
    return {
      ...INITIAL_ERP_DB,
      ...parsed,
      products: Array.isArray(parsed?.products) ? parsed.products : INITIAL_ERP_DB.products,
      brands: Array.isArray(parsed?.brands) ? parsed.brands : INITIAL_ERP_DB.brands,
      journalEntries: Array.isArray(parsed?.journalEntries) ? parsed.journalEntries : INITIAL_ERP_DB.journalEntries,
      suppliers: Array.isArray(parsed?.suppliers) ? parsed.suppliers : INITIAL_ERP_DB.suppliers,
      purchaseOrders: Array.isArray(parsed?.purchaseOrders) ? parsed.purchaseOrders : INITIAL_ERP_DB.purchaseOrders,
      warehouses: Array.isArray(parsed?.warehouses) ? parsed.warehouses : INITIAL_ERP_DB.warehouses,
      stockMovements: Array.isArray(parsed?.stockMovements) ? parsed.stockMovements : INITIAL_ERP_DB.stockMovements,
      coupons: Array.isArray(parsed?.coupons) ? parsed.coupons : INITIAL_ERP_DB.coupons,
      supportTickets: Array.isArray(parsed?.supportTickets) ? parsed.supportTickets : INITIAL_ERP_DB.supportTickets,
      auditTrail: Array.isArray(parsed?.auditTrail) ? parsed.auditTrail : INITIAL_ERP_DB.auditTrail,
    };
  } catch {
    return structuredClone(INITIAL_ERP_DB);
  }
}

export function writeEnterpriseDB(db: EnterpriseERPDatabase): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(ERP_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch {}
}

export function canRolePerform(role: AdminRoleKey, domain: 'products' | 'finance' | 'supply_chain' | 'cms' | 'security'): boolean {
  if (role === 'super_admin') return true;
  if (role === 'readonly_auditor') return false;
  if (domain === 'products') return role === 'product_manager';
  if (domain === 'finance') return role === 'finance_admin';
  if (domain === 'supply_chain') return ['inventory_manager', 'procurement_manager', 'warehouse_manager'].includes(role);
  if (domain === 'cms') return ['product_manager', 'seller_manager', 'affiliate_manager'].includes(role);
  return false;
}
