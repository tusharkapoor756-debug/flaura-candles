import { NextResponse } from 'next/server';
import {
  hashPassword,
  isAdminAuthenticated,
  verifyAdminPassword,
} from '@/lib/adminAuth';
import { setPrivateRecord } from '@/lib/privateConfig';
import { isSameOriginRequest } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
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

    const { salt, hash } = hashPassword(newPassword);
    const saved = await setPrivateRecord('admin_auth', {
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    });

    if (!saved.ok) {
      return NextResponse.json(
        { success: false, error: saved.error || 'Failed to persist new password.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: 'Admin password updated successfully.' });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Password update failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
