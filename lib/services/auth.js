'use client';

import { api, getRefreshToken, setSession } from '../api';

/* A · Auth — every request of the "A · Auth" folder. */

export const getProviders = () => api('/auth/providers', { auth: false });

// Email & password
export const register = ({ name, email, password }) => api('/auth/register', { method: 'POST', body: { name, email, password }, auth: false });
export const sendEmailOtp = (email) => api('/auth/send-otp', { method: 'POST', body: { email }, auth: false });
export const verifyEmailOtp = (email, otp) => api('/auth/verify-otp', { method: 'POST', body: { email, otp }, auth: false });
export const login = ({ email, password }) => api('/auth/login', { method: 'POST', body: { email, password }, auth: false });
export const forgotPassword = (email) => api('/auth/forgot-password', { method: 'POST', body: { email }, auth: false });
/** Send either `otp` (from forgot-password) or `currentPassword`. */
export const updatePassword = ({ email, otp = '', currentPassword = '', newPassword }) =>
  api('/auth/update-password', { method: 'POST', body: { email, otp, current_password: currentPassword, new_password: newPassword }, auth: false });

// Phone OTP (phone: 10 digits; sent as +91XXXXXXXXXX)
const intl = (phone, cc = '91') => (String(phone).startsWith('+') ? phone : `+${cc}${phone}`);
export const sendPhoneOtp = (phone, { channel, countryCode } = {}) =>
  api('/auth/phone/send-otp', { method: 'POST', body: { phone_number: intl(phone, countryCode), ...(channel && { channel }) }, auth: false });
export const verifyPhoneOtp = (phone, otp, { name, countryCode } = {}) =>
  api('/auth/phone/verify-otp', { method: 'POST', body: { phone_number: intl(phone, countryCode), otp, ...(name && { name }) }, auth: false });

// Social
export const googleSignIn = ({ idToken, nonce }) => api('/auth/google', { method: 'POST', body: { id_token: idToken, ...(nonce && { nonce }) }, auth: false });
export const facebookSignIn = ({ accessToken }) => api('/auth/facebook', { method: 'POST', body: { access_token: accessToken }, auth: false });
export const appleSignIn = ({ idToken, nonce, name }) =>
  api('/auth/apple', { method: 'POST', body: { id_token: idToken, ...(nonce && { nonce }), ...(name && { name }) }, auth: false, snake: false });
export const socialSignIn = (provider, payload) =>
  provider === 'google' ? googleSignIn(payload) : provider === 'facebook' ? facebookSignIn(payload) : appleSignIn(payload);

// Session & profile
export const refreshToken = () => api('/auth/refresh-token', { method: 'POST', body: { refresh_token: getRefreshToken() }, auth: false });
export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST', body: {} });
  } finally {
    setSession(null);
  }
}
export const getProfile = () => api('/auth/profile');
/** Any of { name, city, state, dob, email, … } */
export const updateProfile = (fields) => api('/auth/profile', { method: 'PATCH', body: fields });
export const setAvatarUrl = (avatar) => api('/auth/avatar', { method: 'PATCH', body: { avatar } });
export const removeAvatar = () => api('/auth/avatar', { method: 'DELETE' });
export const checkUsername = (username) => api('/auth/username', { query: { username } });
export const changeUsername = (username) => api('/auth/username', { method: 'PATCH', body: { username } });
export const listSessions = ({ page = 1, limit = 10 } = {}) => api('/auth/sessions', { query: { page, limit } });
export const endSession = (sessionId) => api('/auth/sessions', { method: 'DELETE', body: { session_id: sessionId } });
export const endOtherSessions = () => api('/auth/sessions', { method: 'DELETE', body: { all: true } });
