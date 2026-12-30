import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { CustomerOrder, getOrders, saveOrders } from '@/lib/data';
import { getServerSiteConfig } from '@/lib/configServer';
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

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, error: 'Missing Razorpay verification fields.' },
        { status: 400 }
      );
    }

    const secrets = (await getPrivateRecord<IntegrationSecrets>('integrations')) || {};
    const keySecret = (secrets.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '').trim();

    if (!keySecret) {
      return NextResponse.json(
        { success: false, error: 'Razorpay Key Secret is missing on server.' },
        { status: 500 }
      );
    }

    const expectedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(String(razorpay_signature));
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json(
        { success: false, error: 'Invalid Razorpay payment signature.' },
        { status: 400 }
      );
    }

    // Payment verified! Save order as Confirmed & Paid
    const timestamp = Date.now();
    const orderNumber = orderPayload?.orderNumber || `FL-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: CustomerOrder = {
      id: orderPayload?.id || `order-${timestamp}`,
      orderNumber,
      customerName: orderPayload?.customerName || 'Flaura Customer',
      phone: orderPayload?.phone || '',
      address: orderPayload?.address || '',
      city: orderPayload?.city || 'Delhi',
      pincode: orderPayload?.pincode || '',
      items: Array.isArray(orderPayload?.items) ? orderPayload.items : [],
      subtotal: Number(orderPayload?.subtotal) || 0,
      shipping: Number(orderPayload?.shipping) || 0,
      total: Number(orderPayload?.total) || 0,
      status: 'Confirmed',
      paymentMethod: 'Razorpay',
      razorpayOrderId: String(razorpay_order_id),
      razorpayPaymentId: String(razorpay_payment_id),
      paymentStatus: 'Paid',
      createdAt: new Date().toISOString(),
    };

    const orders = getOrders();
    orders.unshift(newOrder);
    saveOrders(orders);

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
        await supabaseAdmin.from('orders').insert(baseRow);
      }
    } catch (dbErr) {
      console.warn('Supabase paid order insert warning:', dbErr);
    }

    // Optional auto-push to Shiprocket if enabled
    let shiprocketResult = null;
    const cfg = await getServerSiteConfig();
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
