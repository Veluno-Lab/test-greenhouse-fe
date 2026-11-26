import { ReactNode, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { get, post, qs } from '../api/client';
import { useAct, useGet } from '../api/hooks';
import { useSession } from '../api/session';
import { colorOf, dt, initials } from '../lib/format';
import { navFor } from '../lib/nav';
import { setTheme, THEME_DOT, THEME_LABEL, THEMES, useTheme } from '../lib/theme';
import { Icon, IconName, Logo, Toasts } from './ui';

type Hit = { to: string; icon: IconName; a: string; b?: string };
function GlobalSearch() {
  const { can } = useSession(), [v, setV] = useState(''), [hits, setHits] = useState<Hit[] | null>(null), ref = useRef<HTMLInputElement>(null), nav = useNavigate();
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ref.current?.focus(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  useEffect(() => {
    const q = v.trim();
    if (q.length < 2) { setHits(null); return; }
    let dead = false;
    const t = setTimeout(async () => {
      const safe = (p: Promise<any>) => p.catch(() => null);
      const [o, d, p, m] = await Promise.all([
        can('order.read') ? safe(get(`/orders${qs({ q, limit: 5 })}`)) : null, can('dealer.read') ? safe(get(`/dealers${qs({ q, limit: 4 })}`)) : null,
        can('product.read') ? safe(get(`/products${qs({ q })}`)) : null, can('mfg.read') ? safe(get(`/production/orders${qs({ q, limit: 4 })}`)) : null,
      ]);
      if (dead) return;
      setHits([
        ...(o?.items ?? []).map((x: any) => ({ to: `/orders/${x._id}`, icon: 'orders', a: x.code, b: x.dealerId?.name })), ...(d?.items ?? []).map((x: any) => ({ to: `/dealers?id=${x._id}`, icon: 'store', a: x.name, b: x.code })),
        ...(p ?? []).slice(0, 4).map((x: any) => ({ to: can('order.receive') ? '/catalog' : `/products?q=${x.code}`, icon: 'box', a: x.name, b: x.code })), ...(m?.items ?? []).map((x: any) => ({ to: `/production/${x._id}`, icon: 'clipboard', a: x.code, b: x.productName })),
      ] as Hit[]);
    }, 300);
    return () => { dead = true; clearTimeout(t); };
  }, [v, can]);
  const close = () => { setV(''); setHits(null); };
  return <div className="search"><Icon n="search" /><input ref={ref} value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') close(); if (e.key === 'Enter' && hits?.[0]) { nav(hits[0].to); close(); } }} onBlur={() => setTimeout(() => setHits(null), 200)} placeholder="Tìm đơn hàng, đại lý, sản phẩm, lệnh SX…" aria-label="Tìm kiếm" /><span className="kbd">Ctrl K</span>
    {hits && <div className="pop">{hits.length ? hits.map((h, i) => <Link key={i} className="it" to={h.to} onMouseDown={(e) => e.preventDefault()} onClick={close}><Icon n={h.icon} color="var(--g600)" /><b>{h.a}</b><span className="muted sm">{h.b}</span></Link>) : <div className="it muted">Không tìm thấy kết quả</div>}</div>}</div>;
}
function Bell() {
  const [open, setOpen] = useState(false), nav = useNavigate(), { run } = useAct(), ref = useRef<HTMLDivElement>(null);
  const un = useGet<{ unread: number }>('/notifications/unread', { refetchInterval: 30_000 }), list = useGet(open ? '/notifications?limit=12' : null);
  useEffect(() => { const f = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, []);
  const n = un.data?.unread ?? 0;
  return <div ref={ref} style={{ position: 'relative' }}><button className="tbtn" aria-label="Thông báo" onClick={() => setOpen(!open)}><Icon n="bell" />{n > 0 && <span className="badge">{n > 99 ? '99+' : n}</span>}</button>
    {open && <div className="pop r"><div className="row sp" style={{ padding: '6px 10px' }}><b>Thông báo</b><button className="lnk" onClick={() => run(() => post('/notifications/read-all'))}>Đọc tất cả</button></div>
      {(list.data?.items ?? []).map((x: any) => <button key={x._id} className="litem" style={{ borderRadius: 8 }} onClick={() => { if (!x.read) void run(() => post(`/notifications/${x._id}/read`)); setOpen(false); if (x.link) nav(x.link); }}><span className={`ico${x.read ? '' : ' unread'}`}><Icon n="bell" size={17} /></span><div style={{ minWidth: 0 }}><div className={x.read ? 'sm' : 'sm b'}>{x.title}</div><div className="xs muted">{dt(x.createdAt)}</div></div></button>)}
      {list.data && !list.data.items.length && <div className="it muted">Chưa có thông báo</div>}
      <Link className="it lnk" style={{ justifyContent: 'center' }} to="/notifications" onClick={() => setOpen(false)}>Xem tất cả</Link></div>}</div>;
}
function ThemeButton() {
  const theme = useTheme(), [open, setOpen] = useState(false), ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const f = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, []);
  return <div ref={ref} style={{ position: 'relative' }}><button className="tbtn themebtn" aria-label="Đổi giao diện" title="Đổi giao diện" aria-expanded={open} onClick={() => setOpen(!open)}><Icon n="palette" /></button>
    {open && <div className="pop r" style={{ width: 250 }}>{THEMES.map((t) => <button key={t} className="it" style={MENU_BTN} onClick={() => { setTheme(t); setOpen(false); }}><span className="dot" style={{ width: 14, height: 14, background: THEME_DOT[t] }} /><span className="grow" style={{ textAlign: 'left' }}>{THEME_LABEL[t]}</span>{theme === t && <Icon n="check" size={16} />}</button>)}</div>}</div>;
}
const MENU_BTN = { border: 0, background: 'none', width: '100%' } as const;
export default function Layout({ children }: { children: ReactNode }) {
  const { user, can, logout } = useSession(), theme = useTheme(), [open, setOpen] = useState(false), [menu, setMenu] = useState(false), loc = useLocation(), box = useRef<HTMLDivElement>(null);
  const ap = useGet<{ count: number }>(can('approval.read') ? '/approvals/inbox-count' : null, { refetchInterval: 60_000 }), pay = useGet(can('payment.confirm') ? '/payments?status=CHO_XAC_NHAN&limit=1' : null, { refetchInterval: 60_000 }), cart = useGet(can('order.receive') ? '/cart' : null);
  useEffect(() => { setOpen(false); setMenu(false); window.scrollTo(0, 0); }, [loc.pathname]);
  useEffect(() => { const f = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setMenu(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, []);
  const groups = navFor(user!.roles), counts: Record<string, number> = { approvals: ap.data?.count ?? 0, payments: pay.data?.total ?? 0 }, all = groups.flatMap((g) => g[1]);
  const active = all.filter((i) => loc.pathname === i.to || loc.pathname.startsWith(`${i.to}/`)).sort((a, b) => b.to.length - a.to.length)[0]?.to;
  const tabs = all.slice(0, 4);
  return <div className="w">
    {open && <button className="scrim" aria-label="Đóng menu" onClick={() => setOpen(false)} />}
    <aside className={`side${open ? ' open' : ''}`}>
      <Link to="/" className="brand"><div className="logo"><Logo size={32} /></div><div><b>GREEN HOUSE</b><span>Hệ thống quản trị ERP</span></div></Link>
      {groups.map(([g, items]) => <nav key={g} aria-label={g}><div className="navg">{g}</div>{items.map((i) => { const n = i.count ? counts[i.count] : i.to === '/cart' ? cart.data?.items?.length ?? 0 : 0; return <NavLink key={i.to} to={i.to} className={`nav${active === i.to ? ' on' : ''}`}><Icon n={i.icon} />{i.label}{n > 0 && <span className={`cnt${i.count ? ' hot' : ''}`}>{n}</span>}</NavLink>; })}</nav>)}
      <div className="foot"><Link to="/notifications" className="nav"><Icon n="bell" />Thông báo</Link><button className="nav" onClick={() => void logout()}><Icon n="logout" />Đăng xuất</button></div>
    </aside>
    <div className="mainw">
      <header className="top"><button className="tbtn hamb" aria-label="Menu" onClick={() => setOpen(true)}><Icon n="sliders" /></button><GlobalSearch /><div style={{ flex: 1 }} /><ThemeButton /><Bell />
        <div ref={box} style={{ position: 'relative' }}><button className="userbox" onClick={() => setMenu(!menu)}><span className="avatar" style={{ background: colorOf(user!.name) }}>{initials(user!.name)}</span><span className="nm"><span className="sb" style={{ fontSize: 13.5, display: 'block' }}>{user!.name}</span><span className="xs muted">{user!.roleNames.join(' · ')}</span></span><Icon n="chevD" size={16} color="var(--ink3)" /></button>
          {menu && <div className="pop r" style={{ width: 220 }}><Link className="it" to="/change-password"><Icon n="lock" />Đổi mật khẩu</Link>{THEMES.map((t) => <button key={t} className="it" style={MENU_BTN} onClick={() => setTheme(t)}><span className="dot" style={{ width: 12, height: 12, background: THEME_DOT[t] }} /><span className="grow" style={{ textAlign: 'left' }}>{THEME_LABEL[t]}</span>{theme === t && <Icon n="check" size={16} />}</button>)}<button className="it" style={{ border: 0, background: 'none', width: '100%' }} onClick={() => void logout()}><Icon n="logout" />Đăng xuất</button></div>}</div>
      </header>
      <main className="content">{children}</main>
    </div>
    <nav className="mtabs">{tabs.map((i) => <Link key={i.to} to={i.to} className={active === i.to ? 'on' : ''}><Icon n={i.icon} />{i.label.split(' ').slice(0, 2).join(' ')}</Link>)}<button onClick={() => setOpen(true)}><Icon n="grid" />Thêm</button></nav>
    <Toasts />
  </div>;
}
