'use client';

import { api } from '../api';

/* D · Ratna Shop, cart, orders, payments (Razorpay) */

export const getShopConfig = () => api('/shop/config', { auth: false });
/** { type: ratna|upratna, graha, q, sort: featured|low|high, page, limit } */
export const listProducts = ({ type, graha, q, sort = 'featured', page = 1, limit = 20 } = {}) =>
  api('/shop/products', { auth: false, query: { type, graha, q, sort, page, limit } });
export const getProductBySlug = (slug) => api('/shop/products', { auth: false, query: { slug } });
/** items: [{ slug, grade, weight, form, addons, qty }] → server-confirmed prices */
export const quote = (items) => api('/shop/quote', { method: 'POST', body: { items: items.map(cartItemBody) }, auth: false });

const cartItemBody = ({ slug, grade, weight, form, addons = [], qty = 1 }) => ({ slug, grade, weight, form, addons, qty });

// Cart (guest carts are keyed by the X-Cart-Id header)
const CART_TOKEN_KEY = 'vedicdhaam-cart-token';
export function getCartToken() {
  try {
    return localStorage.getItem(CART_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}
export function setCartToken(token) {
  try {
    if (token) localStorage.setItem(CART_TOKEN_KEY, token);
    else localStorage.removeItem(CART_TOKEN_KEY);
  } catch {}
}
const cartHeaders = () => {
  const t = getCartToken();
  return t ? { 'X-Cart-Id': t } : {};
};
const rememberToken = (res) => {
  const t = res?.cartToken || res?.data?.cartToken;
  if (t) setCartToken(t);
  return res;
};

export const getCart = () => api('/cart', { headers: cartHeaders() }).then(rememberToken);
export const addCartItem = (item) => api('/cart', { method: 'POST', body: cartItemBody(item), headers: cartHeaders() }).then(rememberToken);
export const setCartQty = (id, qty) => api('/cart', { method: 'PATCH', body: { id, qty }, headers: cartHeaders() }).then(rememberToken);
export const removeCartLine = (id) => api('/cart', { method: 'DELETE', body: { id }, headers: cartHeaders() }).then(rememberToken);
export const clearCart = () => api('/cart', { method: 'DELETE', body: {}, headers: cartHeaders() }).then(rememberToken);

// Orders (optional auth: guest checkout). payment: cod | upi | online
export const placeOrder = ({ customer, payment, items }) =>
  api('/orders', { method: 'POST', body: { customer, payment, items: items.map(cartItemBody) }, headers: cartHeaders() });
export const listMyOrders = () => api('/orders');
export const getOrder = (orderNo) => api('/orders', { query: { order_no: orderNo } });
export const getGuestOrder = (orderNo, phone) => api('/orders', { auth: false, query: { order_no: orderNo, phone } });
export const lookupOrder = ({ phone, orderNo }) => api('/orders/lookup', { method: 'POST', body: { phone, order_no: orderNo }, auth: false });
export const cancelOrder = (orderNo) => api('/orders/cancel', { method: 'POST', body: { order_no: orderNo } });

// Payments (Razorpay)
export const createRazorpayOrderForOrder = (orderNo) => api('/payments/razorpay-order', { method: 'POST', body: { order_no: orderNo } });
export const createRazorpayOrderForBooking = (bookingNo) => api('/payments/razorpay-order', { method: 'POST', body: { booking_no: bookingNo } });
export const verifyRazorpayPayment = ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) =>
  api('/payments/razorpay-verify', { method: 'POST', body: { razorpay_order_id, razorpay_payment_id, razorpay_signature } });
/**
 * Server-to-server only: Razorpay calls this with X-Razorpay-Signature. Listed for completeness
 * (e.g. to replay a test event from an admin tool); the browser never needs it.
 */
export const razorpayWebhook = (event, { signature, eventId } = {}) =>
  api('/payments/razorpay-webhook', {
    method: 'POST',
    body: event,
    auth: false,
    snake: false,
    headers: { ...(signature && { 'X-Razorpay-Signature': signature }), ...(eventId && { 'X-Razorpay-Event-Id': eventId }) },
  });
