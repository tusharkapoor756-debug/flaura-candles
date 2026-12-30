import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { CustomerOrder, getOrders } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';
import { pushOrderToShiprocket } from '@/lib/shiprocket';
import { isSameOriginRequest } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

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
    const orderId = typeof body?.orderId === 'string' ? body.orderId.trim() : '';

    if (!orderId) {
      return NextResponse.json({ success: false, error: 'Valid orderId is required.' }, { status: 400 });
    }

    let order: CustomerOrder | undefined;

    try {
      let { data } = await supabaseAdmin
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .limit(1)
        .maybeSingle();

      if (!data) {
        const byNumber = await supabaseAdmin
          .from('orders')
          .select('*')
          .eq('order_number', orderId)
          .limit(1)
          .maybeSingle();
        data = byNumber.data;
      }

      if (data) {
        order = {
          id: data.id,
          orderNumber: data.order_number,
          customerName: data.customer_name,
          phone: data.phone,
          address: data.address,
          city: data.city,
          pincode: data.pincode,
          items: data.items || [],
          subtotal: Number(data.subtotal) || 0,
          shipping: Number(data.shipping) || 0,
          total: Number(data.total) || 0,
          status: data.status || 'Pending',
          paymentMethod: data.payment_method || 'WhatsApp Concierge',
          paymentStatus: data.payment_status,
          createdAt: data.created_at,
        };
      }
    } catch {
      // Fallback to local
    }

    if (!order) {
      const localOrders = getOrders();
      order = localOrders.find((o) => o.id === orderId || o.orderNumber === orderId);
    }

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found.' }, { status: 404 });
    }

    const result = await pushOrderToShiprocket(order);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Shiprocket push failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
