import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { cachedFetch } from '@/lib/cache';
import { getServerSiteConfig } from '@/lib/configServer';
import { calculateOrderPricing } from '@/lib/orderPricing';
import { getPrivateRecord, IntegrationSecrets } from '@/lib/privateConfig';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

interface CreatedRazorpayOrder {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  orderNumber: string;
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const limit = await checkRateLimit(`rzp_create:${clientIp}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many payment attempts. Please wait a moment.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = await request.json();

    const priced = await calculateOrderPricing(body?.items, body?.couponCode);
    if (!priced.ok) {
      return NextResponse.json({ success: false, error: priced.error }, { status: 400 });
    }

    const amount = priced.data.total;
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid order amount.' }, { status: 400 });
    }

    const [cfg, secrets] = await Promise.all([
      getServerSiteConfig(),
      getPrivateRecord<IntegrationSecrets>('integrations'),
    ]);

    const keyId = (cfg.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '').trim();
    const keySecret = (secrets?.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '').trim();

    if (!cfg.razorpayEnabled || !keyId || !keySecret) {
      return NextResponse.json(
        { success: false, error: 'Razorpay online payments are not configured yet.' },
        { status: 400 }
      );
    }

    const rawIdempKey = typeof body?.idempotencyKey === 'string' ? body.idempotencyKey.trim() : '';
    const idempotencyKey = /^[a-zA-Z0-9_-]{8,100}$/.test(rawIdempKey) ? rawIdempKey : '';

    const createRazorpayOrder = async (): Promise<CreatedRazorpayOrder> => {
      const orderNumber = `FL-${crypto.randomInt(100000, 999999)}`;
      const notes: Record<string, string> = {
        brand: 'FLAURA Scented Candles',
        city: String(body?.city || 'Delhi, India').trim().slice(0, 80),
        orderNumber,
      };
      if (typeof body?.customerName === 'string' && body.customerName.trim()) {
        notes.customerName = body.customerName.trim().slice(0, 120);
      }
      if (typeof body?.phone === 'string' && body.phone.trim()) {
        notes.phone = body.phone.trim().slice(0, 30);
      }
      if (typeof body?.address === 'string' && body.address.trim()) {
        notes.address = body.address.trim().slice(0, 240);
      }
      if (typeof body?.pincode === 'string' && body.pincode.trim()) {
        notes.pincode = body.pincode.trim().slice(0, 12);
      }

      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15_000);
      let rzpRes: Response;
      try {
        rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Basic ${authHeader}`,
          },
          body: JSON.stringify({
            amount: Math.round(amount * 100), // paise
            currency: 'INR',
            receipt: orderNumber,
            notes,
          }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutId);
      }

      const rzpData = await rzpRes.json();
      if (!rzpRes.ok || !rzpData?.id) {
        throw new Error(rzpData?.error?.description || 'Failed to create Razorpay order.');
      }

      return {
        orderId: String(rzpData.id),
        amount: Number(rzpData.amount),
        currency: String(rzpData.currency || 'INR'),
        keyId,
        orderNumber,
      };
    };

    const created = idempotencyKey
      ? await cachedFetch<CreatedRazorpayOrder>(
          `rzp_create_idemp:${idempotencyKey}:${Math.round(amount * 100)}`,
          600_000,
          createRazorpayOrder
        )
      : await createRazorpayOrder();

    return NextResponse.json({
      success: true,
      ...created,
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return NextResponse.json(
        { success: false, error: 'Payment gateway timed out. Please try again.' },
        { status: 504 }
      );
    }
    const msg = err instanceof Error ? err.message : 'Razorpay create-order error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
