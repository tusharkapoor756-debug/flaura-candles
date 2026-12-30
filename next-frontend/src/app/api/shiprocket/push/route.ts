import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { CustomerOrder, getOrders } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';
import { pushOrderToShiprocket } from '@/lib/shiprocket';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const orderId = body?.orderId;
    let order: CustomerOrder | undefined = body?.order;

    if (!order && orderId) {
      try {
        const { data } = await supabaseAdmin
          .from('orders')
          .select('*')
          .or(`id.eq.${orderId},order_number.eq.${orderId}`)
          .limit(1)
          .single();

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
