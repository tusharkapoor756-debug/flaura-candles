import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { CustomerOrder, getOrders, saveOrders } from '@/lib/data';
import { getServerSiteConfig } from '@/lib/configServer';
import { getPrivateRecord, IntegrationSecrets } from '@/lib/privateConfig';
import { pushOrderToShiprocket } from '@/lib/shiprocket';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const signature = request.headers.get('x-razorpay-signature')?.trim() || '';
    if (!signature) {
      return NextResponse.json({ error: 'Missing x-razorpay-signature header.' }, { status: 400 });
    }

    const rawBody = await request.text();
    const [cfg, secrets] = await Promise.all([
      getServerSiteConfig(),
      getPrivateRecord<IntegrationSecrets>('integrations'),
    ]);

    const webhookSecret = (
      secrets?.razorpayWebhookSecret ||
      process.env.RAZORPAY_WEBHOOK_SECRET ||
      ''
    ).trim();

    if (!webhookSecret) {
      return NextResponse.json(
        { error: 'Razorpay webhook secret is not configured.' },
        { status: 500 }
      );
    }

    const expectedSig = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: 'Invalid Razorpay webhook signature.' }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    if (event?.event !== 'payment.captured') {
      return NextResponse.json({ received: true, ignored: true });
    }

    const payment = event?.payload?.payment?.entity;
    const paymentId = typeof payment?.id === 'string' ? payment.id : '';
    const razorpayOrderId = typeof payment?.order_id === 'string' ? payment.order_id : '';

    if (
      !paymentId ||
      !razorpayOrderId ||
      payment?.status !== 'captured' ||
      payment?.currency !== 'INR'
    ) {
      return NextResponse.json({ received: true, skipped: true });
    }

    // Check if order was already recorded by /api/razorpay/verify
    const { data: existingOrder, error: lookupErr } = await supabaseAdmin
      .from('orders')
      .select('id')
      .eq('razorpay_payment_id', paymentId)
      .limit(1)
      .maybeSingle();

    if (lookupErr) {
      console.error('Webhook order lookup error:', lookupErr);
      return NextResponse.json({ error: 'Database lookup failed.' }, { status: 500 });
    }

    if (existingOrder) {
      return NextResponse.json({ received: true, alreadyProcessed: true });
    }

    // Fetch Razorpay order details for receipt/notes if available
    const keyId = (cfg.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '').trim();
    const keySecret = (secrets?.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '').trim();
    let rzpNotes: Record<string, unknown> =
      payment?.notes && typeof payment.notes === 'object' ? payment.notes : {};
    let receiptStr = '';

    if (keyId && keySecret) {
      try {
        const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10_000);
        try {
          const rzpOrderRes = await fetch(
            `https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpayOrderId)}`,
            { headers: { Authorization: `Basic ${authHeader}` }, signal: controller.signal }
          );
          if (rzpOrderRes.ok) {
            const rzpOrder = await rzpOrderRes.json();
            if (typeof rzpOrder?.receipt === 'string' && /^FL-[A-Za-z0-9-]+$/.test(rzpOrder.receipt)) {
              receiptStr = rzpOrder.receipt;
            }
            if (rzpOrder?.notes && typeof rzpOrder.notes === 'object') {
              rzpNotes = { ...rzpOrder.notes, ...rzpNotes };
            }
          }
        } finally {
          clearTimeout(timeoutId);
        }
      } catch {
        // Proceed with payment entity metadata
      }
    }

    if (!receiptStr && typeof rzpNotes.orderNumber === 'string' && /^FL-[A-Za-z0-9-]+$/.test(rzpNotes.orderNumber)) {
      receiptStr = rzpNotes.orderNumber;
    }
    if (!receiptStr) {
      receiptStr = `FL-${crypto.randomInt(100000, 999999)}`;
    }

    const totalRupees = Math.max(0, Math.round(Number(payment.amount || 0) / 100));
    const customerName = String(rzpNotes.customerName || 'Flaura Customer').trim().slice(0, 120);
    const phone = String(rzpNotes.phone || payment.contact || '').trim().slice(0, 30);
    const address = String(rzpNotes.address || 'Recovered via Razorpay Webhook').trim().slice(0, 400);
    const city = String(rzpNotes.city || 'Delhi').trim().slice(0, 80);
    const pincode = String(rzpNotes.pincode || '').trim().slice(0, 12);

    const newOrder: CustomerOrder = {
      id: `order-${crypto.randomUUID()}`,
      orderNumber: receiptStr,
      customerName,
      phone,
      address,
      city,
      pincode,
      items: [],
      subtotal: totalRupees,
      shipping: 0,
      total: totalRupees,
      status: 'Confirmed',
      paymentMethod: 'Razorpay (Webhook)',
      razorpayOrderId,
      razorpayPaymentId: paymentId,
      paymentStatus: 'Paid',
      createdAt: new Date().toISOString(),
    };

    const { error: insertErr } = await supabaseAdmin.from('orders').insert({
      id: newOrder.id,
      order_number: newOrder.orderNumber,
      customer_name: newOrder.customerName,
      phone: newOrder.phone,
      address: newOrder.address,
      city: newOrder.city,
      pincode: newOrder.pincode,
      items: newOrder.items,
      subtotal: newOrder.subtotal,
      shipping: newOrder.shipping,
      total: newOrder.total,
      status: newOrder.status,
      payment_method: newOrder.paymentMethod,
      razorpay_order_id: newOrder.razorpayOrderId,
      razorpay_payment_id: newOrder.razorpayPaymentId,
      payment_status: 'Paid',
      created_at: newOrder.createdAt,
    });

    if (insertErr) {
      if (insertErr.code === '23505') {
        return NextResponse.json({ received: true, alreadyProcessed: true });
      }
      console.error('Webhook order insert error:', insertErr);
      return NextResponse.json({ error: 'Failed to persist webhook order.' }, { status: 500 });
    }

    if (!process.env.VERCEL) {
      const localOrders = getOrders();
      localOrders.unshift(newOrder);
      saveOrders(localOrders);
    }

    // Only auto-push to Shiprocket if items are present; webhook placeholders (items: [])
    // are enriched and pushed by /api/razorpay/verify once client verification completes.
    if (newOrder.items.length > 0 && (secrets?.shiprocketAutoPush ?? cfg.shiprocketAutoPush)) {
      await pushOrderToShiprocket(newOrder);
    }

    return NextResponse.json({ received: true, orderNumber: newOrder.orderNumber });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Webhook processing failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
