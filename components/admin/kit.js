'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { asList } from '@/lib/api';
import s from '@/app/admin/admin.module.css';

/* ===================================================================
 * Generic building blocks for the admin panel. Admin responses keep the
 * server's own key casing, so everything here renders keys as they come.
 * =================================================================== */

export const errText = (e) => (e ? `${e.message || 'Request failed'}${e.code ? ` (${e.code})` : ''}${e.status ? ` · HTTP ${e.status}` : ''}` : '');

/** Loads data with fn(); re-runs when deps change. */
export function useLoad(fn, deps = []) {
  const [state, setState] = useState({ loading: true, error: null, res: null });
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const reload = useCallback(async () => {
    setState((p) => ({ ...p, loading: true, error: null }));
    try {
      const res = await fnRef.current();
      setState({ loading: false, error: null, res });
    } catch (error) {
      setState({ loading: false, error, res: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    reload();
  }, [reload]);
  return { ...state, data: state.res?.data, meta: state.res?.meta, reload };
}

/** Wraps an async action with busy / error / message state. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [msg, setMsg] = useState('');
  const run = useCallback(async (fn, okMsg = 'Done.') => {
    setBusy(true);
    setError(null);
    setMsg('');
    try {
      const res = await fn();
      if (res === null) return null; // cancelled (e.g. confirm() declined)
      setMsg(res?.message || okMsg);
      return res ?? true;
    } catch (e) {
      setError(e);
      return null;
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, error, msg, run, setMsg, setError };
}

export function Status({ loading, error, msg }) {
  if (loading) return <p className={s.loading}>Loading…</p>;
  if (error) return <p className={`error-text ${s.status}`} role="alert">{errText(error)}</p>;
  if (msg) return <p className={s.ok} role="status">{msg}</p>;
  return null;
}

export function PageHead({ title, children }) {
  return (
    <div className={s.pageHead}>
      <h1>{title}</h1>
      <div className={s.headActions}>{children}</div>
    </div>
  );
}

/* ---------------- cell rendering ---------------- */

const isBilingual = (v) => v && typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'hi' in v) && Object.keys(v).every((k) => k === 'en' || k === 'hi');

export function cellText(v) {
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'boolean') return v ? '✔' : '✘';
  if (isBilingual(v)) return v.en || v.hi || '—';
  if (Array.isArray(v)) return v.every((x) => typeof x !== 'object') ? v.join(', ') : `[${v.length}]`;
  if (typeof v === 'object') {
    const json = JSON.stringify(v);
    return json.length > 60 ? `${json.slice(0, 57)}…` : json;
  }
  const str = String(v);
  return str.length > 80 ? `${str.slice(0, 77)}…` : str;
}

/** Columns from the union of keys of the first rows, preferred keys first. */
function autoColumns(rows, prefer = [], hide = []) {
  const keys = [];
  for (const r of rows.slice(0, 20)) for (const k of Object.keys(r || {})) if (!keys.includes(k)) keys.push(k);
  const ordered = [...prefer.filter((k) => keys.includes(k)), ...keys.filter((k) => !prefer.includes(k))];
  return ordered.filter((k) => !hide.includes(k)).slice(0, 9);
}

/**
 * Generic table. rows may be any server payload; asList() finds the array.
 * actions(row) → ReactNode rendered in the last column.
 */
export function DataTable({ data, columns, prefer, hide = ['password', 'password_hash'], actions, onOpen, empty = 'Nothing here yet.' }) {
  const rows = useMemo(() => (Array.isArray(data) ? data : asList(data)), [data]);
  const cols = columns || autoColumns(rows, prefer, hide);
  const [open, setOpen] = useState(null);
  if (!rows.length) {
    return data && typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length ? <JsonView value={data} /> : <p className="muted">{empty}</p>;
  }
  return (
    <>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c}>{c}</th>
              ))}
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r?.id ?? r?.order_no ?? r?.slug ?? i}>
                {cols.map((c) => (
                  <td key={c} title={typeof r?.[c] === 'object' ? JSON.stringify(r?.[c]) : String(r?.[c] ?? '')}>
                    {cellText(r?.[c])}
                  </td>
                ))}
                <td className={s.actionsCell}>
                  <button type="button" className={s.linkBtn} onClick={() => (onOpen ? onOpen(r) : setOpen(r))}>
                    View
                  </button>
                  {actions?.(r)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {open && <Drawer title="Record" onClose={() => setOpen(null)}><JsonView value={open} /></Drawer>}
    </>
  );
}

