'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { asList } from '@/lib/api';
import { getLessonProgress, markLesson, resetLessonProgress } from '@/lib/services/userData';

export const PROGRESS_KEY = 'vedicdhaam-jyotish-progress';

function read() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(list));
  } catch {}
}

/** Server rows may be slugs or { slug | lessonSlug, completed } objects. */
const slugsFrom = (data) =>
  asList(data)
    .map((r) => (typeof r === 'string' ? r : r && r.completed !== false && r.completed !== 0 ? r.slug || r.lessonSlug : null))
    .filter(Boolean);

/**
 * पूर्ण किए गए पाठों की सूची। माउंट के बाद ही पढ़ी जाती है ताकि सर्वर और
 * ब्राउज़र का HTML समान रहे; localStorage उपलब्ध न हो तो खाली सूची।
 * साइन-इन होने पर प्रगति खाते (GET/PUT /account/lesson-progress) से भी मिलाई जाती है।
 */
export default function useProgress() {
  const { user } = useAuth();
  const [done, setDone] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDone(read());
    setReady(true);
    const onStorage = (e) => e.key === PROGRESS_KEY && setDone(read());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Merge with the account: server ∪ this device; lessons finished only here are uploaded.
  useEffect(() => {
    if (!user) return;
    let alive = true;
    getLessonProgress()
      .then((res) => {
        if (!alive) return;
        const server = slugsFrom(res.data);
        const local = read();
        local.filter((s) => !server.includes(s)).forEach((s) => markLesson(s, true).catch(() => {}));
        const merged = Array.from(new Set([...server, ...local]));
        write(merged);
        setDone(merged);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  const setComplete = useCallback(
    (slug, value) => {
      setDone((prev) => {
        const next = value ? Array.from(new Set([...prev, slug])) : prev.filter((s) => s !== slug);
        write(next);
        return next;
      });
      if (user) markLesson(slug, Boolean(value)).catch(() => {});
    },
    [user]
  );

  const reset = useCallback(() => {
    write([]);
    setDone([]);
    if (user) resetLessonProgress().catch(() => {});
  }, [user]);

  return { done, ready, setComplete, reset };
}
