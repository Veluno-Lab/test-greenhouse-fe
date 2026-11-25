import { patch, post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Alert, Btn, Check, Field, Inp, Modal, useForm } from '../../../components/ui';
import { ROLE } from '../../../lib/status';

const STAFF = Object.entries(ROLE).filter(([k]) => k !== 'DEALER');
export function UserModal({ u, onClose, onCreated }: { u?: any; onClose: () => void; onCreated: (c: any) => void }) {
  const f = useForm({ name: u?.name ?? '', username: u?.username ?? '', email: u?.email ?? '', phone: u?.phone ?? '', roles: (u?.roles ?? []) as string[] }), { busy, run } = useAct(), dealer = !!u?.dealerId;
  return <Modal title={u ? 'Sửa người dùng' : 'Thêm người dùng'} onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} onClick={async () => { const { username, roles, email, phone, name } = f.v, b: any = { name, ...(email ? { email } : {}), ...(phone ? { phone } : {}), ...(dealer ? {} : { roles }) }; const r = await run<any>(() => (u ? patch(`/users/${u._id}`, b) : post('/users', { ...b, username })), u ? 'Đã lưu' : 'Đã tạo tài khoản'); if (r) { onClose(); if (!u) onCreated({ username: r.user.username, tempPassword: r.tempPassword }); } }}>{u ? 'Lưu' : 'Tạo tài khoản'}</Btn></>}><div className="fgrid"><Field label="Họ tên" req><Inp {...f.bind('name')} /></Field><Field label="Tên đăng nhập" req><Inp {...f.bind('username')} disabled={!!u} /></Field><Field label="Email"><Inp type="email" {...f.bind('email')} /></Field><Field label="Số điện thoại"><Inp {...f.bind('phone')} /></Field>{!dealer && <Field label="Vai trò (chọn một hoặc nhiều)" req full><div className="grid g2" style={{ gap: 8 }}>{STAFF.map(([k, l]) => <Check key={k} on={f.v.roles.includes(k)} onChange={(v) => f.set('roles', v ? [...f.v.roles, k] : f.v.roles.filter((x) => x !== k))}>{l}</Check>)}</div></Field>}<div className="full"><Alert>Hệ thống sinh mật khẩu tạm, hiển thị một lần; người dùng phải đổi mật khẩu ở lần đăng nhập đầu.</Alert></div></div></Modal>;
}
