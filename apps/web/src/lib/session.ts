export interface MStoreUser {
  id: string;
  email: string;
  fullName: string;
  name: string;
  phone?: string;
  role: 'CUSTOMER' | 'SELLER' | 'ADMIN' | string;
  avatar?: string;
  verifiedOtp?: boolean;
}

const ACCOUNTS_DB_KEY = 'mstore_accounts_vault_v3';
const ACTIVE_USER_KEY = 'mstore_user';
const ACTIVE_TOKEN_KEY = 'mstore_token';
const OTP_STORAGE_KEY = 'mstore_pending_otp_v2';

export function sanitizeText(val: unknown, maxLen = 120): string {
  return String(val ?? '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function generateSecurityOtp(target: string): { code: string; expiresAt: number } {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = Date.now() + 10 * 60 * 1000;
  const normalizedTarget = sanitizeText(target, 140).toLowerCase();
  if (typeof window !== 'undefined') {
    try {
      const payload = JSON.stringify({ target: normalizedTarget, code, expiresAt });
      sessionStorage.setItem(OTP_STORAGE_KEY, payload);
      localStorage.setItem(OTP_STORAGE_KEY, payload);
    } catch {}
  }
  return { code, expiresAt };
}

export function verifySecurityOtp(target: string, codeInput: string): { valid: boolean; reason?: string } {
  if (typeof window === 'undefined') return { valid: false, reason: 'Browser context required.' };
  try {
    const raw = sessionStorage.getItem(OTP_STORAGE_KEY) || localStorage.getItem(OTP_STORAGE_KEY);
    if (!raw) return { valid: false, reason: 'Please click Send Security Code to generate a 6-digit OTP first.' };
    const record = JSON.parse(raw);
    if (Date.now() > Number(record.expiresAt || 0)) {
      sessionStorage.removeItem(OTP_STORAGE_KEY);
      localStorage.removeItem(OTP_STORAGE_KEY);
      return { valid: false, reason: 'OTP code expired. Please click Resend OTP.' };
    }
    const cleanCode = String(codeInput || '').replace(/\D/g, '').trim();
    if (cleanCode.length !== 6) {
      return { valid: false, reason: 'Please enter all 6 digits of your security code.' };
    }
    if (String(record.code).trim() !== cleanCode) {
      return { valid: false, reason: 'Security code does not match. Please enter the generated 6-digit code.' };
    }
    sessionStorage.removeItem(OTP_STORAGE_KEY);
    localStorage.removeItem(OTP_STORAGE_KEY);
    return { valid: true };
  } catch {
    return { valid: false, reason: 'Unable to verify OTP code.' };
  }
}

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
    const cleanEmail = sanitizeText(user.email, 120).toLowerCase();
    const cleanName = sanitizeText(user.fullName || user.name || cleanEmail.split('@')[0], 80);
    vault[cleanEmail] = {
      id: sanitizeText(user.id || Date.now().toString(), 64),
      email: cleanEmail,
      fullName: cleanName,
      name: cleanName,
      phone: sanitizeText(user.phone || '', 30),
      role: sanitizeText(user.role || 'CUSTOMER', 24).toUpperCase(),
      avatar: sanitizeText(user.avatar || '', 300),
      verifiedOtp: true,
      passwordHash: btoa(unescape(encodeURIComponent(rawPassword))),
    };
    localStorage.setItem(ACCOUNTS_DB_KEY, JSON.stringify(vault));
  } catch {}
}

export function verifyAccountFromVault(email: string, rawPassword: string): MStoreUser | null {
  const vault = getSavedVault();
  const cleanEmail = sanitizeText(email, 120).toLowerCase();
  const entry = vault[cleanEmail];
  if (!entry) return null;
  const encoded = btoa(unescape(encodeURIComponent(rawPassword)));
  if (entry.passwordHash !== encoded) return null;
  const { passwordHash: _ph, ...safeUser } = entry;
  return safeUser;
}

export function setActiveSession(user: MStoreUser, token = 'mstore-verified-session') {
  if (typeof window === 'undefined') return;
  const cleanEmail = sanitizeText(user.email, 120).toLowerCase();
  const cleanName = sanitizeText(user.fullName || user.name || cleanEmail.split('@')[0] || 'Member', 80);
  const normalized: MStoreUser = {
    id: sanitizeText(user.id || Date.now().toString(), 64),
    email: cleanEmail,
    fullName: cleanName,
    name: cleanName,
    phone: sanitizeText(user.phone || '', 30),
    role: sanitizeText(user.role || 'CUSTOMER', 24).toUpperCase(),
    avatar: sanitizeText(user.avatar || '', 300),
    verifiedOtp: true,
  };
  const safeToken = sanitizeText(token, 200) || 'mstore-verified-session';
  try {
    localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(normalized));
    localStorage.setItem(ACTIVE_TOKEN_KEY, safeToken);
  } catch {}
  try {
    const cookiePayload = encodeURIComponent(JSON.stringify({ user: normalized, token: safeToken }));
    const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `mstore_auth=${cookiePayload}; path=/; max-age=31536000; SameSite=Lax${secureFlag}`;
  } catch {}
  window.dispatchEvent(new Event('mstore-auth-changed'));
}

export function getActiveSession(): MStoreUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const lsRaw = localStorage.getItem(ACTIVE_USER_KEY);
    if (lsRaw) {
      const parsed = JSON.parse(lsRaw);
      if (parsed?.email) {
        const hasCookie = /(?:^|;\s*)mstore_auth=/.test(document.cookie);
        if (!hasCookie) {
          const payload = encodeURIComponent(
            JSON.stringify({ user: parsed, token: localStorage.getItem(ACTIVE_TOKEN_KEY) || 'mstore-verified-session' })
          );
          const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
          document.cookie = `mstore_auth=${payload}; path=/; max-age=31536000; SameSite=Lax${secureFlag}`;
        }
        return parsed;
      }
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
  document.cookie = 'mstore_auth=; path=/; max-age=0; SameSite=Lax';
  window.dispatchEvent(new Event('mstore-auth-changed'));
}
