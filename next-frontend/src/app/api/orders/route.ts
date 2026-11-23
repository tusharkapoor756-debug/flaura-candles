import { NextResponse } from 'next/server';
import { getOrders, saveOrders, CustomerOrder } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      const mapped: CustomerOrder[] = data.map((o: any) => ({
        id: o.id,
        orderNumber: o.order_number,
        customerName: o.customer_name,
        phone: o.phone,
        address: o.address,
        city: o.city,
        pincode: o.pincode,
        items: o.items || [],
        subtotal: Number(o.subtotal),
        shipping: Number(o.shipping),
        total: Number(o.total),
        status: o.status,
        paymentMethod: o.payment_method,
        createdAt: o.created_at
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
      createdAt: new Date().toISOString()
    };

    orders.unshift(newOrder);
    saveOrders(orders);

    // Sync to Supabase
    try {
      await supabaseAdmin.from('orders').insert({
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
        created_at: newOrder.createdAt
      });
    } catch (dbErr) {
      console.error('Supabase order insert error:', dbErr);
    }

    return NextResponse.json({ success: true, order: newOrder });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