export function JsonView({ value }) {
  return <pre className={s.json}>{typeof value === 'string' ? value : JSON.stringify(value, null, 2)}</pre>;
}

export function Drawer({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className={s.overlay} onClick={onClose} role="presentation">
      <aside className={s.drawer} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header className={s.drawerHead}>
          <h2>{title}</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Close
          </button>
        </header>
        <div className={s.drawerBody}>{children}</div>
      </aside>
    </div>
  );
}

/* ---------------- filters ---------------- */

/** fields: [{ name, label, type: 'text'|'select'|'date'|'number', options }] */
export function Filters({ fields, value, onChange, onSubmit }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <form
      className={s.filters}
      onSubmit={(e) => {
        e.preventDefault();
        onChange(draft);
        onSubmit?.(draft);
      }}
    >
      {fields.map((f) => (
        <label key={f.name} className={s.filter}>
          <span>{f.label || f.name}</span>
          {f.type === 'select' ? (
            <select className="input" value={draft[f.name] ?? ''} onChange={(e) => setDraft({ ...draft, [f.name]: e.target.value })}>
              {(f.options || []).map((o) => {
                const [v, l] = Array.isArray(o) ? o : [o, o || 'Any'];
                return (
                  <option key={v} value={v}>
                    {l}
                  </option>
                );
              })}
            </select>
          ) : (
            <input className="input" type={f.type || 'text'} value={draft[f.name] ?? ''} onChange={(e) => setDraft({ ...draft, [f.name]: e.target.value })} />
          )}
        </label>
      ))}
      <button className="btn btn-primary btn-sm">Apply</button>
    </form>
  );
}

/* ---------------- record form ---------------- */

/**
 * Field spec: { name, label?, type, options?, placeholder?, required?, help? }
 * types: text | number | textarea | bool | select | date | datetime | json | bilingual | bilingualText | list | file
 *   bilingual     → { en, hi } (two inputs)
 *   bilingualText → { en, hi } (two textareas)
 *   list          → comma-separated → string[]
 *   json          → parsed JSON
 *   datetime      → "YYYY-MM-DD HH:MM"
 */
