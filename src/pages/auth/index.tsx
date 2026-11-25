import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { post } from '../../api/client';
import { useSession } from '../../api/session';
import { Alert, Btn, Card, Field, Icon, Inp, Logo, Page } from '../../components/ui';
import { toast } from '../../components/toast';

function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return <div className="login"><div className="l"><div className="row gap12"><div style={{ width: 52, height: 52, borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Logo size={38} /></div><div><div style={{ font: '800 22px BVP', letterSpacing: 0.5 }}>GREEN HOUSE</div><div style={{ fontSize: 13, opacity: 0.8 }}>Vật liệu đúng. Giải pháp phù hợp.</div></div></div>
    <div style={{ marginTop: 'auto' }}><div style={{ font: '700 38px/1.25 BVP', maxWidth: 560 }}>Hệ thống quản trị ERP</div><div style={{ fontSize: 15, opacity: 0.85, marginTop: 12, maxWidth: 540, lineHeight: 1.6 }}>Bán hàng – công nợ – kho – sản xuất – chất lượng trên một hệ thống, phê duyệt minh bạch theo đúng thẩm quyền.</div>
      {([['orders', 'Đơn hàng & đại lý', 'Đặt hàng, duyệt hạn mức, giao nhiều đợt, công nợ theo từng đơn'], ['factory', 'Kế hoạch & sản xuất', 'Kế hoạch tuần, lệnh sản xuất, cân từng mẻ, KCS và truy vết lô'], ['shield', 'Phê duyệt tập trung', 'Công thức, kế hoạch, mua hàng, hạn mức theo phân quyền vai trò']] as const).map(([i, a, b]) => <div key={a} className="feat"><span className="ic"><Icon n={i} size={22} /></span><div><b>{a}</b><div style={{ opacity: 0.75, fontSize: 13.5, marginTop: 2 }}>{b}</div></div></div>)}</div></div>
    <div className="r"><div style={{ width: 420, maxWidth: '100%' }}><div style={{ font: '700 28px BVP' }}>{title}</div><div className="muted" style={{ margin: '6px 0 26px', fontSize: 14.5 }}>{sub}</div>{children}<div className="xs muted" style={{ marginTop: 40, textAlign: 'center' }}>© {new Date().getFullYear()} Công ty Cổ phần Vật liệu Xây dựng GREEN HOUSE</div></div></div></div>;
}
function useSubmit() {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  return { busy, err, go: (f: () => Promise<unknown>) => async (e: FormEvent) => { e.preventDefault(); setBusy(true); setErr(''); try { await f(); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); } } };
}
export function Login() {
  const { login } = useSession(), [u, setU] = useState(''), [p, setP] = useState(''), [show, setShow] = useState(false), s = useSubmit();
  return <Shell title="Đăng nhập hệ thống" sub="Dành cho nhân sự GreenHouse và đại lý."><form onSubmit={s.go(() => login(u, p))}>
    <div className="field"><label htmlFor="u">Tên đăng nhập hoặc email</label><div className="input"><Icon n="user" /><input id="u" autoFocus autoComplete="username" value={u} onChange={(e) => setU(e.target.value)} /></div></div>
    <div className="field" style={{ marginTop: 18 }}><label htmlFor="p">Mật khẩu</label><div className="input"><Icon n="lock" /><input id="p" type={show ? 'text' : 'password'} autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} /><button type="button" style={{ border: 0, background: 'none', cursor: 'pointer', display: 'flex' }} aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} onClick={() => setShow(!show)}><Icon n={show ? 'eyeOff' : 'eye'} /></button></div></div>
    <div className="row" style={{ margin: '18px 0', justifyContent: 'flex-end' }}><Link className="sb" style={{ textDecoration: 'none', fontSize: 14 }} to="/forgot-password">Quên mật khẩu?</Link></div>
    {s.err && <div style={{ marginBottom: 14 }}><Alert tone="bad">{s.err}</Alert></div>}
    <Btn kind="p" lg block type="submit" busy={s.busy} disabled={!u || !p}>Đăng nhập <Icon n="arrowR" /></Btn>
    <div className="card" style={{ marginTop: 22, padding: '12px 14px', background: 'var(--g50)', borderColor: 'var(--g200)', boxShadow: 'none' }}><div className="row gap10"><Icon n="shield" color="var(--g700)" /><span className="sm" style={{ color: 'var(--g900)' }}>Phân quyền theo vai trò. Tài khoản tạm khóa 15 phút khi nhập sai 5 lần.</span></div></div>
  </form></Shell>;
}
export function ForgotPassword() {
  const [e, setE] = useState(''), [msg, setMsg] = useState(''), s = useSubmit();
  return <Shell title="Quên mật khẩu" sub="Nhập email đã đăng ký để nhận liên kết đặt lại."><form onSubmit={s.go(async () => setMsg((await post('/auth/forgot-password', { email: e })).message))}>
    <div className="field"><label>Email</label><div className="input"><Icon n="mail" /><input type="email" value={e} onChange={(x) => setE(x.target.value)} /></div></div><div style={{ margin: '16px 0' }}>{msg ? <Alert tone="ok">{msg}</Alert> : s.err ? <Alert tone="bad">{s.err}</Alert> : <Alert>Tài khoản không có email: liên hệ nhân viên kinh doanh phụ trách hoặc Quản trị để được cấp lại mật khẩu.</Alert>}</div>
    <Btn kind="p" lg block type="submit" busy={s.busy} disabled={!e}>Gửi yêu cầu</Btn><div style={{ textAlign: 'center', marginTop: 16 }}><Link className="sb" to="/login">Về đăng nhập</Link></div></form></Shell>;
}
export function ResetPassword() {
  const [sp] = useSearchParams(), [p, setP] = useState(''), s = useSubmit(), nav = useNavigate();
  return <Shell title="Đặt lại mật khẩu" sub="Tối thiểu 8 ký tự, gồm chữ và số."><form onSubmit={s.go(async () => { await post('/auth/reset-password', { token: sp.get('token') ?? '', newPassword: p }); toast('Đã đặt lại mật khẩu'); nav('/login'); })}><div className="field"><label>Mật khẩu mới</label><div className="input"><Icon n="lock" /><input type="password" autoComplete="new-password" value={p} onChange={(x) => setP(x.target.value)} /></div></div>{s.err && <div style={{ marginTop: 14 }}><Alert tone="bad">{s.err}</Alert></div>}<div style={{ height: 18 }} /><Btn kind="p" lg block type="submit" busy={s.busy} disabled={!p}>Lưu mật khẩu</Btn></form></Shell>;
}
export function ChangePassword({ forced }: { forced?: boolean }) {
  const { changePassword, logout } = useSession(), [a, setA] = useState(''), [b, setB] = useState(''), [c, setC] = useState(''), s = useSubmit();
  const form = <form onSubmit={s.go(async () => { if (b !== c) throw new Error('Hai lần nhập mật khẩu mới không khớp'); await changePassword(a, b); toast('Đã đổi mật khẩu'); setA(''); setB(''); setC(''); })} className="col gap12" style={{ maxWidth: 420 }}>
    <Field label="Mật khẩu hiện tại" req><Inp type="password" autoComplete="current-password" value={a} onChange={setA} /></Field><Field label="Mật khẩu mới" req hint="Tối thiểu 8 ký tự, gồm chữ và số"><Inp type="password" autoComplete="new-password" value={b} onChange={setB} /></Field><Field label="Nhập lại mật khẩu mới" req><Inp type="password" autoComplete="new-password" value={c} onChange={setC} /></Field>
    {s.err && <Alert tone="bad">{s.err}</Alert>}<div className="row gap8"><Btn kind="p" type="submit" busy={s.busy} disabled={!a || !b || !c}>Đổi mật khẩu</Btn>{forced && <Btn onClick={() => void logout()}>Đăng xuất</Btn>}</div></form>;
  return forced ? <Shell title="Đổi mật khẩu" sub="Bạn cần đổi mật khẩu trong lần đăng nhập đầu tiên.">{form}</Shell> : <Page title="Đổi mật khẩu"><Card>{form}</Card></Page>;
}
