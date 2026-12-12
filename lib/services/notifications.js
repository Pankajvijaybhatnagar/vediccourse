'use client';

import { api } from '../api';

/* B · Notifications */
export const listNotifications = (limit = 15) => api('/notifications', { query: { limit } });
export const markNotificationRead = (id) => api('/notifications/mark-read', { method: 'PATCH', body: { id } });
export const markAllNotificationsRead = () => api('/notifications/read-all', { method: 'PATCH', body: {} });
