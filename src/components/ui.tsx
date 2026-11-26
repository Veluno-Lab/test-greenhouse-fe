import { CSSProperties, KeyboardEvent, ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, fileUrl, upload } from '../api/client';
import { dt, num } from '../lib/format';
import type { Tone } from '../lib/status';
import { IconName, ICONS } from './icons';
import { toast, toasts } from './toast';

export type { IconName };
export function Icon({ n, size, sw = 1.8, color, style }: { n: IconName | string; size?: number; sw?: number; color?: string; style?: CSSProperties }) {
  return <span className="i" style={{ ...(size ? { width: size, height: size } : {}), color, ...style }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden dangerouslySetInnerHTML={{ __html: ICONS[n as IconName] ?? '' }} /></span>;
}
export const Logo = ({ size = 28 }: { size?: number }) => <img src="/logo-mark.png" width={size} height={size} alt="GREEN HOUSE" style={{ objectFit: 'contain' }} />;

/* ---- nút, chip ---- */
export function Btn({ kind = 's', icon, children, sm, lg, block, busy, ...p }: { kind?: 'p' | 's' | 'g' | 'd' | 'w'; icon?: IconName; sm?: boolean; lg?: boolean; block?: boolean; busy?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...p} disabled={p.disabled || busy} className={`btn btn-${kind}${sm ? ' btn-sm' : ''}${lg ? ' btn-lg' : ''}${block ? ' btn-block' : ''}`}>{icon && <Icon n={icon} />}{children}</button>;
}
export const Chip = ({ tone = 'neu', icon, children, style }: { tone?: Tone; icon?: IconName; children: ReactNode; style?: CSSProperties }) => <span className={`chip c-${tone}`} style={style}>{icon && <Icon n={icon} />}{children}</span>;
export const St = ({ m, v }: { m: Record<string, [string, Tone]>; v?: string }) => (v ? <Chip tone={m[v]?.[1] ?? 'neu'}>{m[v]?.[0] ?? v}</Chip> : null);
export const Alert = ({ tone = 'info', icon, children }: { tone?: 'ok' | 'warn' | 'bad' | 'info'; icon?: IconName; children: ReactNode }) => <div className={`al al-${tone}`}><Icon n={icon ?? (tone === 'ok' ? 'checkCircle' : tone === 'info' ? 'info' : 'alert')} /><div style={{ minWidth: 0 }}>{children}</div></div>;

/* ---- khung trang ---- */
export function Page({ crumb, title, acts, children }: { crumb?: ReactNode[]; title: ReactNode; acts?: ReactNode; children: ReactNode }) {
  useEffect(() => { document.title = typeof title === 'string' ? `${title} · GREEN HOUSE` : 'GREEN HOUSE ERP'; }, [title]);
  return <><div className="ph"><div>{crumb && <div className="crumb">{crumb.map((c, i) => <span key={i} className="row gap6">{i > 0 && <Icon n="chevR" />}{c}</span>)}</div>}<h1>{title}</h1></div>{acts && <div className="acts noprint">{acts}</div>}</div><div className="stack">{children}</div></>;
}
export function Card({ title, extra, children, pad = true, style, className = '' }: { title?: ReactNode; extra?: ReactNode; children?: ReactNode; pad?: boolean; style?: CSSProperties; className?: string }) {
  return <div className={`card ${className}`} style={style}>{title !== undefined && <div className="card-h" style={{ gap: 10, flexWrap: 'wrap' }}><h3>{title}</h3>{extra}</div>}{pad ? <div className="card-b">{children}</div> : children}</div>;
}
export function Kpi({ label, value, unit, sub, tone, icon, color, to, onClick }: { label: ReactNode; value: ReactNode; unit?: ReactNode; sub?: ReactNode; tone?: 'up' | 'down' | 'muted'; icon?: IconName; color?: 'g' | 's' | 'b' | 'i2' | 'w2'; to?: string; onClick?: () => void }) {
  const body = <><div className="lbl">{icon && <span className={`ico ${color ?? 'g'}`}><Icon n={icon} /></span>}{label}</div><div className="val num" style={color === 'b' && value !== '0' ? { color: 'var(--bad)' } : undefined}>{value}{unit && <small>{unit}</small>}</div>{sub && <div className={`delta ${tone ?? 'muted'}`}>{sub}</div>}</>;
  return to ? <Link className="card kpi" to={to}>{body}</Link> : onClick ? <button className="card kpi" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={onClick}>{body}</button> : <div className="card kpi">{body}</div>;
}
export const Empty = ({ icon = 'box', children }: { icon?: IconName; children: ReactNode }) => <div className="empty"><Icon n={icon} />{children}</div>;
export const Loading = ({ rows = 5 }: { rows?: number }) => <div style={{ padding: 18, display: 'grid', gap: 14 }}>{Array.from({ length: rows }, (_, i) => <div key={i} className="skel" style={{ width: `${95 - ((i * 13) % 40)}%` }} />)}</div>;
export const ErrorBox = ({ error, retry }: { error: unknown; retry?: () => void }) => <div className="empty"><Icon n="alert" color="var(--bad)" /><div>{error instanceof Error ? error.message : 'Không tải được dữ liệu'}</div>{retry && <Btn sm icon="refresh" onClick={retry}>Thử lại</Btn>}</div>;
/** Trạng thái tải / lỗi dùng chung cho khối dữ liệu. */
export function Q<T>({ q, children, rows }: { q: { data?: T; isLoading: boolean; error: ApiError | null; refetch: () => unknown }; children: (d: T) => ReactNode; rows?: number }) {
  if (q.error && q.data === undefined) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (q.data === undefined) return <Loading rows={rows} />;
  return <>{children(q.data)}</>;
}
export interface Col<T> { h: ReactNode; cell: (r: T, i: number) => ReactNode; r?: boolean; c?: boolean; wrap?: boolean; w?: number; foot?: ReactNode }
export function Table<T>({ cols, rows, q, onRow, sel, empty = 'Chưa có dữ liệu', emptyIcon, cmp, keyOf }: { cols: Col<T>[]; rows?: T[]; q?: { isLoading: boolean; error: ApiError | null; refetch: () => unknown }; onRow?: (r: T) => void; sel?: (r: T) => boolean; empty?: ReactNode; emptyIcon?: IconName; cmp?: boolean; keyOf?: (r: T, i: number) => string | number }) {
  if (q?.error && !rows) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!rows) return <Loading />;
  if (!rows.length) return <Empty icon={emptyIcon}>{empty}</Empty>;
  const cls = (c: Col<T>) => [c.r && 'r num', c.c && 'c', c.wrap && 'wrap'].filter(Boolean).join(' ');
  return <div className="tw"><table className={`t${cmp ? ' cmp' : ''}`}><thead><tr>{cols.map((c, i) => <th key={i} className={cls(c)} style={{ width: c.w }}>{c.h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={keyOf ? keyOf(r, i) : (r as { _id?: string })._id ?? i} className={`${onRow ? 'clk ' : ''}${sel?.(r) ? 'sel' : ''}`} onClick={onRow ? () => onRow(r) : undefined}>{cols.map((c, j) => <td key={j} className={cls(c)}>{c.cell(r, i)}</td>)}</tr>)}</tbody>
    {cols.some((c) => c.foot !== undefined) && <tfoot><tr>{cols.map((c, i) => <td key={i} className={cls(c)}>{c.foot}</td>)}</tr></tfoot>}</table></div>;
}
export function Pager({ page, limit, total, onPage }: { page: number; limit: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (total <= limit && page === 1) return total ? <div className="pg"><span>{num(total)} dòng</span></div> : null;
  return <div className="pg"><span>Trang {page}/{pages} · {num(total)} dòng</span><div className="pgs"><button disabled={page <= 1} onClick={() => onPage(page - 1)}>‹</button><button disabled={page >= pages} onClick={() => onPage(page + 1)}>›</button></div></div>;
}
export function Tabs<K extends string>({ tabs, value, onChange }: { tabs: { k: K; label: ReactNode; n?: number | null }[]; value: K; onChange: (k: K) => void }) {
  return <div className="tabs noprint" role="tablist">{tabs.map((t) => <button key={t.k} role="tab" aria-selected={t.k === value} className={`tb${t.k === value ? ' on' : ''}`} onClick={() => onChange(t.k)}>{t.label}{t.n !== undefined && t.n !== null && <span className="n">{t.n}</span>}</button>)}</div>;
}
export const Seg = <K extends string>({ opts, value, onChange }: { opts: [K, ReactNode][]; value: K; onChange: (k: K) => void }) => <div className="seg">{opts.map(([k, l]) => <button key={k} className={k === value ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}</div>;
export function Steps({ steps }: { steps: { label: ReactNode; sub?: ReactNode; s: 'done' | 'cur' | 'bad' | '' }[] }) {
  return <div className="steps">{steps.map((x, i) => <div key={i} className={`st ${x.s}`}><span className="n">{x.s === 'done' ? <Icon n="check" sw={3} size={14} /> : x.s === 'bad' ? '!' : i + 1}</span>{x.label}{x.sub && <span className="xs muted">{x.sub}</span>}</div>)}</div>;
}
export function Timeline({ items }: { items: { icon?: IconName; tone?: '' | 'w' | 'b' | 'n'; text: ReactNode; at?: string; note?: ReactNode }[] }) {
  if (!items.length) return <div className="muted sm">Chưa có lịch sử</div>;
  return <div className="tl">{items.map((e, i) => <div key={i} className="e"><span className={`d ${e.tone ?? ''}`}><Icon n={e.icon ?? 'check'} /></span><div className="sm" style={{ minWidth: 0 }}>{e.text}{e.at && <div className="xs muted">{dt(e.at)}</div>}{e.note && <div className="xs" style={{ marginTop: 2, color: 'var(--ink2)' }}>“{e.note}”</div>}</div></div>)}</div>;
}
export const KV = ({ rows, cols }: { rows: [ReactNode, ReactNode][]; cols?: string }) => <div className="kv" style={cols ? { gridTemplateColumns: cols } : undefined}>{rows.map(([k, v], i) => [<span key={`k${i}`}>{k}</span>, <span key={`v${i}`} style={cols ? { textAlign: 'right' } : undefined}>{v}</span>])}</div>;
export const Bar = ({ parts, h = 8 }: { parts: [number, string][]; h?: number }) => <div className="bar" style={{ height: h }}>{parts.map(([w, c], i) => <span key={i} style={{ width: `${Math.max(0, Math.min(100, w))}%`, background: c }} />)}</div>;
export const Person = ({ name, sub }: { name?: string; sub?: ReactNode }) => <div className="row gap8"><span className="mini-av" style={{ background: 'var(--g600)' }}>{(name ?? '').split(' ').slice(-2).map((x) => x[0]).join('')}</span><div><div className="sb">{name}</div>{sub && <div className="xs muted">{sub}</div>}</div></div>;

/* ---- modal ---- */
export function Modal({ title, onClose, children, foot, size = '' }: { title: ReactNode; onClose: () => void; children: ReactNode; foot?: ReactNode; size?: '' | 'lg' | 'xl' }) {
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => { const k = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && close.current(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  return <div className="mbg open noprint" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className={`mdl ${size}`} role="dialog" aria-modal="true"><div className="mdl-h"><h3>{title}</h3><button onClick={onClose} aria-label="Đóng"><Icon n="xCircle" color="var(--ink3)" /></button></div><div className="mdl-b">{children}</div>{foot && <div className="mdl-f">{foot}</div>}</div></div>;
}
/** Hộp thoại hỏi lý do / xác nhận. */
export function Ask({ title, text, label, required, danger, ok = 'Xác nhận', busy, onOk, onClose, children }: { title: string; text?: ReactNode; label?: string; required?: boolean; danger?: boolean; ok?: string; busy?: boolean; onOk: (v: string) => void; onClose: () => void; children?: ReactNode }) {
  const [v, setV] = useState('');
  return <Modal title={title} onClose={onClose} foot={<><Btn onClick={onClose}>Đóng</Btn><Btn kind={danger ? 'd' : 'p'} busy={busy} disabled={required && !v.trim()} onClick={() => onOk(v.trim())}>{ok}</Btn></>}><div className="col gap12">{text && <div>{text}</div>}{children}{label && <Field label={label} req={required}><Area value={v} onChange={setV} autoFocus /></Field>}</div></Modal>;
}

/* ---- form ---- */
export function Field({ label, req, hint, err, full, children }: { label: ReactNode; req?: boolean; hint?: ReactNode; err?: string; full?: boolean; children: ReactNode }) {
  return <div className={`fl${full ? ' full' : ''}`}><label>{label} {req && <span className="req">*</span>}</label>{children}{err ? <span className="hint err">{err}</span> : hint && <span className="hint">{hint}</span>}</div>;
}
type InpP = { value?: string | number | null; onChange: (v: string) => void; err?: boolean; sm?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>;
export const Inp = ({ value, onChange, err, sm, ...p }: InpP) => <input {...p} className={`inp${err ? ' err' : ''}${sm ? ' sm' : ''}`} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
export const Area = ({ value, onChange, ...p }: { value?: string; onChange: (v: string) => void } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value'>) => <textarea rows={3} {...p} className="ta" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
export function Sel({ value, onChange, opts, ph, sm, ...p }: { value?: string | null; onChange: (v: string) => void; opts: [string, ReactNode][]; ph?: string; sm?: boolean } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value'>) {
  return <select {...p} className={`inp${sm ? ' sm' : ''}`} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{ph !== undefined && <option value="">{ph}</option>}{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;
}
/** Bộ lọc kiểu .sel-in */
export const Filter = ({ value, onChange, opts, ph }: { value: string; onChange: (v: string) => void; opts: [string, string][]; ph: string }) => <select className="sel-in" value={value} onChange={(e) => onChange(e.target.value)}><option value="">{ph}</option>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;
export function Search({ value, onChange, ph = 'Tìm kiếm…' }: { value: string; onChange: (v: string) => void; ph?: string }) {
  const [v, setV] = useState(value), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } const t = setTimeout(() => onChange(v), 350); return () => clearTimeout(t); /* eslint-disable-next-line */ }, [v]);
  return <span className="sel-in" style={{ minWidth: 220 }}><Icon n="search" /><input style={{ border: 0, outline: 0, font: 'inherit', flex: 1, minWidth: 0 }} placeholder={ph} value={v} onChange={(e) => setV(e.target.value)} /></span>;
}
/** Ô số định dạng Việt Nam (1.250.000 / 27,475). */
export function NumInp({ value, onChange, dec = 0, suf, err, sm, disabled, style, ph }: { value?: number | null; onChange: (v: number | undefined) => void; dec?: number; suf?: string; err?: boolean; sm?: boolean; disabled?: boolean; style?: CSSProperties; ph?: string }) {
  const fmt = (n?: number | null) => (n === undefined || n === null || Number.isNaN(n) ? '' : num(n, dec));
  const [txt, setTxt] = useState<string | null>(null);
  const parse = (s: string) => { const c = s.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, ''); if (c === '' || c === '-') return undefined; const n = Number(c); return Number.isNaN(n) ? undefined : Math.round(n * 10 ** dec) / 10 ** dec; };
  const live = (s: string) => { if (dec) return s; const n = parse(s); return n === undefined ? '' : num(n, 0); };
  return <div className={suf ? 'sufbox' : undefined} style={style}><input className={`inp num${err ? ' err' : ''}${sm ? ' sm' : ''}`} inputMode="decimal" disabled={disabled} placeholder={ph} value={txt ?? fmt(value)} onFocus={(e) => { setTxt(fmt(value)); const el = e.target; requestAnimationFrame(() => el.select()); }} onBlur={() => setTxt(null)} onChange={(e) => { setTxt(live(e.target.value)); onChange(parse(e.target.value)); }} />{suf && <span className="suf">{suf}</span>}</div>;
}
export const Check = ({ on, onChange, children, disabled }: { on: boolean; onChange: (v: boolean) => void; children?: ReactNode; disabled?: boolean }) => <button type="button" className="ckl" disabled={disabled} role="checkbox" aria-checked={on} onClick={(e) => { e.stopPropagation(); onChange(!on); }}><span className={`check${on ? ' on' : ''}`}>{on && <Icon n="check" sw={3} />}</span>{children}</button>;
export const Switch = ({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) => <button type="button" role="switch" aria-checked={on} className={`switch${on ? ' on' : ''}`} onClick={() => onChange(!on)} />;
export const Radio = ({ on, onClick, title, sub, disabled }: { on: boolean; onClick: () => void; title: ReactNode; sub?: ReactNode; disabled?: boolean }) => <button type="button" disabled={disabled} className={`radio${on ? ' on' : ''}`} style={disabled ? { opacity: 0.5 } : undefined} onClick={onClick}><span className="o" /><div><b>{title}</b>{sub && <div className="xs muted">{sub}</div>}</div></button>;
export function useForm<T extends object>(init: T) {
  const [v, setV] = useState<T>(init);
  const set = <K extends keyof T>(k: K, x: T[K]) => setV((o) => ({ ...o, [k]: x }));
  return { v, set, setV, bind: <K extends keyof T>(k: K) => ({ value: v[k] as any, onChange: (x: any) => set(k, x) }) };
}
export const onEnter = (f: () => void) => (e: KeyboardEvent) => { if (e.key === 'Enter') f(); };

/* ---- tệp ---- */
function Thumb({ id, onRemove }: { id: string; onRemove?: () => void }) {
  const [f, setF] = useState<{ url: string; mime: string } | null>(null), [bad, setBad] = useState(false);
  useEffect(() => { let u = ''; let dead = false; fileUrl(id).then((x) => { u = x.url; if (dead) URL.revokeObjectURL(u); else setF(x); }).catch(() => setBad(true)); return () => { dead = true; if (u) URL.revokeObjectURL(u); }; }, [id]);
  return <div className="thumb" role="button" tabIndex={0} onClick={() => f && window.open(f.url, '_blank')}>{bad ? 'Lỗi' : !f ? '…' : f.mime.startsWith('image/') ? <img src={f.url} alt="" /> : <Icon n="file" />}{onRemove && <button className="x" type="button" onClick={(e) => { e.stopPropagation(); onRemove(); }}>×</button>}</div>;
}
export const Files = ({ ids }: { ids?: string[] }) => (ids?.length ? <div className="thumbs">{ids.map((i) => <Thumb key={i} id={i} />)}</div> : <span className="muted sm">Không có tệp</span>);
export function Uploader({ value, onChange, max = 10, label = 'Thêm ảnh / tệp' }: { value: string[]; onChange: (v: string[]) => void; max?: number; label?: string }) {
  const [busy, setBusy] = useState(false), ref = useRef<HTMLInputElement>(null);
  const pick = async (fs: FileList | null) => {
    if (!fs?.length) return;
    setBusy(true);
    const out = [...value];
    for (const f of [...fs].slice(0, max - value.length)) {
      if (f.size > 8 * 1024 * 1024) { toast(`${f.name} vượt 8 MB`, true); continue; }
      try { out.push((await upload(f))._id); } catch (e) { toast((e as Error).message, true); }
    }
    onChange(out); setBusy(false);
    if (ref.current) ref.current.value = '';
  };
  return <div className="col gap8"><div className="thumbs">{value.map((id) => <Thumb key={id} id={id} onRemove={() => onChange(value.filter((x) => x !== id))} />)}</div>{value.length < max && <><input ref={ref} type="file" hidden multiple accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => void pick(e.target.files)} /><Btn sm icon="camera" busy={busy} onClick={() => ref.current?.click()} style={{ alignSelf: 'flex-start' }}>{busy ? 'Đang tải…' : label}</Btn></>}</div>;
}
export function Toasts() {
  const list = useSyncExternalStore(toasts.sub, toasts.get);
  return <div className="toasts" aria-live="polite">{list.map((t) => <div key={t.id} className={`toast${t.err ? ' err' : ''}`}><Icon n={t.err ? 'xCircle' : 'checkCircle'} />{t.text}</div>)}</div>;
}
export const Dl = ({ onClick, children }: { onClick: () => Promise<unknown>; children: ReactNode }) => { const [b, setB] = useState(false); return <Btn icon="download" busy={b} onClick={() => { setB(true); onClick().catch((e: Error) => toast(e.message, true)).finally(() => setB(false)); }}>{children}</Btn>; };
