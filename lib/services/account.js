'use client';

import { api } from '../api';

/* Account — preferences, linked logins, avatar upload, delete account. */

export const getPreferences = () => api('/account/preferences');
/** { language: 'en'|'hi', cityId, manobalSync } */
export const updatePreferences = (prefs) => api('/account/preferences', { method: 'PATCH', body: prefs });
export const listLogins = () => api('/account/logins');
export const unlinkLogin = (method) => api('/account/logins', { method: 'DELETE', body: { method } });
/** jpg / png / webp, max 2 MB */
export function uploadAvatar(file) {
  const fd = new FormData();
  fd.append('file', file);
  return api('/account/avatar', { method: 'POST', body: fd });
}
/** Irreversible. 409 while orders / bookings are in progress. */
export const deleteAccount = () => api('/account', { method: 'DELETE', body: { confirm: 'DELETE' } });
