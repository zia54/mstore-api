import { NextResponse } from 'next/server';
import { getPostgresHealthStatus, readVaultFromPostgres, syncVaultToPostgres } from '@/lib/postgres-sync';
import { readEnterpriseDB, writeEnterpriseDB } from '@/lib/enterprise-erp-store';
import { readMarketplaceDB, writeMarketplaceDB } from '@/lib/persistent-store';

export async function GET() {
  const health = await getPostgresHealthStatus();
  if (health.connected) {
    const pgErp = await readVaultFromPostgres<any>('enterprise_erp');
    if (pgErp && Array.isArray(pgErp.products)) {
      writeEnterpriseDB(pgErp);
    } else {
      await syncVaultToPostgres('enterprise_erp', readEnterpriseDB());
    }

    const pgMkt = await readVaultFromPostgres<any>('marketplace_db');
    if (pgMkt && typeof pgMkt === 'object') {
      writeMarketplaceDB(pgMkt);
    } else {
      await syncVaultToPostgres('marketplace_db', readMarketplaceDB());
    }
  }
  return NextResponse.json({ ok: true, postgres: health });
}

export async function POST() {
  const erpSynced = await syncVaultToPostgres('enterprise_erp', readEnterpriseDB());
  const mktSynced = await syncVaultToPostgres('marketplace_db', readMarketplaceDB());
  const health = await getPostgresHealthStatus();
  return NextResponse.json({
    ok: true,
    synced: erpSynced && mktSynced,
    postgres: health,
  });
}
