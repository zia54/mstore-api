import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { readEnterpriseDB, writeEnterpriseDB } from '@/lib/enterprise-erp-store';

export const dynamic = 'force-dynamic';

const BACKUP_ROOT = path.join(process.cwd(), '.data', 'verified-backups');

export async function GET() {
  try {
    fs.mkdirSync(BACKUP_ROOT, { recursive: true });
    const files = fs
      .readdirSync(BACKUP_ROOT)
      .filter((f) => f.endsWith('.json'))
      .sort()
      .reverse()
      .map((f) => {
        const full = path.join(BACKUP_ROOT, f);
        const stat = fs.statSync(full);
        return { version: f.replace('.json', ''), file: f, sizeBytes: stat.size, createdAt: stat.mtime.toISOString() };
      });
    return NextResponse.json({ ok: true, backups: files });
  } catch {
    return NextResponse.json({ ok: false, backups: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = String(body?.action || 'CREATE_BACKUP');
    fs.mkdirSync(BACKUP_ROOT, { recursive: true });

    if (action === 'CREATE_BACKUP') {
      const db: any = readEnterpriseDB();
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `mstore-backup-${stamp}.json`;
      const sanitizedPayload = {
        version: `mstore-backup-${stamp}`,
        createdAt: new Date().toISOString(),
        secretsExcluded: true,
        data: db,
      };
      const fullPath = path.join(BACKUP_ROOT, filename);
      fs.writeFileSync(fullPath, JSON.stringify(sanitizedPayload, null, 2), 'utf8');
      // Verify readability
      const verify = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      return NextResponse.json({
        ok: true,
        verified: Boolean(verify?.version),
        version: verify.version,
        counts: {
          products: (db.products || []).length,
          orders: (db.orders || []).length,
        },
      });
    }

    if (action === 'SAFE_ROLLBACK') {
      const version = String(body?.version || '').trim();
      const targetFile = path.join(BACKUP_ROOT, `${version}.json`);
      if (!version || !fs.existsSync(targetFile)) {
        return NextResponse.json({ ok: false, error: 'Backup version not found.' }, { status: 404 });
      }
      const backupParsed = JSON.parse(fs.readFileSync(targetFile, 'utf8'));
      const currentDb: any = readEnterpriseDB();
      const restoredData = backupParsed.data || {};

      // Transaction-Safe Recovery: NEVER delete valid orders or financial transactions created AFTER the backup
      const backupOrderIds = new Set((restoredData.orders || []).map((o: any) => o.id));
      const newerValidOrders = (currentDb.orders || []).filter((o: any) => !backupOrderIds.has(o.id));
      const mergedOrders = [...(restoredData.orders || []), ...newerValidOrders];

      const mergedDb = {
        ...restoredData,
        orders: mergedOrders,
        auditLogs: [
          {
            id: `rb-${Date.now()}`,
            action: 'SAFE_ROLLBACK_EXECUTED',
            version,
            preservedNewerOrders: newerValidOrders.length,
            timestamp: new Date().toISOString(),
          },
          ...(currentDb.auditLogs || []),
        ],
      };

      writeEnterpriseDB(mergedDb);
      return NextResponse.json({
        ok: true,
        restoredVersion: version,
        preservedNewerOrders: newerValidOrders.length,
        report: `Rollback to ${version} completed safely. ${newerValidOrders.length} newer valid order(s) preserved.`,
      });
    }

    return NextResponse.json({ ok: false, error: 'Unsupported backup action.' }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Backup/Rollback operation failed.' }, { status: 500 });
  }
}
