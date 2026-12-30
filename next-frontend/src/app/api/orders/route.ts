import { NextResponse } from 'next/server';
import { getOrders, saveOrders, CustomerOrder } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';
import { isAdminAuthenticated } from '@/lib/adminAuth';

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
  try {
    const body = await request.json();
    const orders = getOrders();

    const timestamp = Date.now();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = body.orderNumber || `FL-${randomSuffix}`;

    const newOrder: CustomerOrder = {
      id: body.id || `order-${timestamp}`,
      orderNumber,
      customerName: body.customerName || 'Anonymous Collector',
      phone: body.phone || '',
      address: body.address || '',
      city: body.city || '',
      pincode: body.pincode || '',
      items: Array.isArray(body.items) ? body.items : [],
      subtotal: Number(body.subtotal) || 0,
      shipping: Number(body.shipping) || 0,
      total: Number(body.total) || 0,
      status: body.status || 'Pending',
      paymentMethod: body.paymentMethod || 'WhatsApp Concierge',
      razorpayOrderId: body.razorpayOrderId,
      razorpayPaymentId: body.razorpayPaymentId,
      paymentStatus: body.paymentStatus || 'Pending',
      createdAt: new Date().toISOString(),
    };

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
        razorpay_order_id: newOrder.razorpayOrderId || null,
        razorpay_payment_id: newOrder.razorpayPaymentId || null,
        payment_status: newOrder.paymentStatus || 'Pending',
      });

      if (error) {
        // Fallback if new columns haven't been migrated yet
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
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = body?.id;
    const orderNumber = body?.orderNumber;
    if (!id && !orderNumber) {
      return NextResponse.json({ success: false, error: 'Order id or orderNumber required' }, { status: 400 });
    }

    const orders = getOrders();
    const idx = orders.findIndex(
      (o) => (id && o.id === id) || (orderNumber && o.orderNumber === orderNumber)
    );
    let updatedOrder: CustomerOrder | null = null;
    if (idx !== -1) {
      orders[idx] = { ...orders[idx], ...body };
      updatedOrder = orders[idx];
      saveOrders(orders);
    }

    const updatePayload: Record<string, unknown> = {};
    if (body.status !== undefined) updatePayload.status = body.status;
    if (body.paymentStatus !== undefined) updatePayload.payment_status = body.paymentStatus;
    if (body.razorpayOrderId !== undefined) updatePayload.razorpay_order_id = body.razorpayOrderId;
    if (body.razorpayPaymentId !== undefined) updatePayload.razorpay_payment_id = body.razorpayPaymentId;
    if (body.shiprocketOrderId !== undefined) updatePayload.shiprocket_order_id = body.shiprocketOrderId;
    if (body.shiprocketShipmentId !== undefined) updatePayload.shiprocket_shipment_id = body.shiprocketShipmentId;
    if (body.awbCode !== undefined) updatePayload.awb_code = body.awbCode;
    if (body.courierName !== undefined) updatePayload.courier_name = body.courierName;

    if (Object.keys(updatePayload).length > 0) {
      const query = supabaseAdmin.from('orders').update(updatePayload);
      const { error } = id ? await query.eq('id', id) : await query.eq('order_number', orderNumber);
      if (error && body.status !== undefined) {
        // Fallback if extra columns don't exist yet
        const fallbackQuery = supabaseAdmin.from('orders').update({ status: body.status });
        if (id) await fallbackQuery.eq('id', id);
        else await fallbackQuery.eq('order_number', orderNumber);
      }
    }

    return NextResponse.json({ success: true, order: updatedOrder || body });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
