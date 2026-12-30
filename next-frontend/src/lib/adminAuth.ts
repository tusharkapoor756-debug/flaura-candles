import crypto from 'crypto';
import { cookies } from 'next/headers';
import { AdminAuthRecord, getPrivateRecordStatus } from './privateConfig';

export const ADMIN_COOKIE_NAME = 'flaura_admin_session';

// Best-effort in-memory revocation timestamp for initial-password-only mode (before DB row exists)
let localInvalidBefore = 0;

export function markLocalTokensInvalidBefore(ts = Date.now()) {
  localInvalidBefore = Math.max(localInvalidBefore, ts);
}

interface SessionPayload {
  role: 'admin';
  exp: number;
  iat: number;
  tv: number;
}

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  return secret && secret.length >= 16 ? secret : null;
}

export function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return { salt: usedSalt, hash: derived };
}

export function verifyPasswordHash(password: string, record: AdminAuthRecord): boolean {
  try {
    const derived = crypto.scryptSync(password, record.salt, 64);
    const stored = Buffer.from(record.hash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

export async function verifyAdminPassword(candidate: string): Promise<boolean> {
  if (!candidate) return false;
  const storedRes = await getPrivateRecordStatus<AdminAuthRecord>('admin_auth');

  // Fail-closed on DB/network errors — NEVER fall back to ADMIN_INITIAL_PASSWORD
  if (storedRes.status === 'error') {
    return false;
  }

  if (storedRes.status === 'found') {
    const stored = storedRes.value;
    if (!stored?.salt || !stored?.hash) {
      return false;
    }
    return verifyPasswordHash(candidate, stored);
  }

  // Only allow ADMIN_INITIAL_PASSWORD when admin_auth is genuinely not_found (PGRST116)
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD;
  if (!initialPassword) {
    return false;
  }
  const candBuf = Buffer.from(candidate);
  const initBuf = Buffer.from(initialPassword);
  if (candBuf.length !== initBuf.length) return false;
  return crypto.timingSafeEqual(candBuf, initBuf);
}

export function createSessionToken(tokenVersion = 1): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET environment variable is not configured (min 16 characters).');
  }
  const now = Date.now();
  const exp = now + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp, iat: now, tv: tokenVersion })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function parseAndVerifySessionToken(token?: string | null): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const secret = getSessionSecret();
  if (!secret) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  try {
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Partial<SessionPayload>;
    if (
      decoded?.role !== 'admin' ||
      typeof decoded?.exp !== 'number' ||
      decoded.exp <= Date.now()
    ) {
      return null;
    }
    return {
      role: 'admin',
      exp: decoded.exp,
      iat: typeof decoded.iat === 'number' ? decoded.iat : 0,
      tv: typeof decoded.tv === 'number' ? decoded.tv : 1,
    };
  } catch {
    return null;
  }
}

export function verifySessionToken(token?: string | null): boolean {
  return parseAndVerifySessionToken(token) !== null;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    const parsed = parseAndVerifySessionToken(token);
    if (!parsed) return false;

    const storedRes = await getPrivateRecordStatus<AdminAuthRecord>('admin_auth');
    if (storedRes.status === 'error') {
      return false; // Fail-closed on DB error
    }

    if (storedRes.status === 'found') {
      const record = storedRes.value;
      const currentVersion = typeof record.tokenVersion === 'number' ? record.tokenVersion : 1;
      if (parsed.tv !== currentVersion) {
        return false;
      }
      if (
        typeof record.tokensInvalidBefore === 'number' &&
        parsed.iat < record.tokensInvalidBefore
      ) {
        return false;
      }
      return true;
    }

    // not_found (initial password mode)
    return parsed.tv === 1 && parsed.iat >= localInvalidBefore;
  } catch {
    return false;
  }
}
