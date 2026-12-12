'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Clock, Users, Lightbulb, MessageSquareQuote, Sparkles, PenLine, ChevronLeft, ChevronRight, CircleCheck, ListChecks } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import PracticeTool from '@/components/manobal/PracticeTool';
import HelpBanner from '@/components/manobal/HelpBanner';
import useManobalSync, { usePullOnSync, useManobalProgressSync, parseMaybe } from '@/lib/manobal/useManobalSync';
import { getReflections, markManobalChapter, saveReflections } from '@/lib/services/manobal';
import styles from './chapter.module.css';

const PROGRESS_KEY = 'vedicdhaam-manobal-progress';
const hiDigits = (n) => String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[d]);

function readProgress() {
  try {
    const v = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function Reflection({ slug, questions }) {
  const { t } = useLang();
  const key = `vedicdhaam-manobal-reflect-${slug}`;
  const [answers, setAnswers] = useState({});
  const [saved, setSaved] = useState(false);
  const { on: synced, push } = useManobalSync();
  const pushTimer = useRef(null);

  useEffect(() => {
    try {
      setAnswers(JSON.parse(localStorage.getItem(key) || '{}'));
    } catch {}
  }, [key]);

  // Sync on: answers saved in the account fill in (the account wins per question); local-only answers are uploaded.
  usePullOnSync(
    () => getReflections(slug),
    (data) => {
      const row = Array.isArray(data) ? data[0] : data;
      let server = parseMaybe(row?.answers ?? row, {});
      if (!server || typeof server !== 'object' || Array.isArray(server)) server = {};
      server = Object.fromEntries(Object.entries(server).filter(([k, v]) => /^\d+$/.test(k) && typeof v === 'string'));
      let local = {};
      try {
        local = JSON.parse(localStorage.getItem(key) || '{}');
      } catch {}
      const merged = { ...local, ...server };
      setAnswers(merged);
      try {
        localStorage.setItem(key, JSON.stringify(merged));
      } catch {}
      if (Object.keys(local).some((k) => !(k in server) && local[k])) push(() => saveReflections(slug, merged));
    }
  );
  useEffect(() => () => clearTimeout(pushTimer.current), []);

  const update = (i, value) => {
    setAnswers((a) => {
      const next = { ...a, [i]: value };
      try {
        localStorage.setItem(key, JSON.stringify(next));
        setSaved(true);
      } catch {}
      clearTimeout(pushTimer.current);
      pushTimer.current = setTimeout(() => push(() => saveReflections(slug, next)), 900);
      return next;
    });
  };

  return (
    <div className={styles.reflect}>
      {questions.map((q, i) => (
        <div key={i} className={styles.reflectItem}>
          <label htmlFor={`reflect-${slug}-${i}`}>
            <span className={styles.qNum}>{i + 1}</span> {t(q)}
          </label>
          <textarea
            id={`reflect-${slug}-${i}`}
            className="input"
            rows={3}
            value={answers[i] || ''}
            onChange={(e) => update(i, e.target.value)}
            placeholder={t({ en: 'Write freely — only you can see this.', hi: 'खुलकर लिखें — इसे केवल आप देख सकते हैं।' })}
          />
        </div>
      ))}
      <p className={styles.privacy}>
        {saved
          ? synced
            ? t({ en: '✓ Saved privately — on this device and, encrypted, in your account.', hi: '✓ निजी रूप से सहेजा गया — इस उपकरण पर और एन्क्रिप्टेड रूप में आपके खाते में।' })
            : t({ en: '✓ Saved privately on this device.', hi: '✓ इस उपकरण पर निजी रूप से सहेजा गया।' })
          : synced
            ? t({ en: 'Manobal sync is on: your answers are saved on this device and, encrypted, in your account.', hi: 'मनोबल सिंक चालू है: आपके उत्तर इस उपकरण पर और एन्क्रिप्टेड रूप में आपके खाते में सहेजे जाते हैं।' })
            : t({ en: 'Your answers are saved only on this device, never sent anywhere.', hi: 'आपके उत्तर केवल इसी उपकरण पर सहेजे जाते हैं, कहीं भेजे नहीं जाते।' })}
      </p>
    </div>
  );
}

export default function ChapterView({ chapter, prev, next, total }) {
  const { t, lang } = useLang();
  const [done, setDone] = useState(false);
  const num = (n) => (lang === 'hi' ? hiDigits(n) : n);

  const { push: pushProgress } = useManobalSync();

  useEffect(() => {
    setDone(readProgress().includes(chapter.slug));
  }, [chapter.slug]);

  useManobalProgressSync((list) => setDone(list.includes(chapter.slug)));

  const toggleDone = () => {
    const list = readProgress();
    const nextList = done ? list.filter((s) => s !== chapter.slug) : [...new Set([...list, chapter.slug])];
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(nextList));
    } catch {}
    pushProgress(() => markManobalChapter(chapter.slug, !done));
    setDone(!done);
  };

  const toc = [
    ...chapter.sections.map((s, i) => ({ id: `sec-${i + 1}`, label: s.heading })),
    chapter.astro && { id: 'astro', label: { en: 'Astrological view', hi: 'ज्योतिष दृष्टि' } },
    chapter.practice && { id: 'practice', label: { en: 'Practice', hi: 'अभ्यास' } },
    { id: 'reflect', label: { en: 'Reflect', hi: 'चिंतन' } },
    { id: 'summary', label: { en: 'Summary', hi: 'सारांश' } },
  ].filter(Boolean);

  return (
    <article className={`${styles.page} ${styles[`tone_${chapter.tone}`]}`}>
      <div className="container">
        {/* Hero */}
        <header className={`${styles.hero} fade-up`}>
          <nav className={styles.crumbs} aria-label={t({ en: 'Breadcrumb', hi: 'मार्ग' })}>
            <Link href="/">{t({ en: 'Home', hi: 'होम' })}</Link>
            <span aria-hidden="true">›</span>
            <Link href="/manobal">{t({ en: 'Manobal', hi: 'मनोबल' })}</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">{t({ en: `Chapter ${chapter.number}`, hi: `अध्याय ${hiDigits(chapter.number)}` })}</span>
          </nav>
          <div className={styles.heroMain}>
            <span className={styles.heroIcon} aria-hidden="true">
              {chapter.icon}
            </span>
            <div>
              <span className={styles.chapterNo}>
                {t({ en: `Chapter ${chapter.number} of ${total}`, hi: `अध्याय ${hiDigits(chapter.number)} / ${hiDigits(total)}` })}
              </span>
              <h1>{t(chapter.title)}</h1>
              <p className={styles.subtitle}>{t(chapter.subtitle)}</p>
              <div className={styles.meta}>
                <span>
                  <Clock size={14} /> {num(chapter.minutes)} {t({ en: 'min read', hi: 'मिनट' })}
                </span>
                <span>
                  <Users size={14} /> {t(chapter.audience)}
                </span>
                {done && (
                  <span className={styles.doneBadge}>
                    <CircleCheck size={14} /> {t({ en: 'Completed', hi: 'पूर्ण' })}
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className={styles.helpTop}>
          <HelpBanner compact />
        </div>

        <div className={styles.layout}>
          <aside className={styles.toc} aria-label={t({ en: 'In this chapter', hi: 'इस अध्याय में' })}>
            <strong>
              <ListChecks size={16} /> {t({ en: 'In this chapter', hi: 'इस अध्याय में' })}
            </strong>
            <nav>
              {toc.map((item) => (
                <a key={item.id} href={`#${item.id}`}>
                  {t(item.label)}
                </a>
              ))}
            </nav>
          </aside>

          <div className={styles.content}>
            <p className={styles.intro}>{t(chapter.intro)}</p>

            {chapter.sections.map((s, i) => (
              <section key={i} id={`sec-${i + 1}`} className={styles.section}>
                <h2 className={styles.h2}>
                  <span className={styles.secNum}>{num(i + 1)}</span>
                  {t(s.heading)}
                </h2>
                {s.paragraphs?.map((p, j) => (
                  <p key={j}>{t(p)}</p>
                ))}
                {s.points && (
                  <ul className={styles.points}>
                    {s.points.map((pt, j) => (
                      <li key={j}>{t(pt)}</li>
                    ))}
                  </ul>
                )}
                {s.table && (
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          {s.table.columns.map((c, j) => (
                            <th key={j}>{t(c)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {s.table.rows.map((row, r) => (
                          <tr key={r}>
                            {row.map((cell, c) => (
                              <td key={c}>{t(cell)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {s.example && (
                  <div className={styles.example}>
                    <strong>
                      <MessageSquareQuote size={17} /> {t({ en: 'Example', hi: 'उदाहरण' })}
                    </strong>
                    <p>{t(s.example)}</p>
                  </div>
                )}
                {s.tip && (
                  <div className={styles.tip}>
                    <strong>
                      <Lightbulb size={17} /> {t({ en: 'Remember', hi: 'याद रखें' })}
                    </strong>
                    <p>{t(s.tip)}</p>
                  </div>
                )}
              </section>
            ))}

            {chapter.astro && (
              <section id="astro" className={`${styles.section} ${styles.astro}`}>
                <span className={styles.astroTag}>
                  <Sparkles size={15} /> {t({ en: 'Astrological view', hi: 'ज्योतिष दृष्टि' })}
                </span>
                <h2 className={styles.astroTitle}>{t(chapter.astro.heading)}</h2>
                {chapter.astro.paragraphs.map((p, j) => (
                  <p key={j}>{t(p)}</p>
                ))}
                {chapter.astro.mantra && (
                  <div className={styles.mantra}>
                    <p className={styles.mantraText}>{chapter.astro.mantra.text}</p>
                    <p className={styles.mantraMeaning}>{t(chapter.astro.mantra.meaning)}</p>
                  </div>
                )}
              </section>
            )}

            {chapter.practice && (
              <section id="practice" className={`${styles.section} ${styles.practice}`}>
                <span className={styles.practiceTag}>{t({ en: 'Practice — train your neurons', hi: 'अभ्यास — न्यूरॉन का प्रशिक्षण' })}</span>
                <h2 className={styles.practiceTitle}>{t(chapter.practice.title)}</h2>
                <ol className={styles.steps}>
                  {chapter.practice.steps.map((st, j) => (
                    <li key={j}>
                      <span>{num(j + 1)}</span>
                      {t(st)}
                    </li>
                  ))}
                </ol>
                {chapter.practice.tool && (
                  <div className={styles.toolWrap}>
                    <PracticeTool tool={chapter.practice.tool} />
                  </div>
                )}
              </section>
            )}

            <section id="reflect" className={styles.section}>
              <h2 className={styles.h2}>
                <PenLine size={22} className={styles.h2Icon} /> {t({ en: 'Reflect & write', hi: 'चिंतन करें और लिखें' })}
              </h2>
              <Reflection slug={chapter.slug} questions={chapter.reflect} />
            </section>

            <section id="summary" className={`${styles.section} ${styles.summary}`}>
              <h2 className={styles.summaryTitle}>{t({ en: 'Key takeaways', hi: 'सारांश — मुख्य बातें' })}</h2>
              <ul>
                {chapter.summary.map((s, j) => (
                  <li key={j}>{t(s)}</li>
                ))}
              </ul>
              <button className={`btn ${done ? 'btn-ghost' : 'btn-primary'} btn-lg`} onClick={toggleDone} aria-pressed={done}>
                <CircleCheck size={18} />
                {done ? t({ en: 'Completed — mark as not done', hi: 'पूर्ण — अपूर्ण चिह्नित करें' }) : t({ en: 'Mark chapter complete', hi: 'अध्याय पूर्ण करें' })}
              </button>
            </section>

            <nav className={styles.pager} aria-label={t({ en: 'Chapter navigation', hi: 'अध्याय नेविगेशन' })}>
              {prev ? (
                <Link href={`/manobal/${prev.slug}`} className={styles.pagerLink}>
                  <small>
                    <ChevronLeft size={14} /> {t({ en: 'Previous chapter', hi: 'पिछला अध्याय' })}
                  </small>
                  <strong>
                    {prev.icon} {t(prev.title)}
                  </strong>
                </Link>
              ) : (
                <Link href="/manobal" className={styles.pagerLink}>
                  <small>
                    <ChevronLeft size={14} /> {t({ en: 'Back to', hi: 'वापस' })}
                  </small>
                  <strong>{t({ en: 'All chapters', hi: 'सभी अध्याय' })}</strong>
                </Link>
              )}
              {next ? (
                <Link href={`/manobal/${next.slug}`} className={`${styles.pagerLink} ${styles.pagerNext}`}>
                  <small>
                    {t({ en: 'Next chapter', hi: 'अगला अध्याय' })} <ChevronRight size={14} />
                  </small>
                  <strong>
                    {next.icon} {t(next.title)}
                  </strong>
                </Link>
              ) : (
                <Link href="/manobal" className={`${styles.pagerLink} ${styles.pagerNext}`}>
                  <small>
                    {t({ en: 'Course complete', hi: 'पाठ्यक्रम पूर्ण' })} <ChevronRight size={14} />
                  </small>
                  <strong>{t({ en: 'Back to Manobal', hi: 'मनोबल पर लौटें' })}</strong>
                </Link>
              )}
            </nav>

            <div className={styles.helpBottom}>
              <HelpBanner />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
