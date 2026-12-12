'use client';

import { api } from '../api';

/* G · Manobal (opt-in, encrypted). The server answers 403 MANOBAL_SYNC_OFF until preferences.manobal_sync = true. */

export const getManobalProgress = () => api('/account/manobal/progress');
export const markManobalChapter = (slug, completed = true) => api('/account/manobal/progress', { method: 'PUT', body: { slug, completed } });
export const getReflections = (slug) => api('/account/manobal/reflections', { query: { slug } });
export const saveReflections = (slug, answers) => api('/account/manobal/reflections', { method: 'PUT', body: { slug, answers } });
export const getMood = ({ from, to } = {}) => api('/account/manobal/mood', { query: { from, to } });
export const saveMood = ({ date, mood, tags = [], note = '' }) => api('/account/manobal/mood', { method: 'PUT', body: { date, mood, tags, note } });
export const getGratitude = ({ from, to } = {}) => api('/account/manobal/gratitude', { query: { from, to } });
export const saveGratitude = (date, items) => api('/account/manobal/gratitude', { method: 'PUT', body: { date, items } });
export const listThoughts = () => api('/account/manobal/thoughts');
/** { date, situation, thought, emotion, before, trap, evidenceFor, evidenceAgainst, balanced, after } */
export const addThought = (t) => api('/account/manobal/thoughts', { method: 'POST', body: t });
export const deleteThought = (id) => api('/account/manobal/thoughts', { method: 'DELETE', body: { id } });
export const getFocus = ({ from, to } = {}) => api('/account/manobal/focus', { query: { from, to } });
export const addFocusSession = (date) => api('/account/manobal/focus', { method: 'POST', body: { date } });
export const listCareerResults = () => api('/account/manobal/career');
export const saveCareerResult = ({ answers, ranked, birth }) => api('/account/manobal/career', { method: 'POST', body: { answers, ranked, ...(birth && { birth }) } });
export const deleteCareerResult = (id) => api('/account/manobal/career', { method: 'DELETE', body: { id } });
export const deleteAllManobal = () => api('/account/manobal/delete-all', { method: 'DELETE' });
