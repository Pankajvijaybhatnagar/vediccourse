'use client';

import { api } from '../api';

/*
 * Admin — every request of the "Admin" folder. Needs a user with role admin.
 * Responses are kept in the server's own key casing (camel: false) and bodies are sent as given
 * (snake: false), because the admin panel edits records generically.
 */
const A = (path, opts = {}) => api(`/admin${path}`, { camel: false, snake: false, ...opts });
const get = (path, query) => A(path, { query });
const post = (path, body) => A(path, { method: 'POST', body });
const put = (path, body) => A(path, { method: 'PUT', body });
const del = (path, body) => A(path, { method: 'DELETE', body });

export const dashboard = ({ from, to } = {}) => get('/dashboard', { from, to });

// Users
export const listUsers = ({ page = 1, limit = 20, search } = {}) => get('/users', { page, limit, search });
export const createUser = (u) => post('/users', u); // { name, email, password, phone_number }
export const updateUser = (u) => put('/users', u); // { id, role, access: { orders: true, … } }
export const deleteUser = (id) => del('/users', { id });
export const setUserStatus = (id, status) => put('/user-status', { id, status }); // active | disabled

// Orders & payments
export const listOrders = ({ status, paymentStatus, q, from, to } = {}) => get('/orders', { status, payment_status: paymentStatus, q, from, to });
export const getOrder = (orderNo) => get('/orders', { order_no: orderNo });
export const updateOrder = (o) => put('/orders', o); // { order_no, status, admin_note, tracking_no, courier }
export const orderPaymentLink = (orderNo) => post('/order-payment-link', { order_no: orderNo });
export const listPayments = ({ payableType, status } = {}) => get('/payments', { payable_type: payableType, status });
export const getPayment = (id) => get('/payments', { id });
export const refundPayment = (paymentId, amount) => post('/payments', { payment_id: paymentId, action: 'refund', ...(amount && { amount }) });

// Bookings & plans
export const listBookings = ({ status, q, from, to } = {}) => get('/bookings', { status, q, from, to });
export const getBooking = (id) => get('/bookings', { id });
export const updateBooking = (b) => put('/bookings', b); // { id, status, scheduled_at, astrologer_id, payment_status }
export const listPlans = () => get('/consultation-plans');
export const createPlan = (p) => post('/consultation-plans', p);
export const updatePlan = (p) => put('/consultation-plans', p);
export const deletePlan = (id) => del('/consultation-plans', { id });

// Astrologers & live
export const listAstrologers = () => get('/astrologers');
export const createAstrologer = (a) => post('/astrologers', a);
export const updateAstrologer = (a) => put('/astrologers', a);
export const deleteAstrologer = (id) => del('/astrologers', { id });
export const listLiveSessions = () => get('/live-sessions');
export const createLiveSession = (s) => post('/live-sessions', s);
export const updateLiveSession = (s) => put('/live-sessions', s);
export const deleteLiveSession = (id) => del('/live-sessions', { id });

// Products & shop config
export const listProducts = ({ active } = {}) => get('/products', { active });
export const getProduct = (slug) => get('/products', { slug });
export const createProduct = (p) => post('/products', p);
/** Multipart create / update with an image: fields { slug, type, planets, … } + file */
export function saveProductWithImage(fields, file) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null) continue;
    fd.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
  }
  if (file) fd.append('image', file);
  return A('/products', { method: 'POST', body: fd });
}
export const updateProduct = (p) => put('/products', p);
export const deleteProduct = (id) => del('/products', { id });
export const importProducts = (products) => post('/products-import', { products });
export const getShopConfig = () => get('/shop-config');
export const updateShopConfig = (cfg) => put('/shop-config', cfg); // { options: [{ kind, key, label, price, active }] }

// Pandit Sangh
export const listPandits = ({ q, verified } = {}) => get('/pandits', { q, verified });
export const verifyPandit = (id, verified = true) => put('/pandits', { id, verified });
export const listLedger = ({ payoutStatus } = {}) => get('/pandit-ledger', { payout_status: payoutStatus });
export const markPayout = (id, payoutStatus, payoutRef) => put('/pandit-ledger', { id, payout_status: payoutStatus, payout_ref: payoutRef });

// Newsletter
export const listSubscribers = ({ status } = {}) => get('/newsletter-subscribers', { status });
export const exportSubscribersCsv = () => A('/newsletter-subscribers', { query: { export: 'csv' }, raw: true });
export const deleteSubscriber = (id) => del('/newsletter-subscribers', { id });
export const listCampaigns = () => get('/newsletter-campaigns');
export const createCampaign = ({ subject, body }) => post('/newsletter-campaigns', { subject, body });
export const scheduleCampaign = (id, scheduledAt) => post('/newsletter-campaigns', { id, action: 'schedule', scheduled_at: scheduledAt });
export const sendCampaignNow = (id) => post('/newsletter-campaigns', { id, action: 'send_now' });
export const unscheduleCampaign = (id) => post('/newsletter-campaigns', { id, action: 'unschedule' });
export const updateCampaign = (c) => put('/newsletter-campaigns', c);
export const deleteCampaign = (id) => del('/newsletter-campaigns', { id });

// Content & horoscopes
export const listContent = ({ type } = {}) => get('/content', { type });
export const createContent = (c) => post('/content', c);
export const updateContent = (c) => put('/content', c);
export const deleteContent = (id) => del('/content', { id });
export const listHoroscopes = ({ sign, period } = {}) => get('/horoscopes', { sign, period });
export const createHoroscope = (h) => post('/horoscopes', h);
export const bulkUpsertHoroscopes = (items) => post('/horoscopes', { items });
export const updateHoroscope = (h) => put('/horoscopes', h);
export const deleteHoroscope = (id) => del('/horoscopes', { id });
/** folder: avatars | products | astrologers | content | others */
export function uploadFile(file, folder = 'content', oldFile = '') {
  const fd = new FormData();
  fd.append('folder', folder);
  fd.append('file', file);
  fd.append('old_file', oldFile);
  return A('/upload', { method: 'POST', body: fd });
}

// Inquiries
export const listInquiries = ({ department } = {}) => get('/inquiries', { department });
export const updateInquiry = (i) => put('/inquiries', i); // { id, status }
export const deleteInquiry = (id) => del('/inquiries', { id });

// Notifications, AI, settings, audit
export const listSentNotifications = () => get('/notifications');
/** { type, title:{en,hi}, body:{en,hi}, href, audience: 'all'|'user_ids', user_ids: [] } */
export const broadcastNotification = (n) => post('/notifications', n);
export const listAiReadings = ({ type, status } = {}) => get('/ai-readings', { type, status });
export const getSettings = () => get('/settings');
export const updateSettings = (settings) => put('/settings', { settings });
export const listAuditLogs = ({ entity } = {}) => get('/audit-logs', { entity });
