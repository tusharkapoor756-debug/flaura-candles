import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { getServerSiteConfig } from '@/lib/configServer';
import { getPrivateRecord, IntegrationSecrets, setPrivateRecord } from '@/lib/privateConfig';
import { isSameOriginRequest } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const [secrets, cfg] = await Promise.all([
    getPrivateRecord<IntegrationSecrets>('integrations'),
    getServerSiteConfig(),
  ]);

  return NextResponse.json({
    hasRazorpaySecret: Boolean(secrets?.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET),
    hasRazorpayWebhookSecret: Boolean(
      secrets?.razorpayWebhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET
    ),
    hasShiprocketPassword: Boolean(secrets?.shiprocketPassword || process.env.SHIPROCKET_PASSWORD),
    shiprocketEmail: secrets?.shiprocketEmail || cfg.shiprocketEmail || '',
    shiprocketPickupLocation:
      secrets?.shiprocketPickupLocation || cfg.shiprocketPickupLocation || 'Primary',
    shiprocketAutoPush: Boolean(secrets?.shiprocketAutoPush ?? cfg.shiprocketAutoPush),
  });
}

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
    const existing = (await getPrivateRecord<IntegrationSecrets>('integrations')) || {};
    const updated: IntegrationSecrets = {
      ...existing,
      updatedAt: new Date().toISOString(),
    };

    if (typeof body?.razorpayKeySecret === 'string' && body.razorpayKeySecret.trim()) {
      updated.razorpayKeySecret = body.razorpayKeySecret.trim();
    }
    if (typeof body?.razorpayWebhookSecret === 'string' && body.razorpayWebhookSecret.trim()) {
      updated.razorpayWebhookSecret = body.razorpayWebhookSecret.trim();
    }
    if (typeof body?.shiprocketPassword === 'string' && body.shiprocketPassword.trim()) {
      updated.shiprocketPassword = body.shiprocketPassword.trim();
    }
    if (body?.shiprocketEmail !== undefined) {
      updated.shiprocketEmail = String(body.shiprocketEmail || '').trim();
    }
    if (body?.shiprocketPickupLocation !== undefined) {
      updated.shiprocketPickupLocation =
        String(body.shiprocketPickupLocation || 'Primary').trim() || 'Primary';
    }
    if (body?.shiprocketAutoPush !== undefined) {
      updated.shiprocketAutoPush = Boolean(body.shiprocketAutoPush);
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
      hasRazorpayWebhookSecret: Boolean(
        updated.razorpayWebhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET
      ),
      hasShiprocketPassword: Boolean(updated.shiprocketPassword || process.env.SHIPROCKET_PASSWORD),
      shiprocketEmail: updated.shiprocketEmail || '',
      shiprocketPickupLocation: updated.shiprocketPickupLocation || 'Primary',
      shiprocketAutoPush: Boolean(updated.shiprocketAutoPush),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to save secrets';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
