'use client';

import { api } from '../api';

/* H · Pandit Sangh */

export const getCatalog = () => api('/pandit-sangh/catalog', { auth: false });

// My profile
export const getMyPandit = () => api('/pandit-sangh/me');
/** { name, nameHi, headline, phone, city, state, experience, ved, languages, specialities, bio, upi, available, hue } */
export const createMyPandit = (p) => api('/pandit-sangh/me', { method: 'POST', body: p });
export const updateMyPandit = (fields) => api('/pandit-sangh/me', { method: 'PUT', body: fields });
export const deleteMyPandit = () => api('/pandit-sangh/me', { method: 'DELETE' });

// Yajman Bahi
export const listYajmans = (q) => api('/pandit-sangh/yajmans', { query: { q } });
export const getYajman = (id) => api('/pandit-sangh/yajmans', { query: { id } });
export const createYajman = (y) => api('/pandit-sangh/yajmans', { method: 'POST', body: y });
export const updateYajman = (id, fields) => api('/pandit-sangh/yajmans', { method: 'PUT', body: { id, ...fields } });
export const deleteYajman = (id) => api('/pandit-sangh/yajmans', { method: 'DELETE', body: { id } });
export const importYajmans = (yajmans) => api('/pandit-sangh/yajman-import', { method: 'POST', body: { yajmans } });
/** Resolves to CSV text (or JSON envelope if the server answers JSON). */
export const exportYajmans = () => api('/pandit-sangh/yajman-export', { raw: true });
export const addYajmanHistory = (yajmanId, { date, ritual, amount, note = '' }) =>
  api('/pandit-sangh/yajman-history', { method: 'POST', body: { yajman_id: yajmanId, date, ritual, amount, note } });
export const logYajmanRemedy = (yajmanId, text, via) => api('/pandit-sangh/yajman-remedies', { method: 'POST', body: { yajman_id: yajmanId, text, via } });
export const markYajmanTradition = (yajmanId, key, lastDone) =>
  api('/pandit-sangh/yajman-traditions', { method: 'PUT', body: { yajman_id: yajmanId, key, last_done: lastDone } });

// Network
export const listPandits = ({ q, speciality, city, language } = {}) => api('/pandit-sangh/pandits', { query: { q, speciality, city, language } });
export const getPandit = (id) => api('/pandit-sangh/pandits', { query: { id } });
export const listConnections = () => api('/pandit-sangh/connections');
export const requestConnection = (to) => api('/pandit-sangh/connections', { method: 'POST', body: { to } });
export const acceptConnection = (id) => api('/pandit-sangh/connections', { method: 'PUT', body: { id, status: 'accepted' } });
export const removeConnection = (id) => api('/pandit-sangh/connections', { method: 'DELETE', body: { id } });
export const endorse = (panditId, skill) => api('/pandit-sangh/endorsements', { method: 'POST', body: { pandit_id: panditId, skill } });
export const removeEndorsement = (panditId, skill) => api('/pandit-sangh/endorsements', { method: 'DELETE', body: { pandit_id: panditId, skill } });
export const listMessageThreads = () => api('/pandit-sangh/message-threads');
export const listMessages = (withId, after = 0) => api('/pandit-sangh/messages', { query: { with: withId, after: after || undefined } });
export const sendMessage = (to, text) => api('/pandit-sangh/messages', { method: 'POST', body: { to, text } });

// Work board
export const listJobs = ({ scope = 'open', ritual } = {}) => api('/pandit-sangh/jobs', { query: { scope, ritual } });
export const getJob = (id) => api('/pandit-sangh/jobs', { query: { id } });
/** { ritual, title, date, time, city, total, needed, description, lead } */
export const postJob = (job) => api('/pandit-sangh/jobs', { method: 'POST', body: job });
export const setJobStatus = (id, status) => api('/pandit-sangh/jobs', { method: 'PUT', body: { id, status } });
export const updateJob = (id, fields) => api('/pandit-sangh/jobs', { method: 'PUT', body: { id, ...fields } });
export const deleteJob = (id) => api('/pandit-sangh/jobs', { method: 'DELETE', body: { id } });
export const applyJob = (jobId, note = '') => api('/pandit-sangh/job-apply', { method: 'POST', body: { job_id: jobId, note } });
export const withdrawJob = (jobId) => api('/pandit-sangh/job-apply', { method: 'DELETE', body: { job_id: jobId } });
export const declineApplicant = (jobId, panditId) => api('/pandit-sangh/job-applicants', { method: 'DELETE', body: { job_id: jobId, pandit_id: panditId } });
export const hire = (jobId, panditId, role = 'sahayak') => api('/pandit-sangh/job-team', { method: 'POST', body: { job_id: jobId, pandit_id: panditId, role } });
export const replaceTeam = (jobId, team) =>
  api('/pandit-sangh/job-team', { method: 'PUT', body: { job_id: jobId, team: team.map((m) => ({ pandit_id: m.panditId, role: m.role, weight: Number(m.weight) })) } });
export const releasePayment = (jobId) => api('/pandit-sangh/job-release-payment', { method: 'POST', body: { job_id: jobId } });

export const getEarnings = () => api('/pandit-sangh/earnings');
export const listNotices = () => api('/pandit-sangh/notices');
export const markNoticesRead = () => api('/pandit-sangh/notices', { method: 'POST', body: { action: 'read_all' } });
