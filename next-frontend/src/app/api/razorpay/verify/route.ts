import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { CustomerOrder, getOrders, saveOrders } from '@/lib/data';
import { getServerSiteConfig } from '@/lib/configServer';
import { calculateOrderPricing } from '@/lib/orderPricing';
import { getPrivateRecord, IntegrationSecrets } from '@/lib/privateConfig';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { supabaseAdmin } from '@/lib/supabase';
import { pushOrderToShiprocket } from '@/lib/shiprocket';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const limit = await checkRateLimit(`rzp_verify:${clientIp}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many verification attempts. Please wait a moment.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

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

    // Prevent replay of razorpay_payment_id (allow enriching webhook-created placeholder orders with empty items)
    const hasExistingItems = (items: unknown): boolean => Array.isArray(items) && items.length > 0;

    interface ExistingOrderRow {
      id: string;
      order_number?: string | null;
      razorpay_order_id?: string | null;
      items?: unknown;
      shiprocket_order_id?: string | null;
      shiprocket_shipment_id?: string | null;
      awb_code?: string | null;
      courier_name?: string | null;
      created_at?: string | null;
    }

    const localOrders = getOrders();
    const existingLocalOrder = localOrders.find((o) => o.razorpayPaymentId === razorpay_payment_id);

    let existingOrder: ExistingOrderRow | null = null;
    try {
      const { data } = await supabaseAdmin
        .from('orders')
        .select(
          'id, order_number, razorpay_order_id, items, shiprocket_order_id, shiprocket_shipment_id, awb_code, courier_name, created_at'
        )
        .eq('razorpay_payment_id', razorpay_payment_id)
        .limit(1)
        .maybeSingle();
      existingOrder = (data as ExistingOrderRow | null) ?? null;
    } catch {
      // Continue; DB unique index will also guard on insert
    }

    if (existingOrder) {
      if (existingOrder.razorpay_order_id !== razorpay_order_id) {
        return NextResponse.json(
          { success: false, error: 'This payment has already been processed.' },
          { status: 409 }
        );
      }
      if (hasExistingItems(existingOrder.items)) {
        return NextResponse.json({
          success: true,
          alreadyVerified: true,
          order: {
            id: String(existingOrder.id),
            orderNumber: String(existingOrder.order_number || ''),
          },
        });
      }
    } else if (existingLocalOrder) {
      if (existingLocalOrder.razorpayOrderId !== razorpay_order_id) {
        return NextResponse.json(
          { success: false, error: 'This payment has already been processed.' },
          { status: 409 }
        );
      }
      if (hasExistingItems(existingLocalOrder.items)) {
        return NextResponse.json({
          success: true,
          alreadyVerified: true,
          order: existingLocalOrder,
        });
      }
    }

    // Server-side authoritative pricing calculation
    const priced = await calculateOrderPricing(orderPayload?.items, orderPayload?.couponCode);
    if (!priced.ok) {
      return NextResponse.json({ success: false, error: priced.error }, { status: 400 });
    }
    const expectedPaise = Math.round(priced.data.total * 100);

    // Verify order & payment status and paid amount directly with Razorpay API
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15_000);
    let rzpOrderRes: Response;
    let rzpPayRes: Response;
    try {
      [rzpOrderRes, rzpPayRes] = await Promise.all([
        fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpay_order_id)}`, {
          headers: { Authorization: `Basic ${authHeader}` },
          signal: controller.signal,
        }),
        fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`, {
          headers: { Authorization: `Basic ${authHeader}` },
          signal: controller.signal,
        }),
      ]);
    } finally {
      clearTimeout(timeoutId);
    }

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
      rzpPayment?.status === 'captured' &&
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

    const upsertLocalOrder = (orderToSave: CustomerOrder) => {
      const idx = localOrders.findIndex(
        (o) => o.id === orderToSave.id || o.razorpayPaymentId === razorpay_payment_id
      );
      if (idx !== -1) {
        localOrders[idx] = orderToSave;
      } else {
        localOrders.unshift(orderToSave);
      }
      saveOrders(localOrders);
    };

    const enrichWebhookOrder = async (row: ExistingOrderRow) => {
      const enrichedOrder: CustomerOrder = {
        id: String(row.id),
        orderNumber: String(row.order_number || receiptStr),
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
        shiprocketOrderId: row.shiprocket_order_id ? String(row.shiprocket_order_id) : undefined,
        shiprocketShipmentId: row.shiprocket_shipment_id
          ? String(row.shiprocket_shipment_id)
          : undefined,
        awbCode: row.awb_code ? String(row.awb_code) : undefined,
        courierName: row.courier_name ? String(row.courier_name) : undefined,
        createdAt: String(row.created_at || new Date().toISOString()),
      };

      const { data: updatedRow, error: updateErr } = await supabaseAdmin
        .from('orders')
        .update({
          customer_name: enrichedOrder.customerName,
          phone: enrichedOrder.phone,
          address: enrichedOrder.address,
          city: enrichedOrder.city,
          pincode: enrichedOrder.pincode,
          items: enrichedOrder.items,
          subtotal: enrichedOrder.subtotal,
          shipping: enrichedOrder.shipping,
          total: enrichedOrder.total,
          payment_method: enrichedOrder.paymentMethod,
        })
        .eq('id', enrichedOrder.id)
        .eq('razorpay_payment_id', razorpay_payment_id)
        .or('items.eq.[],items.is.null')
        .select('id')
        .maybeSingle();

      if (updateErr) {
        console.error('Supabase webhook order enrichment error:', updateErr);
        return NextResponse.json(
          { success: false, error: 'Failed to update verified order in database.' },
          { status: 500 }
        );
      }

      if (!updatedRow) {
        const { data: latestRow } = await supabaseAdmin
          .from('orders')
          .select('id, order_number, razorpay_order_id, items')
          .eq('razorpay_payment_id', razorpay_payment_id)
          .limit(1)
          .maybeSingle();

        const typedLatest = (latestRow as ExistingOrderRow | null) ?? null;
        if (
          typedLatest &&
          typedLatest.razorpay_order_id === razorpay_order_id &&
          hasExistingItems(typedLatest.items)
        ) {
          return NextResponse.json({
            success: true,
            alreadyVerified: true,
            order: {
              id: String(typedLatest.id),
              orderNumber: String(typedLatest.order_number || receiptStr),
            },
          });
        }

        return NextResponse.json(
          { success: false, error: 'This payment has already been processed.' },
          { status: 409 }
        );
      }

      upsertLocalOrder(enrichedOrder);

      const alreadyPushedToShiprocket = Boolean(
        enrichedOrder.shiprocketOrderId || enrichedOrder.shiprocketShipmentId
      );
      let shiprocketResult = null;
      if (!alreadyPushedToShiprocket && (secrets?.shiprocketAutoPush ?? cfg.shiprocketAutoPush)) {
        shiprocketResult = await pushOrderToShiprocket(enrichedOrder);
      }

      return NextResponse.json({
        success: true,
        order: enrichedOrder,
        shiprocket: shiprocketResult,
      });
    };

    if (existingOrder) {
      return await enrichWebhookOrder(existingOrder);
    }

    const newOrder: CustomerOrder = {
      id: existingLocalOrder?.id || `order-${crypto.randomUUID()}`,
      orderNumber: existingLocalOrder?.orderNumber || receiptStr,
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
      createdAt: existingLocalOrder?.createdAt || new Date().toISOString(),
    };

    const { error: dbErr } = await supabaseAdmin.from('orders').insert({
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

    if (dbErr) {
      if (dbErr.code === '23505') {
        const { data: raceOrder } = await supabaseAdmin
          .from('orders')
          .select(
            'id, order_number, razorpay_order_id, items, shiprocket_order_id, shiprocket_shipment_id, awb_code, courier_name, created_at'
          )
          .eq('razorpay_payment_id', razorpay_payment_id)
          .limit(1)
          .maybeSingle();

        const typedRaceOrder = (raceOrder as ExistingOrderRow | null) ?? null;
        if (typedRaceOrder && typedRaceOrder.razorpay_order_id === razorpay_order_id) {
          if (!hasExistingItems(typedRaceOrder.items)) {
            return await enrichWebhookOrder(typedRaceOrder);
          }
          return NextResponse.json({
            success: true,
            alreadyVerified: true,
            order: {
              id: String(typedRaceOrder.id),
              orderNumber: String(typedRaceOrder.order_number || ''),
            },
          });
        }

        return NextResponse.json(
          { success: false, error: 'This payment has already been processed.' },
          { status: 409 }
        );
      }
      console.error('Supabase paid order insert error:', dbErr);
      return NextResponse.json(
        { success: false, error: 'Failed to record verified order in database.' },
        { status: 500 }
      );
    }

    upsertLocalOrder(newOrder);

    // Optional auto-push to Shiprocket if enabled (only after DB insert succeeds)
    let shiprocketResult = null;
    if (secrets?.shiprocketAutoPush ?? cfg.shiprocketAutoPush) {
      shiprocketResult = await pushOrderToShiprocket(newOrder);
    }

    return NextResponse.json({
      success: true,
      order: newOrder,
      shiprocket: shiprocketResult,
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return NextResponse.json(
        { success: false, error: 'Verification timed out contacting Razorpay. Please retry.' },
        { status: 504 }
      );
    }
    const msg = err instanceof Error ? err.message : 'Razorpay verification failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
