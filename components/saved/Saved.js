'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Cloud, Pencil, Trash2, X } from 'lucide-react';
import { asList } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useLang } from '@/lib/i18n';
import styles from './saved.module.css';

const SAVE_FAILED = { en: 'Could not save. Please try again.', hi: 'सहेजा नहीं जा सका। कृपया पुनः प्रयास करें।' };

/**
 * "Save to my account" button. Signed-out visitors are asked to sign in first, then the save runs.
 * onSave() must return a promise.
 */
export function SaveButton({ onSave, label, savedLabel, withLabel = false, defaultLabel = '', labelPlaceholder, className = 'btn btn-ghost btn-sm', onSaved }) {
  const { t } = useLang();
  const { user, openSignIn } = useAuth();
  const [state, setState] = useState('idle'); // idle | busy | saved | error
  const [name, setName] = useState(defaultLabel);

  useEffect(() => setName(defaultLabel), [defaultLabel]);

  const run = async () => {
    setState('busy');
    try {
      const res = await onSave(withLabel ? name.trim() || defaultLabel : undefined);
      setState('saved');
      onSaved?.(res);
    } catch {
      setState('error');
    }
  };

  const click = () => (user ? run() : openSignIn({ onSuccess: () => run() }));

  return (
    <div className={styles.saveRow}>
      {withLabel && state !== 'saved' && (
        <input
          className="input"
          value={name}
          maxLength={60}
          placeholder={labelPlaceholder ? t(labelPlaceholder) : ''}
          aria-label={t({ en: 'Name for this save', hi: 'सहेजने का नाम' })}
          onChange={(e) => setName(e.target.value)}
        />
      )}
      {state === 'saved' ? (
        <span className={styles.ok} role="status">
          <Check size={15} aria-hidden="true" /> {t(savedLabel || { en: 'Saved to your account', hi: 'आपके खाते में सहेजा गया' })}
        </span>
      ) : (
        <button type="button" className={className} onClick={click} disabled={state === 'busy'}>
          <Cloud size={15} aria-hidden="true" />{' '}
          {state === 'busy' ? t({ en: 'Saving…', hi: 'सहेजा जा रहा है…' }) : t(label || { en: 'Save to my account', hi: 'मेरे खाते में सहेजें' })}
        </button>
      )}
      {state === 'error' && (
        <span className="error-text" role="alert">
          {t(SAVE_FAILED)}
        </span>
      )}
    </div>
  );
}

/**
 * Loads a list for the signed-in user. Returns { items, loading, error, reload, setItems }.
 * `load` is a service call resolving to the API envelope; `deps` re-trigger loading.
 */
export function useSavedList(load, deps = []) {
  const { user, ready } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await load();
      setItems(asList(res.data));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, ...deps]);

  useEffect(() => {
    if (ready) reload();
  }, [ready, reload]);

  return { items, setItems, loading, error, reload, signedIn: Boolean(user) };
}

/**
 * Card listing saved records with open / rename / delete.
 * Renders nothing for signed-out visitors or when the list is empty (unless `showEmpty`).
 */
export function SavedList({ title, list, getTitle, getSubtitle, onOpen, onDelete, onRename, showEmpty = false, emptyText }) {
  const { t } = useLang();
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');
  const [busyId, setBusyId] = useState(null);
  const { items, setItems, loading, error, signedIn } = list;

  if (!signedIn) return null;
  if (!loading && !error && !items.length && !showEmpty) return null;

  const remove = async (item) => {
    if (!window.confirm(t({ en: 'Delete this saved item?', hi: 'यह सहेजा गया आइटम हटाएँ?' }))) return;
    setBusyId(item.id);
    try {
      await onDelete(item);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
    } catch {
      window.alert(t({ en: 'Could not delete. Please try again.', hi: 'हटाया नहीं जा सका। कृपया पुनः प्रयास करें।' }));
    } finally {
      setBusyId(null);
    }
  };

  const rename = async (item) => {
    const label = draft.trim();
    if (!label) return setEditing(null);
    setBusyId(item.id);
    try {
      await onRename(item, label);
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, label } : x)));
      setEditing(null);
    } catch {
      window.alert(t({ en: 'Could not rename. Please try again.', hi: 'नाम नहीं बदला जा सका। कृपया पुनः प्रयास करें।' }));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className={`card ${styles.panel}`}>
      <div className={styles.panelHead}>
        <h3>{t(title)}</h3>
        {loading && <small className="muted">{t({ en: 'Loading…', hi: 'लोड हो रहा है…' })}</small>}
      </div>
      {error && <p className="error-text">{t({ en: 'Could not load your saved items.', hi: 'आपके सहेजे गए आइटम लोड नहीं हो सके।' })}</p>}
      {!loading && !error && !items.length && <p className="muted">{t(emptyText || { en: 'Nothing saved yet.', hi: 'अभी कुछ सहेजा नहीं गया।' })}</p>}
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            {editing === item.id ? (
              <>
                <input className={`input ${styles.renameInput}`} autoFocus value={draft} maxLength={60} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && rename(item)} />
                <button type="button" className={styles.iconBtn} onClick={() => rename(item)} disabled={busyId === item.id} aria-label={t({ en: 'Save name', hi: 'नाम सहेजें' })}>
                  <Check size={16} />
                </button>
                <button type="button" className={styles.iconBtn} onClick={() => setEditing(null)} aria-label={t({ en: 'Cancel', hi: 'रद्द करें' })}>
                  <X size={16} />
                </button>
              </>
            ) : (
              <>
                <button type="button" className={styles.itemMain} onClick={onOpen ? () => onOpen(item) : undefined} disabled={!onOpen}>
                  <strong>{getTitle(item)}</strong>
                  {getSubtitle && <small>{getSubtitle(item)}</small>}
                </button>
                {onRename && (
                  <button type="button" className={styles.iconBtn} onClick={() => { setEditing(item.id); setDraft(item.label || ''); }} aria-label={t({ en: 'Rename', hi: 'नाम बदलें' })}>
                    <Pencil size={15} />
                  </button>
                )}
                {onDelete && (
                  <button type="button" className={styles.iconBtn} onClick={() => remove(item)} disabled={busyId === item.id} aria-label={t({ en: 'Delete', hi: 'हटाएँ' })}>
                    <Trash2 size={15} />
                  </button>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Formats an ISO timestamp / date for list subtitles. */
export const fmtWhen = (iso, lang) => {
  if (!iso) return '';
  const d = new Date(String(iso).replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Bilingual {en,hi} or plain string → display string. */
export const pickText = (v, lang) => (v && typeof v === 'object' ? v[lang] || v.en || v.hi || '' : v || '');
