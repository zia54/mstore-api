'use client';

import React, { useEffect, useState } from 'react';

export function OwnerSecurityAndBackupWrapper({ children }: { children: React.ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [backupStatus, setBackupStatus] = useState('');
  const [backups, setBackups] = useState<any[]>([]);
  const [selectedBackup, setSelectedBackup] = useState('');

  const loadBackups = async () => {
    try {
      const res = await fetch('/api/admin/backup-rollback', { cache: 'no-store' });
      const data = await res.json();
      if (data?.ok && Array.isArray(data.backups)) {
        setBackups(data.backups);
        if (data.backups[0]?.version) setSelectedBackup(data.backups[0].version);
      }
    } catch {}
  };

  useEffect(() => {
    fetch('/api/auth/owner-gate', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d?.unlocked) {
          setUnlocked(true);
          loadBackups();
        }
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/owner-gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (data?.ok && data?.unlocked) {
        setPasscode('');
        setUnlocked(true);
        loadBackups();
      } else {
        setError(data?.error || 'Invalid Owner Passcode.');
      }
    } catch {
      setError('Unable to verify security gate.');
    } finally {
      setBusy(false);
    }
  };

  const handleLock = async () => {
    await fetch('/api/auth/owner-gate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'LOCK' }),
    });
    setUnlocked(false);
  };

  const handleCreateBackup = async () => {
    setBackupStatus('Creating & verifying encrypted snapshot...');
    try {
      const res = await fetch('/api/admin/backup-rollback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CREATE_BACKUP' }),
      });
      const data = await res.json();
      if (data?.ok) {
        setBackupStatus(`Verified Backup Created: ${data.version} (${data.counts?.products || 0} products, ${data.counts?.orders || 0} orders)`);
        loadBackups();
      } else {
        setBackupStatus('Backup creation failed.');
      }
    } catch {
      setBackupStatus('Backup request failed.');
    }
  };

  const handleSafeRollback = async () => {
    if (!selectedBackup) return;
    if (!window.confirm(`Execute transaction-safe rollback to ${selectedBackup}? Newer valid customer orders and financial records will be preserved.`)) {
      return;
    }
    setBackupStatus('Executing transaction-safe rollback...');
    try {
      const res = await fetch('/api/admin/backup-rollback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SAFE_ROLLBACK', version: selectedBackup }),
      });
      const data = await res.json();
      if (data?.ok) {
        setBackupStatus(data.report || 'Safe rollback completed.');
      } else {
        setBackupStatus(data?.error || 'Rollback failed.');
      }
    } catch {
      setBackupStatus('Rollback request failed.');
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center text-slate-300 text-sm">
        Verifying Owner Admin Security Clearance...
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center px-4">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-md rounded-3xl border border-[#F5D061]/35 bg-slate-950/95 p-8 space-y-5 shadow-2xl"
        >
          <div className="space-y-1">
            <div className="text-[11px] font-black uppercase tracking-widest text-[#F5D061]">
              M STORE Executive Security Vault
            </div>
            <h1 className="text-2xl font-black text-white">Owner Admin Authentication</h1>
            <p className="text-xs text-slate-400">
              Restricted Executive Control Center. Enter your private Owner Admin passcode to continue.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Private Owner Passcode</label>
            <input
              type="password"
              required
              autoFocus
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter secret passcode..."
              className="w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-sm text-white focus:border-[#F5D061] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#F5D061] py-3 text-xs font-black uppercase tracking-wider text-slate-950 hover:bg-amber-300 disabled:opacity-50"
          >
            {busy ? 'Verifying...' : 'Unlock Executive Control Center'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      {/* Executive Backup, Safe Rollback & Session Lock Toolbar */}
      <div className="bg-slate-950 border-b border-[#F5D061]/25 px-4 py-2.5 text-xs text-slate-200">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[11px] font-black text-emerald-300">
              OWNER VERIFIED
            </span>
            <button
              type="button"
              onClick={handleCreateBackup}
              className="rounded-lg bg-[#F5D061] px-3 py-1 text-[11px] font-black text-slate-950 hover:bg-amber-300"
            >
              + Create Verified Backup
            </button>
            {backups.length > 0 && (
              <div className="flex items-center gap-1.5">
                <select
                  value={selectedBackup}
                  onChange={(e) => setSelectedBackup(e.target.value)}
                  className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1 text-[11px] text-white"
                >
                  {backups.map((b) => (
                    <option key={b.version} value={b.version}>
                      {b.version}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleSafeRollback}
                  className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25"
                >
                  Safe Rollback
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {backupStatus && <span className="text-[11px] text-emerald-300 font-semibold">{backupStatus}</span>}
            <button
              type="button"
              onClick={handleLock}
              className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1 text-[11px] font-bold text-rose-200 hover:bg-rose-500/25"
            >
              Lock Admin Session
            </button>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