function initialValue(f, rec) {
  const v = rec?.[f.name];
  switch (f.type) {
    case 'bool':
      return v === undefined ? f.default ?? false : Boolean(Number(v)) || v === true;
    case 'bilingual':
    case 'bilingualText': {
      if (v && typeof v === 'object') return { en: v.en || '', hi: v.hi || '' };
      return { en: rec?.[`${f.name}_en`] ?? (typeof v === 'string' ? v : ''), hi: rec?.[`${f.name}_hi`] ?? '' };
    }
    case 'list':
      return Array.isArray(v) ? v.join(', ') : typeof v === 'string' ? v.replace(/^\[|\]$|"/g, '') : '';
    case 'json':
      return v === undefined ? f.default ?? '' : typeof v === 'string' ? v : JSON.stringify(v, null, 2);
    case 'datetime':
      return v ? String(v).replace('T', ' ').slice(0, 16) : '';
    case 'date':
      return v ? String(v).slice(0, 10) : '';
    case 'file':
      return null;
    default:
      return v ?? f.default ?? '';
  }
}

function outValue(f, v) {
  switch (f.type) {
    case 'number':
      return v === '' ? undefined : Number(v);
    case 'list':
      return String(v)
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
    case 'json':
      if (String(v).trim() === '') return undefined;
      return JSON.parse(v);
    case 'datetime':
      return v ? String(v).replace('T', ' ').slice(0, 16) : undefined;
    default:
      return v;
  }
}

export function RecordForm({ fields, record, submitLabel = 'Save', onSubmit, onlyChanged = false, extra }) {
  const [vals, setVals] = useState(() => Object.fromEntries(fields.map((f) => [f.name, initialValue(f, record)])));
  const act = useAction();
  const set = (name, v) => setVals((p) => ({ ...p, [name]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const body = {};
    const files = {};
    try {
      for (const f of fields) {
        if (f.type === 'file') {
          if (vals[f.name]) files[f.name] = vals[f.name];
          continue;
        }
        const out = outValue(f, vals[f.name]);
        if (out === undefined) continue;
        if (onlyChanged && record && JSON.stringify(out) === JSON.stringify(outValue(f, initialValue(f, record)))) continue;
        body[f.name] = out;
      }
    } catch (err) {
      act.setError({ message: `Invalid JSON: ${err.message}` });
      return;
    }
    await act.run(() => onSubmit(body, files), 'Saved.');
  };

  return (
    <form className={s.form} onSubmit={submit}>
      {fields.map((f) => (
        <FieldInput key={f.name} f={f} value={vals[f.name]} onChange={(v) => set(f.name, v)} />
      ))}
      {extra}
      <Status error={act.error} msg={act.msg} />
      <button className="btn btn-primary" disabled={act.busy}>
        {act.busy ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}

function FieldInput({ f, value, onChange }) {
  const label = f.label || f.name;
  const id = `fld-${f.name}`;
  if (f.type === 'bool') {
    return (
      <label className={s.check}>
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} /> {label}
      </label>
    );
  }
  if (f.type === 'bilingual' || f.type === 'bilingualText') {
    const Tag = f.type === 'bilingualText' ? 'textarea' : 'input';
    return (
      <fieldset className={s.bi}>
        <legend>{label}</legend>
        <Tag className="input" rows={f.type === 'bilingualText' ? 4 : undefined} placeholder="English" value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} />
        <Tag className="input" rows={f.type === 'bilingualText' ? 4 : undefined} placeholder="हिंदी" lang="hi" value={value.hi} onChange={(e) => onChange({ ...value, hi: e.target.value })} />
      </fieldset>
    );
  }
  return (
    <label className={s.field} htmlFor={id}>
      <span>
        {label}
        {f.help && <small className="muted"> — {f.help}</small>}
      </span>
      {f.type === 'textarea' || f.type === 'json' ? (
        <textarea id={id} className={`input ${f.type === 'json' ? s.mono : ''}`} rows={f.rows || (f.type === 'json' ? 8 : 4)} placeholder={f.placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : f.type === 'select' ? (
        <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
          {(f.options || []).map((o) => {
            const [v, l] = Array.isArray(o) ? o : [o, o || '—'];
            return (
              <option key={v} value={v}>
                {l}
              </option>
            );
          })}
        </select>
      ) : f.type === 'file' ? (
        <input id={id} type="file" className="input" accept={f.accept} onChange={(e) => onChange(e.target.files?.[0] || null)} />
      ) : (
        <input
          id={id}
          className="input"
          type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
          step={f.type === 'number' ? 'any' : undefined}
          placeholder={f.placeholder || (f.type === 'datetime' ? 'YYYY-MM-DD HH:MM' : undefined)}
          required={f.required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}

/* ---------------- generic CRUD section ---------------- */

/**
 * Generic list + create + edit + delete page.
 * cfg: { title, list(filters), filters?, defaultFilters?, fields, create?(body, files), update?(row, body, files),
 *        remove?(row), idOf?(row), prefer?, rowActions?(row, reload), headExtra?(reload), editFieldsOnlyChanged? }
 */
export function CrudSection({ cfg }) {
  const [filters, setFilters] = useState(cfg.defaultFilters || {});
  const { loading, error, data, meta, reload } = useLoad(() => cfg.list(filters), [JSON.stringify(filters)]);
  const [editing, setEditing] = useState(null); // 'new' | row
  const [viewing, setViewing] = useState(null);
  const act = useAction();
  const idOf = cfg.idOf || ((r) => r.id);

  const remove = async (row) => {
    if (!confirm(`Delete ${cfg.noun || 'this record'} ${idOf(row)}? This cannot be undone.`)) return;
    if (await act.run(() => cfg.remove(row), 'Deleted.')) reload();
  };

  return (
    <div>
      <PageHead title={cfg.title}>
        {cfg.headExtra?.(reload)}
        {cfg.create && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing('new')}>
            + New
          </button>
        )}
        <button type="button" className="btn btn-ghost btn-sm" onClick={reload}>
          Refresh
        </button>
      </PageHead>
      {cfg.filters && <Filters fields={cfg.filters} value={filters} onChange={(f) => setFilters(cfg.pager ? { ...f, page: 1 } : f)} />}
      <Status loading={loading} error={error || act.error} msg={act.msg} />
      {!loading && !error && (
        <>
          <DataTable
            data={data}
            prefer={cfg.prefer}
            onOpen={setViewing}
            actions={(row) => (
              <>
                {cfg.update && (
                  <button type="button" className={s.linkBtn} onClick={() => setEditing(row)}>
                    Edit
                  </button>
                )}
                {cfg.rowActions?.(row, reload)}
                {cfg.remove && (
                  <button type="button" className={`${s.linkBtn} ${s.danger}`} onClick={() => remove(row)} disabled={act.busy}>
                    Delete
                  </button>
                )}
              </>
            )}
          />
          {meta && <p className={s.meta}>meta: {JSON.stringify(meta)}</p>}
          {cfg.pager && <Pager filters={filters} setFilters={setFilters} meta={meta} count={asList(data).length} />}
        </>
      )}
      {viewing && (
        <Drawer title={`${cfg.noun || 'Record'} ${idOf(viewing) ?? ''}`} onClose={() => setViewing(null)}>
          {cfg.detail ? cfg.detail(viewing, reload) : <JsonView value={viewing} />}
        </Drawer>
      )}
      {editing && (
        <Drawer title={editing === 'new' ? `New ${cfg.noun || 'record'}` : `Edit ${cfg.noun || 'record'} ${idOf(editing)}`} onClose={() => setEditing(null)}>
          <RecordForm
            fields={editing === 'new' ? cfg.createFields || cfg.fields : cfg.fields}
            record={editing === 'new' ? null : editing}
            onlyChanged={editing !== 'new' && cfg.editFieldsOnlyChanged !== false}
            submitLabel={editing === 'new' ? 'Create' : 'Save changes'}
            onSubmit={async (body, files) => {
              const res = editing === 'new' ? await cfg.create(body, files) : await cfg.update(editing, body, files);
              reload();
              return res;
            }}
          />
        </Drawer>
      )}
    </div>
  );
}

export function Pager({ filters, setFilters, meta, count }) {
  const page = Number(filters.page || 1);
  const limit = Number(filters.limit || meta?.limit || 20);
  const total = meta?.total ?? meta?.count;
  const hasNext = total !== undefined ? page * limit < Number(total) : count >= limit;
  return (
    <div className={s.pager}>
      <button type="button" className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setFilters({ ...filters, page: page - 1 })}>
        ← Prev
      </button>
      <span>
        Page {page}
        {total !== undefined && ` · ${total} total`}
      </span>
      <button type="button" className="btn btn-ghost btn-sm" disabled={!hasNext} onClick={() => setFilters({ ...filters, page: page + 1 })}>
        Next →
      </button>
    </div>
  );
}

/** Small inline form inside a drawer for one action (status change, refund…). */
export function ActionForm({ title, fields, submitLabel, onSubmit, record }) {
  return (
    <section className={s.actionBox}>
      <h3>{title}</h3>
      <RecordForm fields={fields} record={record} submitLabel={submitLabel} onSubmit={onSubmit} />
    </section>
  );
}

/** Triggers a browser download of text content. */
export function downloadText(text, filename, type = 'text/csv;charset=utf-8') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const opt = (...vals) => ['', ...vals];
