'use client';

import { api } from '../api';

/* I · Newsletter */
export const subscribeNewsletter = ({ email, language, source = 'footer' }) =>
  api('/newsletter-subscribe', { method: 'POST', body: { email, language, source }, auth: false });
export const unsubscribeNewsletter = (token) => api('/newsletter-unsubscribe', { auth: false, query: { token } });

/* J · Content, horoscopes, contact */
/** type: faq | blog | hero | video | news | testimonial | stat … */
export const listContent = (type) => api('/content', { auth: false, query: { type } });
export const getContentItem = (type, slug) => api('/content', { auth: false, query: { type, slug } });
/** period: daily | weekly | monthly; periodKey e.g. 2026-12-12 */
export const getHoroscope = ({ sign, period = 'daily', periodKey }) => api('/horoscopes', { auth: false, query: { sign, period, period_key: periodKey } });
export const listHoroscopes = ({ period = 'daily', periodKey } = {}) => api('/horoscopes', { auth: false, query: { period, period_key: periodKey } });
export const getContactInfo = () => api('/contact-info', { auth: false });
/** department: support | sales | … */
export const sendInquiry = (department, { name, email, phone, subject, message }) =>
  api('/inquiry', { method: 'POST', query: { department }, body: { name, email, phone, subject, message }, auth: false });
export const contactUs = ({ name, email, phone, subject, message }) => api('/contact-us', { method: 'POST', body: { name, email, phone, subject, message }, auth: false });
