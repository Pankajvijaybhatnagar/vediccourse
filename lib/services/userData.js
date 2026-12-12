'use client';

import { api } from '../api';

/* F · Saved user data (all need a signed-in user). */

// Kundlis
export const listKundlis = () => api('/account/kundlis');
export const getKundli = (id) => api('/account/kundlis', { query: { id } });
/** { label, name, gender, date, time, country, place: { name:{en,hi}, lat, lon, tz, stateId, districtId, village }, summary, isPrimary } */
export const createKundli = (k) => api('/account/kundlis', { method: 'POST', body: k });
export const updateKundli = (id, fields) => api('/account/kundlis', { method: 'PUT', body: { id, ...fields } });
export const deleteKundli = (id) => api('/account/kundlis', { method: 'DELETE', body: { id } });

// Milan matches
export const listMilans = () => api('/account/milans');
/** { boy:{name,date,time,place}, girl:{…}, total, verdict, recommended } */
export const createMilan = (m) => api('/account/milans', { method: 'POST', body: m });
export const deleteMilan = (id) => api('/account/milans', { method: 'DELETE', body: { id } });

// Vastu
export const listVastu = () => api('/account/vastu');
/** { label, answers: { "1": 0, … }, pct, gradeTone } */
export const createVastu = (v) => api('/account/vastu', { method: 'POST', body: v });
export const updateVastu = (id, fields) => api('/account/vastu', { method: 'PUT', body: { id, ...fields } });
export const deleteVastu = (id) => api('/account/vastu', { method: 'DELETE', body: { id } });

// Jyotish course
export const getLessonProgress = () => api('/account/lesson-progress');
export const markLesson = (slug, completed = true) => api('/account/lesson-progress', { method: 'PUT', body: { slug, completed } });
export const resetLessonProgress = () => api('/account/lesson-progress', { method: 'DELETE' });
export const listQuizAttempts = (lessonSlug) => api('/account/quiz-attempts', { query: { lesson_slug: lessonSlug } });
export const saveQuizAttempt = ({ lessonSlug, answers, score, total }) => api('/account/quiz-attempts', { method: 'POST', body: { lessonSlug, answers, score, total } });

// Prashna & tarot
export const listPrashnaHistory = ({ method, category } = {}) => api('/account/prashna-history', { query: { method, category } });
/** { method, question, category, inputs, verdict, result } */
export const savePrashna = (p) => api('/account/prashna-history', { method: 'POST', body: p });
export const deletePrashna = (id) => api('/account/prashna-history', { method: 'DELETE', body: { id } });
export const listTarotReadings = () => api('/account/tarot-readings');
/** { question, cards: [{ name, isReversed }], drawnAt } */
export const saveTarotReading = (r) => api('/account/tarot-readings', { method: 'POST', body: r });
export const deleteTarotReading = (id) => api('/account/tarot-readings', { method: 'DELETE', body: { id } });

// Samagri, AI history, import
export const listSamagri = () => api('/account/samagri');
export const getSamagri = (poojaSlug) => api('/account/samagri', { query: { pooja_slug: poojaSlug } });
export const saveSamagri = (poojaSlug, checked) => api('/account/samagri', { method: 'PUT', body: { pooja_slug: poojaSlug, checked } });
export const listReadings = (type) => api('/account/readings', { query: { type } });
export const getReading = (id) => api('/account/readings', { query: { id } });
/** Body = raw localStorage key → string value map. */
export const importLocal = (map) => api('/account/import-local', { method: 'POST', body: map, snake: false });
