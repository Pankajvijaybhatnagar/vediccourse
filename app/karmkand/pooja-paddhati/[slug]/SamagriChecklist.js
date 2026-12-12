'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Printer, RotateCcw } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getSamagri, saveSamagri } from '@/lib/services/userData';
import styles from '../../karmkand.module.css';

const KEY = (slug) => `vedicdhaam-samagri-${slug}`;

/** Server rows may be { checked } or a list of rows for this pooja. */
const checkedFrom = (data) => {
  const row = Array.isArray(data) ? data[0] : data;
  let c = row?.checked ?? row;
  if (typeof c === 'string') {
    try {
      c = JSON.parse(c);
    } catch {
      c = null;
    }
  }
  return c && typeof c === 'object' && !Array.isArray(c) ? c : null;
};

// Tick-off list so people can gather everything before starting; remembered per pooja on this device,
// and in the account (GET/PUT /account/samagri) for signed-in users.
export default function SamagriChecklist({ slug, items }) {
  const { user } = useAuth();
  const [done, setDone] = useState({});
  const syncTimer = useRef(null);

  useEffect(() => {
    try {
      setDone(JSON.parse(localStorage.getItem(KEY(slug)) || '{}'));
    } catch {}
  }, [slug]);

  // Signed in: the account copy wins when it has ticks; otherwise this device's ticks are uploaded.
  useEffect(() => {
    if (!user) return;
    let alive = true;
    getSamagri(slug)
      .then((res) => {
        if (!alive) return;
        const server = checkedFrom(res.data);
        if (server && Object.values(server).some(Boolean)) {
          setDone(server);
          try {
            localStorage.setItem(KEY(slug), JSON.stringify(server));
          } catch {}
        } else {
          let local = {};
          try {
            local = JSON.parse(localStorage.getItem(KEY(slug)) || '{}');
          } catch {}
          if (Object.values(local).some(Boolean)) saveSamagri(slug, local).catch(() => {});
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user, slug]);

  // Debounced upload of every change while signed in.
  const sync = (next) => {
    if (!user) return;
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => saveSamagri(slug, next).catch(() => {}), 800);
  };
  useEffect(() => () => clearTimeout(syncTimer.current), []);

  const toggle = (s) => {
    setDone((d) => {
      const next = { ...d, [s]: !d[s] };
      try {
        localStorage.setItem(KEY(slug), JSON.stringify(next));
      } catch {}
      sync(next);
      return next;
    });
  };

  const reset = () => {
    setDone({});
    try {
      localStorage.removeItem(KEY(slug));
    } catch {}
    sync({});
  };

  const count = items.filter((i) => done[i.slug]).length;

  return (
    <div>
      <div className={styles.checkHead}>
        <span className={styles.progressText}>
          {count === items.length ? '✅ सारी सामग्री तैयार है!' : `${count} / ${items.length} सामग्री तैयार`}
        </span>
        <span style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={reset} disabled={!count}>
            <RotateCcw size={14} /> पुनः आरंभ
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => window.print()}>
            <Printer size={14} /> सूची छापें
          </button>
        </span>
      </div>
      <div className={styles.progressBar} aria-hidden="true">
        <span style={{ width: `${(count / items.length) * 100}%` }} />
      </div>
      <div className={styles.checklist}>
        {items.map((it) => (
          <label key={it.slug} className={`${styles.checkItem} ${done[it.slug] ? styles.done : ''}`}>
            <input type="checkbox" checked={!!done[it.slug]} onChange={() => toggle(it.slug)} />
            <span className={styles.itemEmoji} aria-hidden="true">
              {it.icon}
            </span>
            <span className={styles.itemName}>
              {it.name}
              <br />
              <span className={styles.itemQty}>मात्रा: {it.qty}</span>
            </span>
            <Link href={`/karmkand/pooja-samagri#${it.slug}`} className={styles.itemLink} onClick={(e) => e.stopPropagation()}>
              महत्व ›
            </Link>
          </label>
        ))}
      </div>
    </div>
  );
}
