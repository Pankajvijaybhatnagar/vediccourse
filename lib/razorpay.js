'use client';

import { loadScript } from '@/components/auth/loadScript';
import { createRazorpayOrderForBooking, createRazorpayOrderForOrder, verifyRazorpayPayment } from '@/lib/services/shop';

/**
 * Razorpay Checkout for a shop order or a consultation booking.
 *   POST /payments/razorpay-order  → { keyId, razorpayOrderId, amount (paise), currency, name, prefill }
 *   (Razorpay Checkout popup)
 *   POST /payments/razorpay-verify → server checks the HMAC signature and marks it paid
 *
 * Resolves to { status: 'paid', data } or { status: 'dismissed' }; throws on failure.
 * @param {{ orderNo?: string, bookingNo?: string, payment?: object, prefill?: object, description?: string }} opts
 *   payment: gateway data already returned by POST /orders (skips the razorpay-order call)
 */
export async function payWithRazorpay({ orderNo, bookingNo, payment, prefill, description }) {
  let gw = payment && (payment.razorpayOrderId || payment.orderId) ? payment : null;
  if (!gw) {
    const res = orderNo ? await createRazorpayOrderForOrder(orderNo) : await createRazorpayOrderForBooking(bookingNo);
    gw = res.data || {};
  }
  const key = gw.keyId || gw.key || gw.razorpayKeyId;
  const orderId = gw.razorpayOrderId || gw.orderId || gw.id;
  if (!key || !orderId) throw new Error('Payment could not be started. Please try again.');

  await loadScript('https://checkout.razorpay.com/v1/checkout.js', 'razorpay-checkout');
  if (!window.Razorpay) throw new Error('Payment window could not be loaded.');

  const response = await new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key,
      order_id: orderId,
      amount: gw.amount,
      currency: gw.currency || 'INR',
      name: gw.name || 'VedicDhaam',
      description: description || gw.description || '',
      prefill: { ...(gw.prefill || {}), ...(prefill || {}) },
      theme: { color: '#e8a400' },
      handler: (resp) => resolve(resp),
      modal: { ondismiss: () => resolve(null) },
    });
    rzp.on?.('payment.failed', (resp) => reject(new Error(resp?.error?.description || 'Payment failed.')));
    rzp.open();
  });
  if (!response) return { status: 'dismissed' };

  const verified = await verifyRazorpayPayment({
    razorpay_order_id: response.razorpay_order_id,
    razorpay_payment_id: response.razorpay_payment_id,
    razorpay_signature: response.razorpay_signature,
  });
  return { status: 'paid', data: verified.data };
}
