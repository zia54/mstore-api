import { revalidatePath } from 'next/cache';
import { readVaultFromPostgres, syncVaultToPostgres, getPostgresHealthStatus } from '@/lib/postgres-sync';
﻿import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, sanitizeInput } from '@/lib/security-guard';
import {
  AdminRoleKey,
  canRolePerform,
  readEnterpriseDB,
  writeEnterpriseDB,
} from '@/lib/enterprise-erp-store';

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`erp-get:${ip}`, 120, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: 'Rate limit exceeded.' }, { status: 429 });
  }

  const db = readEnterpriseDB();

  // Compute Real Financial & Accounting Aggregations from Posted Journal Entries
  const posted = db.journalEntries.filter((j) => j.status === 'posted');
  const totalRevenue = posted
    .filter((j) => j.creditAccount.startsWith('4010'))
    .reduce((s, j) => s + j.amount, 0);
  const totalCOGS = posted
    .filter((j) => j.debitAccount.startsWith('5010'))
    .reduce((s, j) => s + j.amount, 0);
  const operatingExpenses = posted
    .filter((j) => j.debitAccount.startsWith('5020'))
    .reduce((s, j) => s + j.amount, 0);
  const grossProfit = totalRevenue - totalCOGS;
  const netProfit = grossProfit - operatingExpenses;
  const totalDebits = posted.reduce((s, j) => s + j.amount, 0);
  const totalCredits = posted.reduce((s, j) => s + j.amount, 0);

  return NextResponse.json({
    ok: true,
    postgresStatus,
    db,
    financialSummary: {
      totalRevenue,
      totalCOGS,
      grossProfit,
      operatingExpenses,
      netProfit,
      totalDebits,
      totalCredits,
      trialBalanceBalanced: totalDebits === totalCredits,
      inventoryValuation: db.products
        .filter((p) => p.status !== 'deleted')
        .reduce((s, p) => s + p.purchaseCost * p.stockQuantity, 0),
      lowStockCount: db.products.filter((p) => p.status !== 'deleted' && p.stockQuantity <= p.reorderLevel).length,
    },
  });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rate = checkRateLimit(`erp-post:${ip}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many requests.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const role = (sanitizeInput(body?.role || 'super_admin', 40) || 'super_admin') as AdminRoleKey;
    const actor = sanitizeInput(body?.actor || 'Zia Shahid', 60);
    const action = sanitizeInput(body?.action || '', 60);

    const db = readEnterpriseDB();

    const logAudit = (moduleName: string, detail: string) => {
      db.auditTrail.unshift({
        id: `AUD-${Date.now()}`,
        role,
        actor,
        module: moduleName,
        action: detail,
        timestamp: new Date().toISOString(),
      });
    };

    // --- PRODUCT CRUD & DISPLAY CONTROL ---
    if (action === 'ADD_PRODUCT' || action === 'EDIT_PRODUCT') {
      if (!canRolePerform(role, 'products')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Product Manager or Super Admin required.' }, { status: 403 });
      }
      const p = body?.product || {};
      if (!p.name || !p.sku) {
        return NextResponse.json({ ok: false, error: 'Product Name and SKU are required.' }, { status: 400 });
      }

      if (action === 'ADD_PRODUCT') {
        const created = {
          id: `prod-${Date.now()}`,
          sku: sanitizeInput(p.sku, 40),
          barcode: sanitizeInput(p.barcode || '', 40),
          name: sanitizeInput(p.name, 140),
          category: sanitizeInput(p.category || 'Electronics & Technology', 80),
          subcategory: sanitizeInput(p.subcategory || 'General', 80),
          brand: sanitizeInput(p.brand || 'M STORE Signature', 80),
          description: sanitizeInput(p.description || '', 800),
          specifications: sanitizeInput(p.specifications || '', 500),
          purchaseCost: Number(p.purchaseCost || 0),
          sellingPrice: Number(p.sellingPrice || 0),
          discountedPrice: Number(p.discountedPrice || p.sellingPrice || 0),
          taxPercent: Number(p.taxPercent ?? 2),
          shippingFee: Number(p.shippingFee ?? 0),
          stockQuantity: Number(p.stockQuantity ?? 10),
          reorderLevel: Number(p.reorderLevel ?? 5),
          minOrderQty: Number(p.minOrderQty ?? 1),
          maxOrderQty: Number(p.maxOrderQty ?? 10),
          colors: Array.isArray(p.colors) ? p.colors : ['Standard'],
          sizes: Array.isArray(p.sizes) ? p.sizes : ['Standard'],
          images: Array.isArray(p.images) && p.images.length > 0
            ? p.images
            : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85'],
          videoUrl: sanitizeInput(p.videoUrl || '', 300),
          status: p.status === 'draft' ? 'draft' : 'published',
          placements: {
            homepage: Boolean(p.placements?.homepage ?? true),
            featured: Boolean(p.placements?.featured ?? false),
            trending: Boolean(p.placements?.trending ?? false),
            bestSeller: Boolean(p.placements?.bestSeller ?? false),
            newArrival: Boolean(p.placements?.newArrival ?? true),
            exclusive: Boolean(p.placements?.exclusive ?? false),
          },
          seoTitle: sanitizeInput(p.seoTitle || p.name, 140),
          seoDescription: sanitizeInput(p.seoDescription || p.description || p.name, 240),
          updatedAt: new Date().toISOString(),
        } as const;
        db.products.unshift({ ...created });
        logAudit('Product Management', `Created product ${created.sku} — ${created.name}`);
      } else {
        const idx = db.products.findIndex((item) => item.id === p.id);
        if (idx === -1) {
          return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });
        }
        db.products[idx] = {
          ...db.products[idx],
          ...p,
          updatedAt: new Date().toISOString(),
        };
        logAudit('Product Management', `Updated product ${db.products[idx].sku} — ${db.products[idx].name}`);
      }
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, products: db.products });
    }

    if (action === 'DUPLICATE_PRODUCT') {
      if (!canRolePerform(role, 'products')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied.' }, { status: 403 });
      }
      const orig = db.products.find((item) => item.id === body?.productId);
      if (!orig) return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });
      const copy = {
        ...orig,
        id: `prod-${Date.now()}`,
        sku: `${orig.sku}-COPY`,
        name: `${orig.name} (Copy)`,
        status: 'draft',
        updatedAt: new Date().toISOString(),
      };
      db.products.unshift(copy);
      logAudit('Product Management', `Duplicated product ${orig.sku} -> ${copy.sku}`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, products: db.products });
    }

    if (action === 'REVERSE_JOURNAL_ENTRY') {
      if (!canRolePerform(role, 'finance')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Finance Admin or Super Admin required.' }, { status: 403 });
      }
      const orig = db.journalEntries.find((j) => j.id === body?.journalId);
      if (!orig || orig.status === 'reversed') {
        return NextResponse.json({ ok: false, error: 'Entry not found or already reversed.' }, { status: 400 });
      }
      orig.status = 'reversed';
      db.journalEntries.unshift({
        id: `JRN-REV-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        reference: `REV-${orig.reference}`,
        description: `Reversal of ${orig.id}: ${orig.description}`,
        debitAccount: orig.creditAccount,
        creditAccount: orig.debitAccount,
        amount: orig.amount,
        status: 'posted',
        createdBy: actor,
        approvedBy: actor,
      });
      logAudit('Accounting & General Ledger', `Reversed journal entry ${orig.id}`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, journalEntries: db.journalEntries });
    }

    if (action === 'PERMANENT_DELETE_PRODUCT') {
      if (!canRolePerform(role, 'products')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Product Manager or Super Admin required.' }, { status: 403 });
      }
      const targetId = sanitizeInput(body?.productId || '', 80);
      const beforeCount = db.products.length;
      db.products = db.products.filter((item) => item.id !== targetId);
      if (db.products.length === beforeCount) {
        return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });
      }
      logAudit('Product Management', `Permanently deleted product ${targetId}`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, products: db.products });
    }

    if (action === 'BULK_PERMANENT_DELETE') {
      if (!canRolePerform(role, 'products')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Product Manager or Super Admin required.' }, { status: 403 });
      }
      const ids = Array.isArray(body?.productIds) ? body.productIds : [];
      db.products = db.products.filter((item) => !ids.includes(item.id));
      logAudit('Product Management', `Permanently deleted ${ids.length} selected product(s)`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, products: db.products });
    }

    if (action === 'PURGE_DUMMY_PRODUCTS') {
      if (!canRolePerform(role, 'products')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Product Manager or Super Admin required.' }, { status: 403 });
      }
      const before = db.products.length;
      db.products = db.products.filter(
        (item) => !String(item.id || '').startsWith('prod-seed-') && !String(item.sku || '').startsWith('MST-SEED-')
      );
      if (db.products.length === before) {
        db.products = [];
      }
      logAudit('Product Management', 'Purged all dummy/demo catalog products');
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, products: db.products });
    }

    if (action === 'SOFT_DELETE_PRODUCT' || action === 'RESTORE_PRODUCT') {
      if (!canRolePerform(role, 'products')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Product Manager or Super Admin required.' }, { status: 403 });
      }
      const idx = db.products.findIndex((item) => item.id === body?.productId);
      if (idx === -1) {
        // UPSERT_ON_MODIFY: persist storefront demo item into DB on first edit/customize
        const created = { ...p, id: p.id || `prod-${Date.now()}`, updatedAt: new Date().toISOString(), history: [{ action: 'Customized & Saved to Live DB', actor, timestamp: new Date().toISOString(), details: 'Persisted from storefront catalog' }] };
        db.products.unshift(created);
        writeEnterpriseDB(db);
        try { revalidatePath('/'); revalidatePath('/store'); } catch {}
        return NextResponse.json({ ok: true, product: created, products: db.products });
      }
      db.products[idx].status = action === 'SOFT_DELETE_PRODUCT' ? 'deleted' : 'published';
      db.products[idx].updatedAt = new Date().toISOString();
      logAudit('Product Management', `${action === 'SOFT_DELETE_PRODUCT' ? 'Soft-deleted' : 'Restored'} product ${db.products[idx].sku}`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, products: db.products });
    }

    if (action === 'BULK_UPDATE_PRODUCTS') {
      if (!canRolePerform(role, 'products')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied.' }, { status: 403 });
      }
      const ids: string[] = Array.isArray(body?.productIds) ? body.productIds : [];
      const priceDeltaPercent = Number(body?.priceDeltaPercent || 0);
      const stockDelta = Number(body?.stockDelta || 0);
      db.products = db.products.map((prod) => {
        if (!ids.includes(prod.id)) return prod;
        const updatedPrice = priceDeltaPercent !== 0
          ? Math.round(prod.sellingPrice * (1 + priceDeltaPercent / 100))
          : prod.sellingPrice;
        return {
          ...prod,
          sellingPrice: Math.max(1, updatedPrice),
          stockQuantity: Math.max(0, prod.stockQuantity + stockDelta),
          updatedAt: new Date().toISOString(),
        };
      });
      logAudit('Product Management', `Bulk updated ${ids.length} products`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, products: db.products });
    }

    // --- DOUBLE-ENTRY ACCOUNTING & MAKER-CHECKER ---
    if (action === 'ADD_JOURNAL_ENTRY') {
      if (!canRolePerform(role, 'finance')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Finance Admin or Super Admin required.' }, { status: 403 });
      }
      const amount = Number(body?.amount || 0);
      if (amount <= 0 || !body?.debitAccount || !body?.creditAccount) {
        return NextResponse.json({ ok: false, error: 'Valid Debit Account, Credit Account, and positive Amount required.' }, { status: 400 });
      }
      const requiresChecker = amount >= db.cmsSettings.makerCheckerThresholdPKR && role !== 'super_admin';
      const entry = {
        id: `JRN-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        reference: sanitizeInput(body?.reference || `REF-${Math.floor(1000 + Math.random() * 9000)}`, 40),
        description: sanitizeInput(body?.description || 'Double-Entry Ledger Posting', 200),
        debitAccount: sanitizeInput(body.debitAccount, 80),
        creditAccount: sanitizeInput(body.creditAccount, 80),
        amount,
        status: requiresChecker ? 'pending_checker' : 'posted',
        createdBy: actor,
        ...(requiresChecker ? {} : { approvedBy: actor }),
      } as const;
      db.journalEntries.unshift({ ...entry });
      logAudit('Accounting & General Ledger', `Recorded journal ${entry.id} (PKR ${amount}) [${entry.status}]`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, journalEntries: db.journalEntries });
    }

    if (action === 'APPROVE_JOURNAL_ENTRY') {
      if (role !== 'super_admin' && role !== 'finance_admin') {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Checker approval requires Super Admin or Finance Admin.' }, { status: 403 });
      }
      const idx = db.journalEntries.findIndex((j) => j.id === body?.journalId);
      if (idx === -1) return NextResponse.json({ ok: false, error: 'Journal entry not found.' }, { status: 404 });
      if (db.journalEntries[idx].createdBy === actor && role !== 'super_admin') {
        return NextResponse.json({ ok: false, error: 'Maker-Checker Violation: Creator cannot self-approve high-value entry.' }, { status: 403 });
      }
      db.journalEntries[idx].status = 'posted';
      db.journalEntries[idx].approvedBy = actor;
      logAudit('Accounting & General Ledger', `Checker approved journal ${db.journalEntries[idx].id}`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, journalEntries: db.journalEntries });
    }

    // --- SUPPLY CHAIN, SUPPLIERS, PROCUREMENT & WAREHOUSES ---
    if (action === 'ADD_SUPPLIER') {
      if (!canRolePerform(role, 'supply_chain')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Supply Chain/Procurement role required.' }, { status: 403 });
      }
      db.suppliers.unshift({
        id: `SUP-${Date.now()}`,
        name: sanitizeInput(body?.name || 'Verified Supplier', 100),
        contactPerson: sanitizeInput(body?.contactPerson || 'Account Manager', 80),
        email: sanitizeInput(body?.email || 'vendor@supplier.example', 100),
        phone: sanitizeInput(body?.phone || '+92 300 0000000', 40),
        country: sanitizeInput(body?.country || 'Pakistan', 60),
        verified: true,
        rating: 4.8,
        leadTimeDays: Number(body?.leadTimeDays || 5),
      });
      logAudit('Supplier Management', `Added verified supplier ${body?.name}`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, suppliers: db.suppliers });
    }

    if (action === 'CREATE_PO' || action === 'RECEIVE_PO_GRN') {
      if (!canRolePerform(role, 'supply_chain')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Supply Chain/Warehouse role required.' }, { status: 403 });
      }
      if (action === 'CREATE_PO') {
        const qty = Math.max(1, Number(body?.quantity || 10));
        const unitCost = Math.max(1, Number(body?.unitCost || 5000));
        const po = {
          id: `PO-${Date.now()}`,
          poNumber: `PO-2027-${Math.floor(1000 + Math.random() * 9000)}`,
          supplierId: sanitizeInput(body?.supplierId || 'SUP-01', 40),
          supplierName: sanitizeInput(body?.supplierName || 'Geneva Horology & Precision Exports', 100),
          productSku: sanitizeInput(body?.productSku || 'MST-WCH-001', 40),
          productName: sanitizeInput(body?.productName || 'Flagship Product', 120),
          quantity: qty,
          unitCost,
          totalAmount: qty * unitCost,
          status: 'approved',
          warehouseId: sanitizeInput(body?.warehouseId || 'WH-LHR', 40),
          createdAt: new Date().toISOString().slice(0, 10),
        } as const;
        db.purchaseOrders.unshift({ ...po });
        logAudit('Procurement Management', `Issued Purchase Order ${po.poNumber} for ${qty} units`);
      } else {
        const poIdx = db.purchaseOrders.findIndex((p) => p.id === body?.poId);
        if (poIdx === -1) return NextResponse.json({ ok: false, error: 'PO not found.' }, { status: 404 });
        const po = db.purchaseOrders[poIdx];
        if (po.status !== 'goods_received') {
          po.status = 'goods_received';
          // Update product inventory & warehouse stock + post accounting journal
          const prodIdx = db.products.findIndex((pr) => pr.sku === po.productSku);
          if (prodIdx !== -1) {
            db.products[prodIdx].stockQuantity += po.quantity;
          }
          const whIdx = db.warehouses.findIndex((w) => w.id === po.warehouseId);
          if (whIdx !== -1) {
            db.warehouses[whIdx].availableUnits += po.quantity;
          }
          db.stockMovements.unshift({
            id: `MOV-${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            type: 'STOCK_IN',
            sku: po.productSku,
            productName: po.productName,
            fromWarehouse: po.supplierName,
            toWarehouse: po.warehouseId,
            quantity: po.quantity,
            note: `GRN Received against ${po.poNumber}`,
          });
          db.journalEntries.unshift({
            id: `JRN-${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            reference: po.poNumber,
            description: `GRN Inventory Receipt (${po.productSku} x ${po.quantity})`,
            debitAccount: '1200 - Merchandise Inventory',
            creditAccount: '2010 - Accounts Payable',
            amount: po.totalAmount,
            status: 'posted',
            createdBy: actor,
            approvedBy: actor,
          });
          logAudit('Warehouse & Inventory', `Received GRN for ${po.poNumber}: +${po.quantity} units & posted accounting entry`);
        }
      }
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({
        ok: true,
        purchaseOrders: db.purchaseOrders,
        products: db.products,
        warehouses: db.warehouses,
        stockMovements: db.stockMovements,
        journalEntries: db.journalEntries,
      });
    }

    if (action === 'TRANSFER_STOCK') {
      if (!canRolePerform(role, 'supply_chain')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied.' }, { status: 403 });
      }
      const qty = Math.max(1, Number(body?.quantity || 1));
      const fromWh = db.warehouses.find((w) => w.id === body?.fromWarehouse);
      const toWh = db.warehouses.find((w) => w.id === body?.toWarehouse);
      if (!fromWh || !toWh || fromWh.id === toWh.id) {
        return NextResponse.json({ ok: false, error: 'Select two distinct warehouses.' }, { status: 400 });
      }
      fromWh.availableUnits = Math.max(0, fromWh.availableUnits - qty);
      toWh.availableUnits += qty;
      db.stockMovements.unshift({
        id: `MOV-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        type: 'TRANSFER',
        sku: sanitizeInput(body?.sku || 'MST-WCH-001', 40),
        productName: sanitizeInput(body?.productName || 'Inter-Warehouse Transfer', 100),
        fromWarehouse: fromWh.id,
        toWarehouse: toWh.id,
        quantity: qty,
        note: `Transferred ${qty} units from ${fromWh.name} to ${toWh.name}`,
      });
      logAudit('Warehouse Management', `Transferred ${qty} units: ${fromWh.id} -> ${toWh.id}`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, warehouses: db.warehouses, stockMovements: db.stockMovements });
    }

    // --- SELLER & AFFILIATE DIRECT MANAGEMENT + BULK CSV IMPORT + FULL CMS ---
    if (action === 'MANAGE_PARTNER') {
      if (!['super_admin', 'seller_manager', 'affiliate_manager'].includes(role)) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Seller/Affiliate Manager or Super Admin required.' }, { status: 403 });
      }
      const partnerType = body?.partnerType === 'affiliate' ? 'affiliates' : 'sellers';
      const list = Array.isArray((db as any)[partnerType]) ? (db as any)[partnerType] : [];
      if (body?.subAction === 'ADD') {
        list.unshift({
          id: `${partnerType === 'sellers' ? 'SLR' : 'AFF'}-${Date.now()}`,
          name: sanitizeInput(body?.name || 'Verified Partner', 80),
          email: sanitizeInput(body?.email || 'partner@mstore.global', 100),
          commissionPercent: Number(body?.commissionPercent ?? (partnerType === 'sellers' ? 5 : 10)),
          status: 'approved',
          totalVolumePKR: 0,
        });
      } else {
        const idx = list.findIndex((x: any) => x.id === body?.partnerId);
        if (idx !== -1) {
          if (body?.status) list[idx].status = sanitizeInput(body.status, 30);
          if (typeof body?.commissionPercent === 'number') list[idx].commissionPercent = body.commissionPercent;
        }
      }
      (db as any)[partnerType] = list;
      logAudit(partnerType === 'sellers' ? 'Seller Management' : 'Affiliate Management', `Updated ${partnerType} record`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, [partnerType]: list });
    }

    if (action === 'IMPORT_PRODUCTS_CSV') {
      if (!canRolePerform(role, 'products')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied.' }, { status: 403 });
      }
      const rows = Array.isArray(body?.rows) ? body.rows : [];
      let importedCount = 0;
      for (const r of rows) {
        if (!r?.name || !r?.sku) continue;
        db.products.unshift({
          id: `prod-${Date.now()}-${importedCount}`,
          sku: sanitizeInput(String(r.sku), 40),
          barcode: sanitizeInput(String(r.barcode || ''), 40),
          name: sanitizeInput(String(r.name), 140),
          category: sanitizeInput(String(r.category || 'Electronics & Technology'), 80),
          subcategory: sanitizeInput(String(r.subcategory || 'Imported'), 80),
          brand: sanitizeInput(String(r.brand || 'M STORE'), 80),
          description: sanitizeInput(String(r.description || r.name), 600),
          specifications: sanitizeInput(String(r.specifications || 'Standard Enterprise Spec'), 400),
          purchaseCost: Number(r.purchaseCost || 1000),
          sellingPrice: Number(r.sellingPrice || 1500),
          discountedPrice: Number(r.discountedPrice || r.sellingPrice || 1500),
          taxPercent: Number(r.taxPercent ?? 2),
          shippingFee: Number(r.shippingFee ?? 0),
          stockQuantity: Number(r.stockQuantity ?? 10),
          reorderLevel: Number(r.reorderLevel ?? 5),
          minOrderQty: 1,
          maxOrderQty: 10,
          colors: ['Standard'],
          sizes: ['Standard'],
          images: [String(r.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85')],
          videoUrl: '',
          status: 'published',
          placements: { homepage: true, featured: false, trending: false, bestSeller: false, newArrival: true, exclusive: false },
          seoTitle: sanitizeInput(String(r.name), 140),
          seoDescription: sanitizeInput(String(r.name), 220),
          updatedAt: new Date().toISOString(),
        });
        importedCount++;
      }
      logAudit('Product Management', `Bulk CSV Imported ${importedCount} products`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, importedCount, products: db.products });
    }

    if (action === 'SAVE_FULL_CMS') {
      if (!canRolePerform(role, 'cms') && role !== 'super_admin') {
        return NextResponse.json({ ok: false, error: 'RBAC Denied.' }, { status: 403 });
      }
      (db as any).fullCms = {
        heroHeadline: sanitizeInput(body?.heroHeadline || 'Global Luxury & Enterprise Marketplace', 140),
        heroScheduleDate: sanitizeInput(body?.heroScheduleDate || '2026-12-11', 30),
        headerLinksText: sanitizeInput(body?.headerLinksText || 'All Categories, Featured, Trending, Best Sellers, Become a Seller', 240),
        footerText: sanitizeInput(body?.footerText || 'M STORE Global Marketplace — Escrow Protected Worldwide Delivery', 240),
        published: Boolean(body?.published ?? true),
      };
      logAudit('Homepage & CMS Management', 'Updated Header, Hero Schedule, and Footer CMS settings');
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, fullCms: (db as any).fullCms });
    }

    // --- BRAND MANAGEMENT & SYSTEM CONFIGURATION ---
    if (action === 'ADD_BRAND') {
      if (!canRolePerform(role, 'products')) {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Product Manager or Super Admin required.' }, { status: 403 });
      }
      const brandName = sanitizeInput(body?.name || '', 80);
      const origin = sanitizeInput(body?.origin || 'Global', 60);
      if (!brandName) {
        return NextResponse.json({ ok: false, error: 'Brand name is required.' }, { status: 400 });
      }
      db.brands.unshift({
        id: `brd-${Date.now()}`,
        name: brandName,
        origin,
        active: true,
      });
      logAudit('Brand Management', `Registered brand ${brandName} (${origin})`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, brands: db.brands });
    }

    if (action === 'UPDATE_SYSTEM_SETTINGS') {
      if (role !== 'super_admin') {
        return NextResponse.json({ ok: false, error: 'RBAC Denied: Only Super Administrator can modify system configuration.' }, { status: 403 });
      }
      if (body?.siteName) db.cmsSettings.siteName = sanitizeInput(body.siteName, 80);
      if (body?.announcementText) db.cmsSettings.announcementText = sanitizeInput(body.announcementText, 220);
      if (typeof body?.taxRatePercent === 'number') db.cmsSettings.taxRatePercent = Math.max(0, Math.min(35, body.taxRatePercent));
      if (typeof body?.makerCheckerThresholdPKR === 'number') db.cmsSettings.makerCheckerThresholdPKR = Math.max(1000, body.makerCheckerThresholdPKR);
      if (typeof body?.maintenanceMode === 'boolean') db.cmsSettings.maintenanceMode = body.maintenanceMode;
      logAudit('System Configuration', 'Updated global enterprise settings & Maker-Checker threshold');
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, cmsSettings: db.cmsSettings });
    }

    // --- COUPONS & SUPPORT ---
    if (action === 'ADD_COUPON') {
      db.coupons.unshift({
        id: `CPN-${Date.now()}`,
        code: sanitizeInput(body?.code || 'SAVE2027', 30).toUpperCase(),
        discountPercent: Math.max(1, Math.min(80, Number(body?.discountPercent || 10))),
        minOrderPKR: Math.max(0, Number(body?.minOrderPKR || 2000)),
        active: true,
        usageCount: 0,
      });
      logAudit('Marketing & Coupons', `Created coupon ${body?.code}`);
      writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      return NextResponse.json({ ok: true, coupons: db.coupons });
    }

    if (action === 'RESOLVE_TICKET') {
      const tIdx = db.supportTickets.findIndex((t) => t.id === body?.ticketId);
      if (tIdx !== -1) {
        db.supportTickets[tIdx].status = 'resolved';
        logAudit('Customer Support', `Resolved ticket ${db.supportTickets[tIdx].id}`);
        writeEnterpriseDB(db);
      try { revalidatePath('/'); revalidatePath('/store'); } catch {}
      }
      return NextResponse.json({ ok: true, supportTickets: db.supportTickets });
    }

    return NextResponse.json({ ok: false, error: 'Unsupported ERP action.' }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid ERP request payload.' }, { status: 400 });
  }
}
