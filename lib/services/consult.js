'use client';

import { api } from '../api';

/* C · Astrologers, live sessions, bookings */

export const listAstrologers = ({ skill, q, page = 1, limit = 20 } = {}) => api('/astrologers', { auth: false, query: { skill, q, page, limit } });
export const getAstrologer = (id) => api('/astrologers', { auth: false, query: { id } });
export const listFollowedAstrologers = () => api('/astrologer-follow');
export const followAstrologer = (astrologerId) => api('/astrologer-follow', { method: 'POST', body: { astrologer_id: astrologerId } });
export const unfollowAstrologer = (astrologerId) => api('/astrologer-follow', { method: 'DELETE', body: { astrologer_id: astrologerId } });
export const listLiveSessions = () => api('/live-sessions', { auth: false });
export const listConsultationPlans = () => api('/consultation-plans', { auth: false });

/** Optional auth: works as a guest too. { plan, mode, astrologerId, name, phone, email, dob, preferredDate, message } */
export const createBooking = (booking) => api('/bookings', { method: 'POST', body: booking });
export const listMyBookings = () => api('/bookings');
export const getBooking = (id) => api('/bookings', { query: { id } });
export const rescheduleBooking = (id, preferredDate) => api('/bookings', { method: 'PUT', body: { id, preferred_date: preferredDate } });
export const cancelBooking = (id) => api('/bookings', { method: 'PUT', body: { id, status: 'cancelled' } });
