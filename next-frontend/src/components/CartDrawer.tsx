'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

interface CouponItem {
  code: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  active: boolean;
}

interface PendingRazorpayVerification {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  orderNumber: string;
  orderPayload: Record<string, unknown>;
  savedAt: number;
}

interface PaymentBanner {
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
  canRetry?: boolean;
}

const PENDING_RZP_STORAGE_KEY = 'flaura_pending_razorpay_verification';

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number = 15000
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

const DEFAULT_COUPONS: CouponItem[] = [
  { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 499, active: true }
];

export default function CartDrawer() {
  const { cart, isOpen, openCart, closeCart, removeFromCart, updateQuantity, cartSubtotal, cartCount, clearCart } = useCart();

  // Step 1: Cart Items View, Step 2: Customer Checkout Details Form
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'details'>('cart');

  // Customer Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [customerPincode, setCustomerPincode] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Coupon State
  const [availableCoupons, setAvailableCoupons] = useState<CouponItem[]>([]);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponItem | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Razorpay & Policy Acknowledgment State
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [razorpayKeyId, setRazorpayKeyId] = useState('');
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [paymentSuccessOrder, setPaymentSuccessOrder] = useState<string | null>(null);
  const [paymentBanner, setPaymentBanner] = useState<PaymentBanner | null>(null);
  const [hasPendingVerification, setHasPendingVerification] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const checkoutLockRef = useRef(false);
  const recoveringRef = useRef(false);
  const activeAttemptRef = useRef<{
    fingerprint: string;
    idempotencyKey: string;
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    orderNumber: string;
  } | null>(null);

  const readPendingVerification = useCallback((): PendingRazorpayVerification | null => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(PENDING_RZP_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as PendingRazorpayVerification;
      if (!parsed?.razorpay_order_id || !parsed?.razorpay_payment_id || !parsed?.razorpay_signature) {
        localStorage.removeItem(PENDING_RZP_STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }, []);

  const verifyPendingPayload = useCallback(
    async (pending: PendingRazorpayVerification): Promise<boolean> => {
      if (recoveringRef.current) return false;
      recoveringRef.current = true;
      try {
        const verifyRes = await fetchWithTimeout(
          '/api/razorpay/verify',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: pending.razorpay_order_id,
              razorpay_payment_id: pending.razorpay_payment_id,
              razorpay_signature: pending.razorpay_signature,
              orderPayload: pending.orderPayload,
            }),
          },
          20000
        );
        const verifyData = await verifyRes.json().catch(() => ({}));

        if (verifyRes.ok && verifyData?.success) {
          try {
            localStorage.removeItem(PENDING_RZP_STORAGE_KEY);
          } catch {}
          setHasPendingVerification(false);
          activeAttemptRef.current = null;
          clearCart();
          setPaymentSuccessOrder(verifyData.order?.orderNumber || pending.orderNumber);
          setPaymentBanner(null);
          setCheckoutStep('cart');
          openCart();
          return true;
        }

        if (verifyRes.status === 400 || verifyRes.status === 409) {
          try {
            localStorage.removeItem(PENDING_RZP_STORAGE_KEY);
          } catch {}
          setHasPendingVerification(false);
          setPaymentBanner({
            type: 'error',
            message: `${verifyData?.error || 'Payment verification failed.'} (Payment ID: ${pending.razorpay_payment_id}). If money was deducted, please contact us on WhatsApp with this Payment ID.`,
          });
          return false;
        }

        // Transient error (429, 5xx, etc.) — keep pending payload for retry
        setPaymentBanner({
          type: 'warning',
          canRetry: true,
          message: `Payment received (ID: ${pending.razorpay_payment_id}), but confirmation is still pending due to a connection issue. Do NOT pay again — we will automatically confirm your order.`,
        });
        return false;
      } catch {
        // Offline or timeout — keep pending payload in localStorage
        setPaymentBanner({
          type: 'warning',
          canRetry: true,
          message: `Payment received (ID: ${pending.razorpay_payment_id}), but your internet dropped before confirmation finished. Do NOT pay again — your order will be confirmed automatically once you are back online.`,
        });
        return false;
      } finally {
        recoveringRef.current = false;
      }
    },
    [clearCart, openCart]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsOnline(navigator.onLine);
    const pending = readPendingVerification();
    if (pending) {
      setHasPendingVerification(true);
      openCart();
      if (navigator.onLine) {
        verifyPendingPayload(pending);
      } else {
        setPaymentBanner({
          type: 'warning',
          canRetry: true,
          message: `Pending payment confirmation (ID: ${pending.razorpay_payment_id}). Waiting for internet connection — do NOT pay again.`,
        });
      }
    }

    const handleOnline = () => {
      setIsOnline(true);
      const currentPending = readPendingVerification();
      if (currentPending) {
        verifyPendingPayload(currentPending);
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [openCart, readPendingVerification, verifyPendingPayload]);

  useEffect(() => {
    if (!hasPendingVerification) return;
    const timer = setInterval(() => {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        const currentPending = readPendingVerification();
        if (currentPending) {
          verifyPendingPayload(currentPending);
        }
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [hasPendingVerification, readPendingVerification, verifyPendingPayload]);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/config')
      .then(res => res.json())
      .then(cfg => {
        if (cfg && Array.isArray(cfg.coupons)) {
          setAvailableCoupons(cfg.coupons);
        }
        if (cfg) {
          setRazorpayEnabled(Boolean(cfg.razorpayEnabled));
          setRazorpayKeyId(String(cfg.razorpayKeyId || ''));
        }
      })
      .catch(() => {});
  }, [isOpen]);

  if (!isOpen) return null;

  const freeShippingThreshold = 999;
  const progressPercent = Math.min(100, Math.round((cartSubtotal / freeShippingThreshold) * 100));
  const diff = freeShippingThreshold - cartSubtotal;
  const shippingFee = cartSubtotal >= 999 ? 0 : 99;

  const couponDiscount =
    appliedCoupon && cartSubtotal >= (appliedCoupon.minOrder || 0)
      ? appliedCoupon.type === 'percent'
        ? Math.round((cartSubtotal * Math.min(100, Math.max(0, appliedCoupon.value))) / 100)
        : Math.min(cartSubtotal, Math.max(0, appliedCoupon.value))
      : 0;

  const grandTotal = Math.max(0, cartSubtotal - couponDiscount) + shippingFee;

  const handleApplyCoupon = () => {
    setCouponError(null);
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const found = availableCoupons.find(c => c.code.toUpperCase() === code && c.active);
    if (!found) {
      setCouponError('Invalid or expired coupon code.');
      return;
    }
    if (cartSubtotal < (found.minOrder || 0)) {
      setCouponError(`Minimum order ₹${found.minOrder} required for ${found.code}.`);
      return;
    }
    setAppliedCoupon(found);
    setCouponInput('');
  };

  const getProductImgSrc = (primary_rel?: string) => {
    if (!primary_rel) return '/assets/reference_crops/ref_col_floral_hd.webp';
    if (primary_rel.startsWith('/uploads') || primary_rel.startsWith('http')) return primary_rel;
    return `/products/${primary_rel}`;
  };

  const handleProceedToDetails = () => {
    if (cart.length === 0) return;
    setCheckoutStep('details');
  };

  const validateCheckoutForm = () => {
    if (!customerName.trim()) {
      alert('Please enter your full name.');
      return false;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      alert('Please enter a valid 10-digit WhatsApp phone number.');
      return false;
    }
    if (!customerAddress.trim()) {
      alert('Please enter your complete delivery address.');
      return false;
    }
    if (!policyAccepted) {
      alert('Please acknowledge the 100% Non-Refundable & Terms policy before placing your order.');
      return false;
    }
    return true;
  };

  const buildOrderPayload = (paymentMethod: string) => ({
    customerName: customerName.trim(),
    phone: customerPhone.trim(),
    address: customerAddress.trim(),
    city: customerCity.trim() || 'Delhi',
    pincode: customerPincode.trim(),
    couponCode: appliedCoupon?.code || undefined,
    items: cart.map(i => ({
      id: i.id,
      productId: i.productId,
      sku: i.sku || 'FL-CAN-001',
      name: i.name,
      slug: i.slug,
      price: i.price,
      quantity: i.quantity,
      packagingType: i.packagingType,
      packagingChoice: i.packagingChoice,
      packagingFee: i.packagingFee,
      hamperBoxId: i.hamperBoxId,
      hamperItemIds: i.hamperItemIds,
    })),
    paymentMethod,
  });

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise(resolve => {
      if (typeof window !== 'undefined' && (window as unknown as { Razorpay?: unknown }).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleRazorpayCheckout = async () => {
    if (checkoutLockRef.current || submitting) return;

    const existingPending = readPendingVerification();
    if (existingPending || hasPendingVerification) {
      setHasPendingVerification(true);
      setPaymentBanner({
        type: 'warning',
        canRetry: true,
        message: existingPending
          ? `A previous payment (ID: ${existingPending.razorpay_payment_id}) is waiting for confirmation. Please wait or click Retry Confirmation — do NOT pay again.`
          : 'A previous payment is waiting for confirmation. Do NOT pay again.',
      });
      if (existingPending && typeof navigator !== 'undefined' && navigator.onLine) {
        verifyPendingPayload(existingPending);
      }
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setPaymentBanner({
        type: 'error',
        message: 'You appear to be offline. Please check your internet connection and try again. No payment was deducted.',
      });
      return;
    }

    if (!validateCheckoutForm()) return;

    checkoutLockRef.current = true;
    setSubmitting(true);
    setPaymentBanner(null);

    try {
      const orderPayload = buildOrderPayload('Razorpay');
      const fingerprint = JSON.stringify({
        items: orderPayload.items,
        couponCode: orderPayload.couponCode,
        customerName: orderPayload.customerName,
        phone: orderPayload.phone,
        address: orderPayload.address,
        city: orderPayload.city,
        pincode: orderPayload.pincode,
      });

      let orderDetails =
        activeAttemptRef.current && activeAttemptRef.current.fingerprint === fingerprint
          ? activeAttemptRef.current
          : null;

      if (!orderDetails) {
        const idempotencyKey = `rzp_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        const createRes = await fetchWithTimeout(
          '/api/razorpay/create-order',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idempotencyKey,
              items: orderPayload.items,
              couponCode: orderPayload.couponCode,
              customerName: orderPayload.customerName,
              phone: orderPayload.phone,
              address: orderPayload.address,
              city: orderPayload.city,
              pincode: orderPayload.pincode,
            }),
          },
          15000
        );
        const createData = await createRes.json().catch(() => ({}));
        if (!createRes.ok || !createData.success) {
          setPaymentBanner({
            type: 'error',
            message: createData.error || 'Could not initiate Razorpay checkout. No payment was deducted.',
          });
          checkoutLockRef.current = false;
          setSubmitting(false);
          return;
        }
        orderDetails = {
          fingerprint,
          idempotencyKey,
          orderId: String(createData.orderId),
          amount: Number(createData.amount),
          currency: String(createData.currency || 'INR'),
          keyId: String(createData.keyId || razorpayKeyId),
          orderNumber: String(createData.orderNumber || 'FL-RZP'),
        };
        activeAttemptRef.current = orderDetails;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setPaymentBanner({
          type: 'error',
          message: 'Failed to load Razorpay payment gateway. Check your connection or try WhatsApp Checkout.',
        });
        checkoutLockRef.current = false;
        setSubmitting(false);
        return;
      }

      const serverOrderNumber = orderDetails.orderNumber;
      const RazorpayCtor = (
        window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => {
            open: () => void;
            on?: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
          };
        }
      ).Razorpay;

      const rzp = new RazorpayCtor({
        key: orderDetails.keyId || razorpayKeyId,
        amount: orderDetails.amount,
        currency: orderDetails.currency || 'INR',
        name: 'FLAURA Scented Candles',
        description: `Order #${serverOrderNumber}`,
        order_id: orderDetails.orderId,
        prefill: {
          name: customerName.trim(),
          contact: customerPhone.trim(),
        },
        theme: { color: '#C9A46A' },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const pending: PendingRazorpayVerification = {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            orderNumber: serverOrderNumber,
            orderPayload,
            savedAt: Date.now(),
          };
          try {
            localStorage.setItem(PENDING_RZP_STORAGE_KEY, JSON.stringify(pending));
            setHasPendingVerification(true);
          } catch {}

          try {
            await verifyPendingPayload(pending);
          } finally {
            checkoutLockRef.current = false;
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            checkoutLockRef.current = false;
            setSubmitting(false);
          },
        },
      });

      if (typeof rzp.on === 'function') {
        rzp.on('payment.failed', (resp: { error?: { description?: string } }) => {
          setPaymentBanner({
            type: 'error',
            message: resp?.error?.description || 'Payment failed or was cancelled. You can retry safely.',
          });
          checkoutLockRef.current = false;
          setSubmitting(false);
        });
      }

      rzp.open();
    } catch (err) {
      console.error('Razorpay checkout error:', err);
      const isTimeoutOrOffline =
        (err instanceof Error && err.name === 'AbortError') ||
        (typeof navigator !== 'undefined' && !navigator.onLine);
      setPaymentBanner({
        type: 'error',
        message: isTimeoutOrOffline
          ? 'Connection timed out or went offline before payment started. No money was deducted — please try again.'
          : 'Payment initialization failed. Please try again.',
      });
      checkoutLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handleFinalOrderSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (checkoutLockRef.current || submitting) return;
    if (!validateCheckoutForm()) return;

    checkoutLockRef.current = true;
    setSubmitting(true);

    const orderPayload = buildOrderPayload('WhatsApp Concierge');
    let orderId = '';

    // Save order to backend (server computes authoritative totals & orderNumber)
    try {
      const res = await fetchWithTimeout(
        '/api/orders',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderPayload),
        },
        15000
      );
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.order?.orderNumber) {
        alert(data?.error || 'Could not record your order. Please try again.');
        checkoutLockRef.current = false;
        setSubmitting(false);
        return;
      }
      orderId = data.order.orderNumber;
    } catch (err) {
      console.error('Order save failed:', err);
      alert('Network error while placing your order. Please try again.');
      checkoutLockRef.current = false;
      setSubmitting(false);
      return;
    }

    // Build Formatted WhatsApp Message with SKU and Customer details
    const itemsLines = cart
      .map(
        (i, idx) =>
          `  ${idx + 1}. [${i.sku || 'FL-CAN'}] ${i.name}${i.packagingType ? ` (${i.packagingType})` : ''}%0A     Qty: ${i.quantity} × ₹${i.price} = ₹${i.quantity * i.price}`
      )
      .join('%0A');

    const addressFull = `${customerAddress.trim()}${customerCity ? `, ${customerCity.trim()}` : ''}${customerPincode ? ` - ${customerPincode.trim()}` : ''}`;

    const couponLine =
      appliedCoupon && couponDiscount > 0
        ? `🎟️ *Coupon (${appliedCoupon.code}):* -₹${couponDiscount}%0A`
        : '';

    const msg = `✨ *NEW FLAURA SANCTUARY ORDER #${orderId}* ✨%0A----------------------------------------%0A👤 *Customer:* ${encodeURIComponent(customerName.trim())}%0A📞 *WhatsApp:* ${encodeURIComponent(customerPhone.trim())}%0A📍 *Delivery Address:*%0A${encodeURIComponent(addressFull)}%0A${customerNote ? `💌 *Gift / Delivery Note:* ${encodeURIComponent(customerNote.trim())}%0A` : ''}----------------------------------------%0A📦 *Ordered Creations:*%0A${itemsLines}%0A----------------------------------------%0A💰 *Subtotal:* ₹${cartSubtotal}%0A${couponLine}🚚 *Shipping:* ${shippingFee === 0 ? 'FREE (Complimentary above ₹999)' : `₹${shippingFee}`}%0A⭐️ *Grand Total Amount: ₹${grandTotal}*%0A%0A(Acknowledged: 100%25 Non-Refundable / All Sales Final)%0APlease confirm my order & share UPI/Bank payment details. Thank you!`;

    checkoutLockRef.current = false;
    setSubmitting(false);
    window.open(`https://wa.me/919999217589?text=${msg}`, '_blank');
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', justifyContent: 'flex-end' }}>
      {/* Dark Backdrop */}
      <div
        onClick={() => {
          setCheckoutStep('cart');
          closeCart();
        }}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(8, 7, 5, 0.85)',
          backdropFilter: 'blur(6px)',
          transition: 'opacity 0.3s ease'
        }}
      />

      {/* Slide-over Drawer */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '460px',
          height: '100vh',
          background: '#120F0C',
          borderLeft: '1px solid rgba(201, 164, 106, 0.25)',
          boxShadow: '-10px 0 40px rgba(0,0,0,0.8)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 10000,
          color: '#F5EBDD',
          fontFamily: 'var(--font-sans, sans-serif)'
        }}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid rgba(201, 164, 106, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#0B0907'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {checkoutStep === 'details' && (
                <button
                  type="button"
                  onClick={() => setCheckoutStep('cart')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#C9A46A',
                    fontSize: '16px',
                    cursor: 'pointer',
                    padding: '0 6px 0 0'
                  }}
                  title="Back to Bag"
                >
                  ←
                </button>
              )}
              <span style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '18px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                {checkoutStep === 'cart' ? 'Your Sanctuary Bag' : 'Delivery & Recipient Info'}
              </span>
              <span
                style={{
                  background: 'rgba(201, 164, 106, 0.15)',
                  color: '#C9A46A',
                  fontSize: '11px',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontWeight: 600
                }}
              >
                {cartCount} {cartCount === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div style={{ fontSize: '11px', color: '#B8A896', marginTop: '2px' }}>
              {checkoutStep === 'cart' ? 'Pure Botanical Soy Wax Atelier' : 'Step 2: Enter shipping details for WhatsApp invoice'}
            </div>
          </div>

          <button
            onClick={() => {
              setCheckoutStep('cart');
              closeCart();
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#B8A896',
              fontSize: '20px',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              lineHeight: 1
            }}
            aria-label="Close bag"
          >
            ✕
          </button>
        </div>

        {/* Free Shipping Progress Indicator (in Cart step) */}
        {checkoutStep === 'cart' && cart.length > 0 && (
          <div style={{ background: '#181410', padding: '12px 24px', borderBottom: '1px solid rgba(201, 164, 106, 0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '6px' }}>
              <span>
                {diff > 0 ? (
                  <>
                    Add <strong style={{ color: '#C9A46A' }}>₹{diff}</strong> more for <strong>FREE Pan-India Courier</strong>
                  </>
                ) : (
                  <span style={{ color: '#34D399', fontWeight: 600 }}>✦ You have unlocked Complimentary Free Shipping!</span>
                )}
              </span>
              <span style={{ color: '#C9A46A', fontWeight: 600 }}>{progressPercent}%</span>
            </div>
            <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${progressPercent}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #A8843C, #C9A46A)',
                  transition: 'width 0.3s ease'
                }}
              />
            </div>
          </div>
        )}

        {/* Scrollable Center Content Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
          {paymentBanner && (
            <div
              style={{
                background:
                  paymentBanner.type === 'error'
                    ? 'rgba(239, 68, 68, 0.12)'
                    : paymentBanner.type === 'warning'
                    ? 'rgba(245, 158, 11, 0.12)'
                    : 'rgba(201, 164, 106, 0.12)',
                border: `1px solid ${
                  paymentBanner.type === 'error'
                    ? 'rgba(239, 68, 68, 0.45)'
                    : paymentBanner.type === 'warning'
                    ? 'rgba(245, 158, 11, 0.45)'
                    : 'rgba(201, 164, 106, 0.45)'
                }`,
                borderRadius: '8px',
                padding: '12px 14px',
                marginBottom: '14px',
                fontSize: '12px',
                lineHeight: 1.5,
                color: '#F5EBDD',
              }}
            >
              <div>{paymentBanner.message}</div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '8px', alignItems: 'center' }}>
                {paymentBanner.canRetry && (
                  <button
                    type="button"
                    onClick={() => {
                      const pending = readPendingVerification();
                      if (pending) verifyPendingPayload(pending);
                    }}
                    style={{
                      background: '#C9A46A',
                      color: '#080705',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '5px 10px',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Retry Confirmation
                  </button>
                )}
                {!paymentBanner.canRetry && (
                  <button
                    type="button"
                    onClick={() => setPaymentBanner(null)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#C9A46A',
                      fontSize: '11px',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      padding: 0,
                    }}
                  >
                    Dismiss
                  </button>
                )}
              </div>
            </div>
          )}
          
          {/* ================= STEP 1: CART ITEMS ================= */}
          {checkoutStep === 'cart' && (
            <>
              {paymentSuccessOrder && (
                <div style={{ background: 'rgba(52, 211, 153, 0.12)', border: '1px solid rgba(52, 211, 153, 0.4)', borderRadius: '10px', padding: '18px', marginBottom: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', marginBottom: '6px' }}>✨</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#34D399' }}>
                    Payment Confirmed! Order #{paymentSuccessOrder}
                  </div>
                  <p style={{ fontSize: '12px', color: '#F5EBDD', marginTop: '6px', lineHeight: 1.5 }}>
                    Thank you for ordering from FLAURA Delhi. Your handcrafted soy wax order is now in our pouring queue.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPaymentSuccessOrder(null)}
                    style={{ marginTop: '8px', background: 'transparent', border: 'none', color: '#C9A46A', fontSize: '11px', cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    Dismiss
                  </button>
                </div>
              )}
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#B8A896' }}>
                  <div style={{ fontSize: '38px', marginBottom: '12px' }}>🕯️</div>
                  <h3 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '18px', color: '#F5EBDD', marginBottom: '8px' }}>
                    Your sanctuary bag is empty
                  </h3>
                  <p style={{ fontSize: '12px', maxWidth: '260px', margin: '0 auto 20px', lineHeight: 1.5 }}>
                    Discover our pure soy wax candles, artisanal sculptures or design a custom gift hamper.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '220px', margin: '0 auto' }}>
                    <Link
                      href="/shop"
                      onClick={closeCart}
                      style={{
                        background: '#C9A46A',
                        color: '#080705',
                        padding: '10px 18px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        textDecoration: 'none'
                      }}
                    >
                      Browse 70 Candles
                    </Link>
                    <Link
                      href="/custom-hamper"
                      onClick={closeCart}
                      style={{
                        background: 'transparent',
                        color: '#C9A46A',
                        border: '1px solid rgba(201, 164, 106, 0.3)',
                        padding: '10px 18px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        textDecoration: 'none'
                      }}
                    >
                      🎁 Gift Hampers
                    </Link>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {cart.map(item => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        gap: '14px',
                        padding: '14px',
                        background: '#181410',
                        borderRadius: '10px',
                        border: '1px solid rgba(201, 164, 106, 0.15)'
                      }}
                    >
                      <div
                        style={{
                          width: '74px',
                          height: '74px',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          background: '#080705',
                          flexShrink: 0
                        }}
                      >
                        <img
                          src={getProductImgSrc(item.primary_rel)}
                          alt={item.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>

                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                            <div>
                              <div style={{ fontSize: '13px', fontWeight: 600, color: '#F5EBDD', lineHeight: 1.25 }}>
                                {item.name}
                              </div>
                              {/* SKU BADGE */}
                              {item.sku && (
                                <div style={{ fontSize: '9px', color: '#C9A46A', letterSpacing: '0.08em', marginTop: '2px', fontFamily: 'monospace' }}>
                                  SKU: {item.sku}
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                color: '#EF4444',
                                fontSize: '14px',
                                cursor: 'pointer',
                                padding: '2px'
                              }}
                              title="Remove item"
                            >
                              ✕
                            </button>
                          </div>
                          <div style={{ fontSize: '10px', color: '#888', marginTop: '2px' }}>
                            {item.category}
                            {item.packagingType ? ` • ${item.packagingType}` : ''}
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              background: '#0B0907',
                              borderRadius: '4px',
                              border: '1px solid rgba(201, 164, 106, 0.2)'
                            }}
                          >
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              style={{
                                width: '26px',
                                height: '26px',
                                background: 'transparent',
                                border: 'none',
                                color: '#F5EBDD',
                                fontSize: '14px',
                                cursor: 'pointer'
                              }}
                            >
                              -
                            </button>
                            <span style={{ padding: '0 8px', fontSize: '12px', fontWeight: 600 }}>
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              style={{
                                width: '26px',
                                height: '26px',
                                background: 'transparent',
                                border: 'none',
                                color: '#F5EBDD',
                                fontSize: '14px',
                                cursor: 'pointer'
                              }}
                            >
                              +
                            </button>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <span style={{ color: '#C9A46A', fontWeight: 700, fontSize: '14px' }}>
                              ₹{item.price * item.quantity}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ================= STEP 2: CUSTOMER DETAILS FORM ================= */}
          {checkoutStep === 'details' && (
            <div style={{ animation: 'fadeIn 0.25s ease' }}>
              <div style={{ background: '#181410', borderRadius: '10px', padding: '16px', border: '1px solid rgba(201, 164, 106, 0.2)', marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#C9A46A', fontWeight: 700, marginBottom: '12px' }}>
                  Shipping & WhatsApp Slip Info
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {/* Name */}
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#B8A896', marginBottom: '4px' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Rahul Sharma"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      style={{
                        width: '100%',
                        background: '#0B0907',
                        border: '1px solid rgba(201, 164, 106, 0.3)',
                        borderRadius: '6px',
                        padding: '10px 12px',
                        color: '#F5EBDD',
                        fontSize: '13px',
                        outline: 'none'
                      }}
                      required
                    />
                  </div>

                  {/* WhatsApp Phone */}
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#B8A896', marginBottom: '4px' }}>
                      WhatsApp Phone Number *
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={customerPhone}
                      onChange={e => setCustomerPhone(e.target.value)}
                      style={{
                        width: '100%',
                        background: '#0B0907',
                        border: '1px solid rgba(201, 164, 106, 0.3)',
                        borderRadius: '6px',
                        padding: '10px 12px',
                        color: '#F5EBDD',
                        fontSize: '13px',
                        outline: 'none'
                      }}
                      required
                    />
                    <span style={{ fontSize: '10px', color: '#666', marginTop: '2px', display: 'block' }}>
                      Order updates & tracking link will be delivered on this WhatsApp.
                    </span>
                  </div>

                  {/* Delivery Address */}
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#B8A896', marginBottom: '4px' }}>
                      Delivery Address (House/Flat, Building, Street) *
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Flat 402, Sunshine Residency, Worli"
                      value={customerAddress}
                      onChange={e => setCustomerAddress(e.target.value)}
                      style={{
                        width: '100%',
                        background: '#0B0907',
                        border: '1px solid rgba(201, 164, 106, 0.3)',
                        borderRadius: '6px',
                        padding: '10px 12px',
                        color: '#F5EBDD',
                        fontSize: '13px',
                        outline: 'none',
                        resize: 'none'
                      }}
                      required
                    />
                  </div>

                  {/* City & Pincode Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', color: '#B8A896', marginBottom: '4px' }}>
                        City / State
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Mumbai"
                        value={customerCity}
                        onChange={e => setCustomerCity(e.target.value)}
                        style={{
                          width: '100%',
                          background: '#0B0907',
                          border: '1px solid rgba(201, 164, 106, 0.3)',
                          borderRadius: '6px',
                          padding: '10px 12px',
                          color: '#F5EBDD',
                          fontSize: '13px',
                          outline: 'none'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', color: '#B8A896', marginBottom: '4px' }}>
                        Pincode
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 400018"
                        maxLength={6}
                        value={customerPincode}
                        onChange={e => setCustomerPincode(e.target.value)}
                        style={{
                          width: '100%',
                          background: '#0B0907',
                          border: '1px solid rgba(201, 164, 106, 0.3)',
                          borderRadius: '6px',
                          padding: '10px 12px',
                          color: '#F5EBDD',
                          fontSize: '13px',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>

                  {/* Special Note */}
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#B8A896', marginBottom: '4px' }}>
                      Gift Message / Special Instructions (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Please do not include price tags, it is an anniversary gift"
                      value={customerNote}
                      onChange={e => setCustomerNote(e.target.value)}
                      style={{
                        width: '100%',
                        background: '#0B0907',
                        border: '1px solid rgba(201, 164, 106, 0.3)',
                        borderRadius: '6px',
                        padding: '10px 12px',
                        color: '#F5EBDD',
                        fontSize: '12px',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Order Items Preview */}
              <div style={{ background: '#0B0907', padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(201,164,106,0.15)' }}>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#C9A46A', letterSpacing: '0.08em', marginBottom: '6px', fontWeight: 600 }}>
                  Items To Be Dispatched ({cart.length})
                </div>
                {cart.map((item, idx) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#B8A896', padding: '3px 0' }}>
                    <span>
                      {idx + 1}. <strong style={{ color: '#F5EBDD' }}>{item.name}</strong> × {item.quantity}
                    </span>
                    <span style={{ color: '#C9A46A' }}>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Drawer Footer / Checkout Actions */}
        {cart.length > 0 && (
          <div
            style={{
              padding: '16px 24px calc(16px + env(safe-area-inset-bottom, 0px))',
              borderTop: '1px solid rgba(201, 164, 106, 0.15)',
              background: '#0B0907'
            }}
          >
            {/* Coupon Code Input */}
            <div style={{ marginBottom: '12px' }}>
              {appliedCoupon && couponDiscount > 0 ? (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'rgba(52, 211, 153, 0.1)',
                    border: '1px solid rgba(52, 211, 153, 0.3)',
                    borderRadius: '6px',
                    padding: '6px 10px',
                    fontSize: '11px'
                  }}
                >
                  <span style={{ color: '#34D399', fontWeight: 600 }}>
                    🎟️ {appliedCoupon.code} applied (-₹{couponDiscount})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponError(null);
                    }}
                    style={{ background: 'transparent', border: 'none', color: '#F87171', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Coupon code (e.g. WELCOME10)"
                      value={couponInput}
                      onChange={e => setCouponInput(e.target.value.toUpperCase())}
                      style={{
                        flex: 1,
                        background: '#14110E',
                        border: '1px solid rgba(201, 164, 106, 0.25)',
                        borderRadius: '6px',
                        padding: '8px 10px',
                        color: '#F5EBDD',
                        fontSize: '12px',
                        outline: 'none'
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      style={{
                        background: 'rgba(201, 164, 106, 0.15)',
                        border: '1px solid rgba(201, 164, 106, 0.4)',
                        color: '#C9A46A',
                        borderRadius: '6px',
                        padding: '0 14px',
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        cursor: 'pointer'
                      }}
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <div style={{ fontSize: '11px', color: '#F87171', marginTop: '4px' }}>
                      {couponError}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}>
              <span style={{ color: '#B8A896' }}>Subtotal:</span>
              <span style={{ fontWeight: 600 }}>₹{cartSubtotal}</span>
            </div>
            {couponDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px', color: '#34D399' }}>
                <span>Coupon Discount ({appliedCoupon?.code}):</span>
                <span style={{ fontWeight: 600 }}>-₹{couponDiscount}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '12px' }}>
              <span style={{ color: '#B8A896' }}>Shipping:</span>
              <span style={{ color: shippingFee === 0 ? '#34D399' : '#C9A46A', fontWeight: 600 }}>
                {shippingFee === 0 ? 'FREE (Pan-India)' : '₹99 (Free above ₹999)'}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: '10px',
                borderTop: '1px solid rgba(201, 164, 106, 0.15)',
                marginBottom: '16px',
                fontSize: '15px',
                fontWeight: 700
              }}
            >
              <span>Grand Total:</span>
              <span style={{ color: '#C9A46A' }}>₹{grandTotal}</span>
            </div>

            {checkoutStep === 'cart' ? (
              <button
                type="button"
                onClick={handleProceedToDetails}
                style={{
                  width: '100%',
                  background: '#C9A46A',
                  color: '#080705',
                  border: 'none',
                  padding: '14px 20px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(201, 164, 106, 0.25)',
                  transition: 'transform 0.2s ease'
                }}
              >
                <span>Proceed To Delivery Info &rarr;</span>
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                    fontSize: '11px',
                    color: '#E5D5BE',
                    background: 'rgba(201, 164, 106, 0.08)',
                    border: '1px solid rgba(201, 164, 106, 0.25)',
                    borderRadius: '6px',
                    padding: '10px',
                    cursor: 'pointer',
                    lineHeight: 1.45,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={policyAccepted}
                    onChange={e => setPolicyAccepted(e.target.checked)}
                    style={{ marginTop: '2px', accentColor: '#C9A46A', cursor: 'pointer' }}
                  />
                  <span>
                    I understand all handcrafted orders are{' '}
                    <Link href="/refund-policy" onClick={closeCart} style={{ color: '#C9A46A', textDecoration: 'underline', fontWeight: 600 }}>
                      100% Non-Refundable &amp; No Replacement
                    </Link>
                    , and I agree to the{' '}
                    <Link href="/shipping-policy" onClick={closeCart} style={{ color: '#C9A46A', textDecoration: 'underline' }}>
                      Shipping Policy
                    </Link>
                    ,{' '}
                    <Link href="/terms" onClick={closeCart} style={{ color: '#C9A46A', textDecoration: 'underline' }}>
                      Terms
                    </Link>
                    ,{' '}
                    <Link href="/privacy-policy" onClick={closeCart} style={{ color: '#C9A46A', textDecoration: 'underline' }}>
                      Privacy
                    </Link>{' '}
                    &amp;{' '}
                    <Link href="/cookie-policy" onClick={closeCart} style={{ color: '#C9A46A', textDecoration: 'underline' }}>
                      Cookie Policy
                    </Link>.
                  </span>
                </label>

                {razorpayEnabled && razorpayKeyId && (
                  <button
                    type="button"
                    disabled={submitting || hasPendingVerification || !isOnline}
                    onClick={handleRazorpayCheckout}
                    style={{
                      width: '100%',
                      background: submitting || hasPendingVerification || !isOnline ? '#7A6544' : '#C9A46A',
                      color: '#080705',
                      border: 'none',
                      padding: '14px 20px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      cursor: submitting ? 'wait' : hasPendingVerification || !isOnline ? 'not-allowed' : 'pointer',
                      opacity: submitting || hasPendingVerification || !isOnline ? 0.8 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 16px rgba(201, 164, 106, 0.25)',
                    }}
                  >
                    <span>
                      {hasPendingVerification
                        ? '⏳ Confirming Previous Payment...'
                        : !isOnline
                        ? '📡 Offline — Reconnect to Pay'
                        : submitting
                        ? '⏳ Opening Secure Payment...'
                        : `💳 Pay Online Now (₹${grandTotal}) →`}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleFinalOrderSubmit}
                  style={{
                    width: '100%',
                    background: '#25D366',
                    color: '#080705',
                    border: 'none',
                    padding: '14px 20px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    cursor: submitting ? 'wait' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 16px rgba(37, 211, 102, 0.25)',
                    transition: 'transform 0.2s ease'
                  }}
                >
                  <span>💬 Place Order on WhatsApp (₹{grandTotal}) &rarr;</span>
                </button>
              </div>
            )}

            <div style={{ textAlign: 'center', fontSize: '10px', color: '#888', marginTop: '10px' }}>
              🔒 Handcrafted with Pure Soy Wax &bull; 100% Damage-Proof Packaging
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
