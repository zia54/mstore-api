import { Pool } from 'pg';

declare global {
  // eslint-disable-next-line no-var
  var __mstorePgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __mstorePgReady: boolean | undefined;
}

export function getPostgresPool(): Pool | null {
  const connStr = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connStr) return null;

  if (!global.__mstorePgPool) {
    global.__mstorePgPool = new Pool({
      connectionString: connStr,
      ssl: connStr.includes('localhost') || connStr.includes('127.0.0.1') ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30_000,
    });
  }
  return global.__mstorePgPool;
}

export async function ensurePostgresTables(pool: Pool): Promise<void> {
  if (global.__mstorePgReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS mstore_kv_vault (
      vault_key TEXT PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS mstore_products (
      id TEXT PRIMARY KEY,
      sku TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      brand TEXT,
      purchase_cost NUMERIC(14,2) NOT NULL DEFAULT 0,
      selling_price NUMERIC(14,2) NOT NULL DEFAULT 0,
      discounted_price NUMERIC(14,2) NOT NULL DEFAULT 0,
      stock_quantity INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS mstore_orders (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone TEXT,
      city TEXT,
      total_pkr NUMERIC(14,2) NOT NULL DEFAULT 0,
      payment_method TEXT,
      courier_provider TEXT,
      tracking_number TEXT,
      status TEXT NOT NULL,
      payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS mstore_journal_entries (
      id TEXT PRIMARY KEY,
      entry_date DATE NOT NULL,
      reference TEXT NOT NULL,
      description TEXT NOT NULL,
      debit_account TEXT NOT NULL,
      credit_account TEXT NOT NULL,
      amount NUMERIC(14,2) NOT NULL,
      status TEXT NOT NULL,
      created_by TEXT,
      approved_by TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS mstore_audit_logs (
      id TEXT PRIMARY KEY,
      module_name TEXT NOT NULL,
      actor TEXT NOT NULL,
      action_detail TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  global.__mstorePgReady = true;
}

export async function readVaultFromPostgres<T = unknown>(vaultKey: string): Promise<T | null> {
  const pool = getPostgresPool();
  if (!pool) return null;
  try {
    await ensurePostgresTables(pool);
    const res = await pool.query('SELECT payload FROM mstore_kv_vault WHERE vault_key = $1 LIMIT 1', [vaultKey]);
    if (res.rows.length > 0 && res.rows[0].payload) {
      return res.rows[0].payload as T;
    }
    return null;
  } catch (err) {
    console.error('[M STORE PostgreSQL Read Warning]:', err);
    return null;
  }
}

export async function syncVaultToPostgres(vaultKey: string, payload: unknown): Promise<boolean> {
  const pool = getPostgresPool();
  if (!pool) return false;
  try {
    await ensurePostgresTables(pool);
    await pool.query(
      `INSERT INTO mstore_kv_vault (vault_key, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (vault_key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
      [vaultKey, JSON.stringify(payload)]
    );

    const data = payload as Record<string, unknown>;
    if (vaultKey === 'enterprise_erp' && data) {
      const products = Array.isArray(data.products) ? data.products : [];
      const activeIds = products.map((x: any) => String(x.id)).filter(Boolean);
      if (activeIds.length === 0) {
        await pool.query('DELETE FROM mstore_products');
      } else {
        await pool.query('DELETE FROM mstore_products WHERE NOT (id = ANY($1::text[]))', [activeIds]);
      }
      for (const p of products as Array<Record<string, unknown>>) {
        if (!p?.id || !p?.sku) continue;
        await pool.query(
          `INSERT INTO mstore_products (id, sku, name, category, brand, purchase_cost, selling_price, discounted_price, stock_quantity, status, metadata, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, NOW())
           ON CONFLICT (id) DO UPDATE SET
             sku = EXCLUDED.sku,
             name = EXCLUDED.name,
             category = EXCLUDED.category,
             brand = EXCLUDED.brand,
             purchase_cost = EXCLUDED.purchase_cost,
             selling_price = EXCLUDED.selling_price,
             discounted_price = EXCLUDED.discounted_price,
             stock_quantity = EXCLUDED.stock_quantity,
             status = EXCLUDED.status,
             metadata = EXCLUDED.metadata,
             updated_at = NOW()`,
          [
            String(p.id),
            String(p.sku),
            String(p.name || ''),
            String(p.category || 'General'),
            String(p.brand || 'M STORE'),
            Number(p.purchaseCost || 0),
            Number(p.sellingPrice || 0),
            Number(p.discountedPrice || 0),
            Number(p.stockQuantity || 0),
            String(p.status || 'published'),
            JSON.stringify(p),
          ]
        );
      }

      const journals = Array.isArray(data.journalEntries) ? data.journalEntries : [];
      for (const j of journals as Array<Record<string, unknown>>) {
        if (!j?.id) continue;
        await pool.query(
          `INSERT INTO mstore_journal_entries (id, entry_date, reference, description, debit_account, credit_account, amount, status, created_by, approved_by)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, approved_by = EXCLUDED.approved_by`,
          [
            String(j.id),
            String(j.date || new Date().toISOString().slice(0, 10)),
            String(j.reference || ''),
            String(j.description || ''),
            String(j.debitAccount || ''),
            String(j.creditAccount || ''),
            Number(j.amount || 0),
            String(j.status || 'posted'),
            String(j.createdBy || 'System'),
            String(j.approvedBy || ''),
          ]
        );
      }

      const audits = Array.isArray(data.auditTrail) ? data.auditTrail : [];
      for (const a of audits.slice(0, 25) as Array<Record<string, unknown>>) {
        if (!a?.id) continue;
        await pool.query(
          `INSERT INTO mstore_audit_logs (id, module_name, actor, action_detail)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (id) DO NOTHING`,
          [String(a.id), String(a.module || 'System'), String(a.actor || 'Admin'), String(a.action || '')]
        );
      }
    }

    if (vaultKey === 'marketplace_db' && data && Array.isArray(data.orders)) {
      for (const o of data.orders as Array<Record<string, unknown>>) {
        if (!o?.id) continue;
        await pool.query(
          `INSERT INTO mstore_orders (id, customer_name, phone, city, total_pkr, payment_method, courier_provider, tracking_number, status, payload, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, NOW())
           ON CONFLICT (id) DO UPDATE SET
             courier_provider = EXCLUDED.courier_provider,
             tracking_number = EXCLUDED.tracking_number,
             status = EXCLUDED.status,
             payload = EXCLUDED.payload,
             updated_at = NOW()`,
          [
            String(o.id),
            String(o.fullName || 'Verified Customer'),
            String(o.phone || ''),
            String(o.city || ''),
            Number(o.total || 0),
            String(o.paymentMethod || ''),
            String(o.courierProvider || ''),
            String(o.trackingNumber || ''),
            String(o.status || 'Confirmed'),
            JSON.stringify(o),
          ]
        );
      }
    }
    return true;
  } catch (err) {
    console.error('[M STORE PostgreSQL Sync Warning]:', err);
    return false;
  }
}

export async function getPostgresHealthStatus(): Promise<{ connected: boolean; mode: string; tables: string[] }> {
  const pool = getPostgresPool();
  const tables = ['mstore_kv_vault', 'mstore_products', 'mstore_orders', 'mstore_journal_entries', 'mstore_audit_logs'];
  if (!pool) {
    return {
      connected: false,
      mode: 'Hybrid Fail-Safe Mode (Add DATABASE_URL in .env to bind live PostgreSQL)',
      tables,
    };
  }
  try {
    await ensurePostgresTables(pool);
    await pool.query('SELECT 1');
    return {
      connected: true,
      mode: 'PostgreSQL Primary Cluster Connected & Synced',
      tables,
    };
  } catch {
    return {
      connected: false,
      mode: 'Fail-Safe Mode (PostgreSQL host unreachable)',
      tables,
    };
  }
}
