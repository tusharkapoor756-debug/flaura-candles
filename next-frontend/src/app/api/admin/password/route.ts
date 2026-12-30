import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  hashPassword,
  isAdminAuthenticated,
  verifyAdminPassword,
} from '@/lib/adminAuth';
import { AdminAuthRecord, getPrivateRecordStatus, setPrivateRecord } from '@/lib/privateConfig';
import { checkRateLimit, getClientIp, isSameOriginRequest } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }

  const clientIp = getClientIp(request);
  const limit = await checkRateLimit(`admin_pw:${clientIp}`, 5, 15 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many password change attempts. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword.trim() : '';

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, error: 'Both current and new passwords are required.' },
        { status: 400 }
      );
    }

    if (newPassword.length < 12) {
      return NextResponse.json(
        { success: false, error: 'New password must be at least 12 characters.' },
        { status: 400 }
      );
    }

    const validCurrent = await verifyAdminPassword(currentPassword);
    if (!validCurrent) {
      return NextResponse.json(
        { success: false, error: 'Current password is incorrect.' },
        { status: 403 }
      );
    }

    const existingRes = await getPrivateRecordStatus<AdminAuthRecord>('admin_auth');
    const nextVersion =
      existingRes.status === 'found' && typeof existingRes.value.tokenVersion === 'number'
        ? existingRes.value.tokenVersion + 1
        : 2;

    const { salt, hash } = hashPassword(newPassword);
    const saved = await setPrivateRecord('admin_auth', {
      salt,
      hash,
      tokenVersion: nextVersion,
      tokensInvalidBefore: Date.now(),
      updatedAt: new Date().toISOString(),
    });

    if (!saved.ok) {
      return NextResponse.json(
        { success: false, error: saved.error || 'Failed to persist new password.' },
        { status: 500 }
      );
    }

    const isHttps =
      request.headers.get('x-forwarded-proto') === 'https' ||
      request.url.startsWith('https://');
    const freshToken = createSessionToken(nextVersion);
    const res = NextResponse.json({ success: true, message: 'Admin password updated successfully.' });
    res.cookies.set(ADMIN_COOKIE_NAME, freshToken, {
      httpOnly: true,
      sameSite: 'strict',
      path: '/',
      secure: isHttps,
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Password update failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
