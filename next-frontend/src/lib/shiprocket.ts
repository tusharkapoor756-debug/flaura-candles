import { CustomerOrder, getOrders, saveOrders } from './data';
import { getServerSiteConfig } from './configServer';
import { getPrivateRecord, IntegrationSecrets } from './privateConfig';
import { supabaseAdmin } from './supabase';

export interface ShiprocketPushResult {
  success: boolean;
  shiprocketOrderId?: string;
  shiprocketShipmentId?: string;
  awbCode?: string;
  courierName?: string;
  error?: string;
}

export async function pushOrderToShiprocket(order: CustomerOrder): Promise<ShiprocketPushResult> {
  const cfg = await getServerSiteConfig();
  const secrets = (await getPrivateRecord<IntegrationSecrets>('integrations')) || {};

  const email = (
    secrets.shiprocketEmail ||
    cfg.shiprocketEmail ||
    process.env.SHIPROCKET_EMAIL ||
    ''
  ).trim();
  const password = (secrets.shiprocketPassword || process.env.SHIPROCKET_PASSWORD || '').trim();
  const pickupLocation = (
    secrets.shiprocketPickupLocation ||
    cfg.shiprocketPickupLocation ||
    'Primary'
  ).trim();

  if (!email || !password) {
    return {
      success: false,
      error: 'Shiprocket API email or password is not configured in Admin Settings.',
    };
  }

  try {
    // 1. Authenticate with Shiprocket
    const authRes = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const authData = await authRes.json();
    if (!authRes.ok || !authData?.token) {
      return {
        success: false,
        error: authData?.message || 'Shiprocket authentication failed. Check API credentials.',
      };
    }

    const token = authData.token as string;

    // 2. Prepare adhoc order payload
    const cleanPhone = String(order.phone || '').replace(/\D/g, '').slice(-10) || '9999217589';
    const cleanPincode = String(order.pincode || '').replace(/\D/g, '').slice(0, 6) || '110001';
    const nameParts = String(order.customerName || 'Flaura Customer').trim().split(/\s+/);
    const firstName = nameParts[0] || 'Customer';
    const lastName = nameParts.slice(1).join(' ') || '.';

    const orderDate = new Date(order.createdAt || Date.now());
    const formattedDate = `${orderDate.getFullYear()}-${String(orderDate.getMonth() + 1).padStart(2, '0')}-${String(
      orderDate.getDate()
    ).padStart(2, '0')} ${String(orderDate.getHours()).padStart(2, '0')}:${String(orderDate.getMinutes()).padStart(
      2,
      '0'
    )}`;

    const orderItems = (order.items && order.items.length > 0 ? order.items : [{ id: 'item-1', sku: 'FL-CAN-001', name: 'Handcrafted Candle', price: order.total || 499, quantity: 1 }]).map(
      (item, idx) => ({
        name: item.name || `Flaura Candle ${idx + 1}`,
        sku: item.sku || `FL-CAN-${idx + 1}`,
        units: Math.max(1, Number(item.quantity) || 1),
        selling_price: Math.max(1, Number(item.price) || 1),
        discount: '',
        tax: '',
        hsn: 3406,
      })
    );

    const isPrepaid =
      (order.paymentStatus || '').toLowerCase() === 'paid' ||
      (order.paymentMethod || '').toLowerCase().includes('razorpay');

    const payload = {
      order_id: order.orderNumber || order.id,
      order_date: formattedDate,
      pickup_location: pickupLocation,
      billing_customer_name: firstName,
      billing_last_name: lastName,
      billing_address: order.address || 'Delhi, India',
      billing_city: order.city || 'Delhi',
      billing_pincode: cleanPincode,
      billing_state: order.city || 'Delhi',
      billing_country: 'India',
      billing_email: 'flaurascentedcandles@gmail.com',
      billing_phone: cleanPhone,
      shipping_is_billing: true,
      order_items: orderItems,
      payment_method: isPrepaid ? 'Prepaid' : 'COD',
      shipping_charges: Number(order.shipping) || 0,
      sub_total: Math.max(1, Number(order.total) || Number(order.subtotal) || 499),
      length: 20,
      breadth: 20,
      height: 10,
      weight: 0.5,
    };

    const createRes = await fetch('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const createData = await createRes.json();
    if (!createRes.ok || (!createData?.order_id && !createData?.shipment_id)) {
      return {
        success: false,
        error: createData?.message || JSON.stringify(createData?.errors || createData) || 'Shiprocket order creation failed.',
      };
    }

    const shiprocketOrderId = createData.order_id ? String(createData.order_id) : undefined;
    const shiprocketShipmentId = createData.shipment_id ? String(createData.shipment_id) : undefined;
    const awbCode = createData.awb_code ? String(createData.awb_code) : undefined;
    const courierName = createData.courier_name ? String(createData.courier_name) : undefined;

    // 3. Persist back to local orders.json and Supabase
    const orders = getOrders();
    const idx = orders.findIndex((o) => o.id === order.id || o.orderNumber === order.orderNumber);
    if (idx !== -1) {
      orders[idx] = {
        ...orders[idx],
        shiprocketOrderId,
        shiprocketShipmentId,
        awbCode,
        courierName,
      };
      saveOrders(orders);
    }

    try {
      await supabaseAdmin
        .from('orders')
        .update({
          shiprocket_order_id: shiprocketOrderId || null,
          shiprocket_shipment_id: shiprocketShipmentId || null,
          awb_code: awbCode || null,
          courier_name: courierName || null,
        })
        .eq('id', order.id);
    } catch (dbErr) {
      console.warn('Could not persist Shiprocket IDs to Supabase:', dbErr);
    }

    return {
      success: true,
      shiprocketOrderId,
      shiprocketShipmentId,
      awbCode,
      courierName,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Shiprocket request failed',
    };
  }
}
