export interface MStoreUser {
  id: string;
  email: string;
  fullName: string;
  name: string;
  phone?: string;
  role: 'CUSTOMER' | 'SELLER' | 'ADMIN' | string;
  avatar?: string;
}

const ACCOUNTS_DB_KEY = 'mstore_accounts_vault_v2';
const ACTIVE_USER_KEY = 'mstore_user';
const ACTIVE_TOKEN_KEY = 'mstore_token';

export function getSavedVault(): Record<string, MStoreUser & { passwordHash: string }> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_DB_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveAccountToVault(user: MStoreUser, rawPassword: string) {
  if (typeof window === 'undefined') return;
  try {
    const vault = getSavedVault();
    const cleanEmail = user.email.toLowerCase().trim();
    vault[cleanEmail] = {
      ...user,
      email: cleanEmail,
      passwordHash: btoa(unescape(encodeURIComponent(rawPassword))),
    };
    localStorage.setItem(ACCOUNTS_DB_KEY, JSON.stringify(vault));
  } catch {}
}

export function verifyAccountFromVault(email: string, rawPassword: string): MStoreUser | null {
  const vault = getSavedVault();
  const cleanEmail = email.toLowerCase().trim();
  const entry = vault[cleanEmail];
  if (!entry) return null;
  const encoded = btoa(unescape(encodeURIComponent(rawPassword)));
  if (entry.passwordHash !== encoded) return null;
  const { passwordHash, ...safeUser } = entry;
  return safeUser;
}

export function setActiveSession(user: MStoreUser, token = 'mstore-verified-session') {
  if (typeof window === 'undefined') return;
  const normalized: MStoreUser = {
    id: user.id || Date.now().toString(),
    email: user.email.toLowerCase().trim(),
    fullName: user.fullName || user.name || user.email.split('@')[0],
    name: user.name || user.fullName || user.email.split('@')[0],
    phone: user.phone || '',
    role: (user.role || 'CUSTOMER').toUpperCase(),
    avatar: user.avatar || '',
  };
  try {
    localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(normalized));
    localStorage.setItem(ACTIVE_TOKEN_KEY, token);
  } catch {}
  const cookiePayload = encodeURIComponent(JSON.stringify({ user: normalized, token }));
  document.cookie = `mstore_auth=${cookiePayload}; path=/; max-age=31536000; SameSite=Lax`;
  window.dispatchEvent(new Event('mstore-auth-changed'));
}

export function getActiveSession(): MStoreUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const lsRaw = localStorage.getItem(ACTIVE_USER_KEY);
    if (lsRaw) {
      const parsed = JSON.parse(lsRaw);
      if (parsed?.email) return parsed;
    }
    const cookieMatch = document.cookie.match(/(?:^|;\s*)mstore_auth=([^;]+)/);
    if (cookieMatch) {
      const parsed = JSON.parse(decodeURIComponent(cookieMatch[1]));
      const u = parsed?.user || parsed;
      if (u?.email) {
        localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(u));
        return u;
      }
    }
  } catch {}
  return null;
}

export function clearActiveSession() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ACTIVE_USER_KEY);
    localStorage.removeItem(ACTIVE_TOKEN_KEY);
  } catch {}
  document.cookie = 'mstore_auth=; path=/; max-age=0';
  window.dispatchEvent(new Event('mstore-auth-changed'));
}
