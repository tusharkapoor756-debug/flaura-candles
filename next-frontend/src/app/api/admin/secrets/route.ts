import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { getPrivateRecord, IntegrationSecrets, setPrivateRecord } from '@/lib/privateConfig';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const secrets = (await getPrivateRecord<IntegrationSecrets>('integrations')) || {};
  return NextResponse.json({
    hasRazorpaySecret: Boolean(secrets.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET),
    hasShiprocketPassword: Boolean(secrets.shiprocketPassword || process.env.SHIPROCKET_PASSWORD),
  });
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const existing = (await getPrivateRecord<IntegrationSecrets>('integrations')) || {};
    const updated: IntegrationSecrets = {
      ...existing,
      updatedAt: new Date().toISOString(),
    };

    if (typeof body?.razorpayKeySecret === 'string' && body.razorpayKeySecret.trim()) {
      updated.razorpayKeySecret = body.razorpayKeySecret.trim();
    }
    if (typeof body?.shiprocketPassword === 'string' && body.shiprocketPassword.trim()) {
      updated.shiprocketPassword = body.shiprocketPassword.trim();
    }

    const saved = await setPrivateRecord('integrations', updated);
    if (!saved.ok) {
      return NextResponse.json(
        { success: false, error: saved.error || 'Failed to save integration secrets.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      hasRazorpaySecret: Boolean(updated.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET),
      hasShiprocketPassword: Boolean(updated.shiprocketPassword || process.env.SHIPROCKET_PASSWORD),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to save secrets';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
