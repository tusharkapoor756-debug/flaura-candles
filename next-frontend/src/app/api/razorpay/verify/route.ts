import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { CustomerOrder, getOrders, saveOrders } from '@/lib/data';
import { getServerSiteConfig } from '@/lib/configServer';
import { calculateOrderPricing } from '@/lib/orderPricing';
import { getPrivateRecord, IntegrationSecrets } from '@/lib/privateConfig';
import { supabaseAdmin } from '@/lib/supabase';
import { pushOrderToShiprocket } from '@/lib/shiprocket';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderPayload,
    } = body || {};

    if (
      typeof razorpay_order_id !== 'string' ||
      typeof razorpay_payment_id !== 'string' ||
      typeof razorpay_signature !== 'string' ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        { success: false, error: 'Missing Razorpay verification fields.' },
        { status: 400 }
      );
    }

    const [cfg, secrets] = await Promise.all([
      getServerSiteConfig(),
      getPrivateRecord<IntegrationSecrets>('integrations'),
    ]);

    const keyId = (cfg.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '').trim();
    const keySecret = (secrets?.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '').trim();

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { success: false, error: 'Razorpay credentials are missing on server.' },
        { status: 500 }
      );
    }

    const expectedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(razorpay_signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json(
        { success: false, error: 'Invalid Razorpay payment signature.' },
        { status: 400 }
      );
    }

    // Prevent replay of razorpay_payment_id
    const localOrders = getOrders();
    if (localOrders.some((o) => o.razorpayPaymentId === razorpay_payment_id)) {
      return NextResponse.json(
        { success: false, error: 'This payment has already been processed.' },
        { status: 409 }
      );
    }

    try {
      const { data: existingOrder } = await supabaseAdmin
        .from('orders')
        .select('id')
        .eq('razorpay_payment_id', razorpay_payment_id)
        .limit(1)
        .maybeSingle();

      if (existingOrder) {
        return NextResponse.json(
          { success: false, error: 'This payment has already been processed.' },
          { status: 409 }
        );
      }
    } catch {
      // Continue; DB unique index will also guard on insert
    }

    // Server-side authoritative pricing calculation
    const priced = await calculateOrderPricing(orderPayload?.items, orderPayload?.couponCode);
    if (!priced.ok) {
      return NextResponse.json({ success: false, error: priced.error }, { status: 400 });
    }
    const expectedPaise = Math.round(priced.data.total * 100);

    // Verify order & payment status and paid amount directly with Razorpay API
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const [rzpOrderRes, rzpPayRes] = await Promise.all([
      fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpay_order_id)}`, {
        headers: { Authorization: `Basic ${authHeader}` },
      }),
      fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`, {
        headers: { Authorization: `Basic ${authHeader}` },
      }),
    ]);

    if (!rzpOrderRes.ok || !rzpPayRes.ok) {
      return NextResponse.json(
        { success: false, error: 'Could not verify payment with Razorpay API.' },
        { status: 400 }
      );
    }

    const [rzpOrder, rzpPayment] = await Promise.all([rzpOrderRes.json(), rzpPayRes.json()]);

    const orderPaid =
      rzpOrder?.status === 'paid' && Number(rzpOrder?.amount_paid) >= expectedPaise;
    const paymentValid =
      rzpPayment?.order_id === razorpay_order_id &&
      rzpPayment?.currency === 'INR' &&
      (rzpPayment?.status === 'captured' || rzpPayment?.status === 'authorized') &&
      Number(rzpPayment?.amount) >= expectedPaise;

    if (!orderPaid || !paymentValid) {
      return NextResponse.json(
        { success: false, error: 'Payment amount or status did not match order total.' },
        { status: 400 }
      );
    }

    const customerName = String(orderPayload?.customerName || 'Flaura Customer').trim().slice(0, 120);
    const phone = String(orderPayload?.phone || '').trim().slice(0, 30);
    const address = String(orderPayload?.address || '').trim().slice(0, 400);
    const city = String(orderPayload?.city || 'Delhi').trim().slice(0, 80);
    const pincode = String(orderPayload?.pincode || '').trim().slice(0, 12);

    if (!customerName || !phone || !address) {
      return NextResponse.json(
        { success: false, error: 'Customer name, phone, and address are required.' },
        { status: 400 }
      );
    }

    const receiptStr = typeof rzpOrder?.receipt === 'string' && /^FL-[A-Za-z0-9-]+$/.test(rzpOrder.receipt)
      ? rzpOrder.receipt
      : `FL-${crypto.randomInt(100000, 999999)}`;

    const newOrder: CustomerOrder = {
      id: `order-${crypto.randomUUID()}`,
      orderNumber: receiptStr,
      customerName,
      phone,
      address,
      city,
      pincode,
      items: priced.data.items,
      subtotal: priced.data.subtotal,
      shipping: priced.data.shipping,
      total: priced.data.total,
      status: 'Confirmed',
      paymentMethod: 'Razorpay',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentStatus: 'Paid',
      createdAt: new Date().toISOString(),
    };

    try {
      const baseRow = {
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
        created_at: newOrder.createdAt,
      };
      const { error } = await supabaseAdmin.from('orders').insert({
        ...baseRow,
        razorpay_order_id: newOrder.razorpayOrderId,
        razorpay_payment_id: newOrder.razorpayPaymentId,
        payment_status: 'Paid',
      });
      if (error) {
        if (error.code === '23505') {
          return NextResponse.json(
            { success: false, error: 'This payment has already been processed.' },
            { status: 409 }
          );
        }
        await supabaseAdmin.from('orders').insert(baseRow);
      }
    } catch (dbErr) {
      console.warn('Supabase paid order insert warning:', dbErr);
    }

    localOrders.unshift(newOrder);
    saveOrders(localOrders);

    // Optional auto-push to Shiprocket if enabled
    let shiprocketResult = null;
    if (cfg.shiprocketAutoPush) {
      shiprocketResult = await pushOrderToShiprocket(newOrder);
    }

    return NextResponse.json({
      success: true,
      order: newOrder,
      shiprocket: shiprocketResult,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Razorpay verification failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
