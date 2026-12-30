import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  isAdminAuthenticated,
  markLocalTokensInvalidBefore,
  verifyAdminPassword,
} from '@/lib/adminAuth';
import {
  AdminAuthRecord,
  getPrivateRecordStatus,
  setPrivateRecord,
} from '@/lib/privateConfig';
import {
  checkRateLimit,
  getClientIp,
  isSameOriginRequest,
  resetRateLimit,
} from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }

  const clientIp = getClientIp(request);
  const rateKey = `admin_auth:${clientIp}`;
  const limit = await checkRateLimit(rateKey, MAX_LOGIN_ATTEMPTS, LOCKOUT_WINDOW_MS);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many failed login attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minute(s).`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSec) },
      }
    );
  }

  try {
    const body = await request.json();
    const password = typeof body?.password === 'string' ? body.password : '';

    const ok = await verifyAdminPassword(password);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: 'Incorrect admin password.' },
        { status: 401 }
      );
    }

    await resetRateLimit(rateKey);

    const authRes = await getPrivateRecordStatus<AdminAuthRecord>('admin_auth');
    const tokenVersion =
      authRes.status === 'found' && typeof authRes.value.tokenVersion === 'number'
        ? authRes.value.tokenVersion
        : 1;

    const isHttps =
      request.headers.get('x-forwarded-proto') === 'https' ||
      request.url.startsWith('https://');
    const token = createSessionToken(tokenVersion);
    const res = NextResponse.json({ success: true, authenticated: true });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'strict',
      path: '/',
      secure: isHttps,
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Authentication error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }

  const authenticated = await isAdminAuthenticated();
  if (authenticated) {
    // Revoke active session tokens across all instances only for authenticated admin callers
    const authRes = await getPrivateRecordStatus<AdminAuthRecord>('admin_auth');
    if (authRes.status === 'found') {
      const nextVersion =
        (typeof authRes.value.tokenVersion === 'number' ? authRes.value.tokenVersion : 1) + 1;
      await setPrivateRecord('admin_auth', {
        ...authRes.value,
        tokenVersion: nextVersion,
        tokensInvalidBefore: Date.now(),
        updatedAt: new Date().toISOString(),
      });
    } else {
      markLocalTokensInvalidBefore(Date.now());
    }
  }

  const isHttps =
    request.headers.get('x-forwarded-proto') === 'https' ||
    request.url.startsWith('https://');
  const res = NextResponse.json({ success: true, authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    secure: isHttps,
    maxAge: 0,
  });
  return res;
}
