import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getOrders, saveOrders, CustomerOrder } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { calculateOrderPricing } from '@/lib/orderPricing';
import { checkRateLimit, getClientIp, isSameOriginRequest } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      const mapped: CustomerOrder[] = data.map((o: Record<string, unknown>) => ({
        id: String(o.id),
        orderNumber: String(o.order_number),
        customerName: String(o.customer_name),
        phone: String(o.phone || ''),
        address: String(o.address || ''),
        city: o.city ? String(o.city) : '',
        pincode: o.pincode ? String(o.pincode) : '',
        items: Array.isArray(o.items) ? o.items : [],
        subtotal: Number(o.subtotal) || 0,
        shipping: Number(o.shipping) || 0,
        total: Number(o.total) || 0,
        status: (o.status as CustomerOrder['status']) || 'Pending',
        paymentMethod: String(o.payment_method || 'WhatsApp Concierge'),
        razorpayOrderId: o.razorpay_order_id ? String(o.razorpay_order_id) : undefined,
        razorpayPaymentId: o.razorpay_payment_id ? String(o.razorpay_payment_id) : undefined,
        paymentStatus: o.payment_status ? String(o.payment_status) : undefined,
        shiprocketOrderId: o.shiprocket_order_id ? String(o.shiprocket_order_id) : undefined,
        shiprocketShipmentId: o.shiprocket_shipment_id ? String(o.shiprocket_shipment_id) : undefined,
        awbCode: o.awb_code ? String(o.awb_code) : undefined,
        courierName: o.courier_name ? String(o.courier_name) : undefined,
        createdAt: String(o.created_at || new Date().toISOString()),
      }));
      return NextResponse.json(mapped);
    }
  } catch (dbErr) {
    console.warn('Supabase orders fetch error, falling back to local file:', dbErr);
  }

  try {
    const orders = getOrders();
    return NextResponse.json(orders);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const limit = checkRateLimit(`orders_post:${clientIp}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many order requests. Please wait a moment.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = await request.json();

    const customerName = String(body?.customerName || '').trim().slice(0, 120);
    const phone = String(body?.phone || '').trim().slice(0, 30);
    const address = String(body?.address || '').trim().slice(0, 400);
    const city = String(body?.city || 'Delhi').trim().slice(0, 80);
    const pincode = String(body?.pincode || '').trim().slice(0, 12);

    if (!customerName || !phone || !address) {
      return NextResponse.json(
        { success: false, error: 'Customer name, phone, and delivery address are required.' },
        { status: 400 }
      );
    }

    const priced = await calculateOrderPricing(body?.items, body?.couponCode);
    if (!priced.ok) {
      return NextResponse.json({ success: false, error: priced.error }, { status: 400 });
    }

    const orderNumber = `FL-${crypto.randomInt(100000, 999999)}`;
    const newOrder: CustomerOrder = {
      id: `order-${crypto.randomUUID()}`,
      orderNumber,
      customerName,
      phone,
      address,
      city,
      pincode,
      items: priced.data.items,
      subtotal: priced.data.subtotal,
      shipping: priced.data.shipping,
      total: priced.data.total,
      status: 'Pending',
      paymentMethod: 'WhatsApp Concierge',
      paymentStatus: 'Pending',
      createdAt: new Date().toISOString(),
    };

    const orders = getOrders();
    orders.unshift(newOrder);
    saveOrders(orders);

    // Sync to Supabase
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
        payment_status: 'Pending',
      });

      if (error) {
        await supabaseAdmin.from('orders').insert(baseRow);
      }
    } catch (dbErr) {
      console.error('Supabase order insert error:', dbErr);
    }

    return NextResponse.json({ success: true, order: newOrder });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }

  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = typeof body?.id === 'string' ? body.id : undefined;
    const orderNumber = typeof body?.orderNumber === 'string' ? body.orderNumber : undefined;
    if (!id && !orderNumber) {
      return NextResponse.json({ success: false, error: 'Order id or orderNumber required' }, { status: 400 });
    }

    const VALID_STATUSES: CustomerOrder['status'][] = [
      'Pending',
      'Confirmed',
      'Crafting',
      'In Transit',
      'Delivered',
      'Cancelled',
    ];
    const allowedPatch: Partial<CustomerOrder> = {};
    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json({ success: false, error: 'Invalid order status.' }, { status: 400 });
      }
      allowedPatch.status = body.status;
    }
    if (body.paymentStatus !== undefined) allowedPatch.paymentStatus = String(body.paymentStatus);
    if (body.shiprocketOrderId !== undefined) allowedPatch.shiprocketOrderId = String(body.shiprocketOrderId);
    if (body.shiprocketShipmentId !== undefined) allowedPatch.shiprocketShipmentId = String(body.shiprocketShipmentId);
    if (body.awbCode !== undefined) allowedPatch.awbCode = String(body.awbCode);
    if (body.courierName !== undefined) allowedPatch.courierName = String(body.courierName);

    const orders = getOrders();
    const idx = orders.findIndex(
      (o) => (id && o.id === id) || (orderNumber && o.orderNumber === orderNumber)
    );
    let updatedOrder: CustomerOrder | null = null;
    if (idx !== -1) {
      orders[idx] = { ...orders[idx], ...allowedPatch };
      updatedOrder = orders[idx];
      saveOrders(orders);
    }

    const updatePayload: Record<string, unknown> = {};
    if (allowedPatch.status !== undefined) updatePayload.status = allowedPatch.status;
    if (allowedPatch.paymentStatus !== undefined) updatePayload.payment_status = allowedPatch.paymentStatus;
    if (allowedPatch.shiprocketOrderId !== undefined) updatePayload.shiprocket_order_id = allowedPatch.shiprocketOrderId;
    if (allowedPatch.shiprocketShipmentId !== undefined) updatePayload.shiprocket_shipment_id = allowedPatch.shiprocketShipmentId;
    if (allowedPatch.awbCode !== undefined) updatePayload.awb_code = allowedPatch.awbCode;
    if (allowedPatch.courierName !== undefined) updatePayload.courier_name = allowedPatch.courierName;

    if (Object.keys(updatePayload).length > 0) {
      const query = supabaseAdmin.from('orders').update(updatePayload);
      const { error } = id ? await query.eq('id', id) : await query.eq('order_number', orderNumber!);
      if (error && allowedPatch.status !== undefined) {
        const fallbackQuery = supabaseAdmin.from('orders').update({ status: allowedPatch.status });
        if (id) await fallbackQuery.eq('id', id);
        else await fallbackQuery.eq('order_number', orderNumber!);
      }
    }

    return NextResponse.json({ success: true, order: updatedOrder || allowedPatch });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
