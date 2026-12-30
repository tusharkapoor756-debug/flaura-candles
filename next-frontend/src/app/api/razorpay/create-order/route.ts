import { NextResponse } from 'next/server';
import { getServerSiteConfig } from '@/lib/configServer';
import { getPrivateRecord, IntegrationSecrets } from '@/lib/privateConfig';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const amount = Number(body?.amount);
    const receipt = String(body?.receipt || `FL-${Date.now()}`);

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid order amount.' }, { status: 400 });
    }

    const cfg = await getServerSiteConfig();
    const secrets = (await getPrivateRecord<IntegrationSecrets>('integrations')) || {};

    const keyId = (cfg.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '').trim();
    const keySecret = (secrets.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '').trim();

    if (!cfg.razorpayEnabled || !keyId || !keySecret) {
      return NextResponse.json(
        { success: false, error: 'Razorpay online payments are not configured yet.' },
        { status: 400 }
      );
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100), // paise
        currency: 'INR',
        receipt: receipt.slice(0, 40),
        notes: {
          brand: 'FLAURA Scented Candles',
          city: 'Delhi, India',
        },
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData?.id) {
      return NextResponse.json(
        { success: false, error: rzpData?.error?.description || 'Failed to create Razorpay order.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      orderId: rzpData.id,
      amount: rzpData.amount,
      currency: rzpData.currency || 'INR',
      keyId,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Razorpay create-order error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
