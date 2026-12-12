'use client';

import { api } from '../api';

/* E · AI readings (optional auth, up to 120 s, rate limited). image = raw base64, no data: prefix. */

export const palmistryReading = ({ image, mediaType, gender, hand, name }, opts = {}) =>
  api('/ai/palmistry', { method: 'POST', body: { image, mediaType, gender, hand, name }, snake: false, ...opts });

export const hastRekhaPrashna = ({ image, mediaType, gender, hand, question, category }, opts = {}) =>
  api('/ai/prashna', { method: 'POST', body: { image, mediaType, gender, hand, question, category }, snake: false, ...opts });
