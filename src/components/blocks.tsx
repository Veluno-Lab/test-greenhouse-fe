import { Link } from 'react-router-dom';
import { money, num, vnd } from '../lib/format';
import { Alert, Bar, Chip, KV } from './ui';

/** Khối đối chiếu hạn mức công nợ. */
export function CreditBlock({ c, overdue }: { c: any; overdue?: { orderCode: string; remaining: number; days: number }[] }) {
  const base = Math.max(c.limit, c.projected, 1);
  return <div className="col gap12">
    <Bar h={10} parts={[[(Math.max(0, c.debt) / base) * 100, 'var(--g600)'], [(c.undelivered / base) * 100, 'var(--sand500)'], [(c.orderTotal / base) * 100, c.level === 'OVER' ? 'var(--bad)' : 'var(--info)']]} />
    <KV cols="1fr auto" rows={[['Hạn mức được duyệt', vnd(c.limit)], ['Công nợ chưa thanh toán (đã giao)', vnd(c.receivable)], ...(c.creditBalance ? [['Số dư có', `−${vnd(c.creditBalance)}`] as [string, string]] : []), ['Đơn đã duyệt chưa giao', vnd(c.undelivered)], ['Hạn mức còn lại trước đơn này', vnd(c.available)], ['Giá trị đơn này', vnd(c.orderTotal)], [<span key="a" style={{ color: c.level === 'OVER' ? 'var(--bad)' : undefined }}>Dư nợ dự kiến nếu duyệt</span>, <span key="b" style={{ color: c.level === 'OVER' ? 'var(--bad)' : undefined }}>{vnd(c.projected)} ({num(c.projectedPct, 1)}%)</span>]]} />
    {overdue && overdue.length > 0 && <Alert tone="bad"><b>Nợ quá hạn {money(c.overdue)}</b> – {overdue.map((o) => `${o.orderCode} (quá ${o.days} ngày)`).join(', ')}.</Alert>}
  </div>;
}
export const LevelChip = ({ level }: { level: string }) => (level === 'OVER' ? <Chip tone="bad" icon="xCircle">Vượt hạn mức</Chip> : level === 'NEAR' ? <Chip tone="warn" icon="alert">Gần hạn mức</Chip> : <Chip tone="ok" icon="checkCircle">Trong hạn mức</Chip>);
export const CreditBar = ({ c }: { c: any }) => <div className="row gap8"><div style={{ width: 90 }}><Bar parts={[[c.usedPct, c.usedPct >= 90 ? 'var(--bad)' : c.usedPct >= 80 ? 'var(--warn)' : 'var(--g600)']]} /></div><span className="num sm">{num(c.usedPct, 0)}%</span></div>;
export const OrderLink = ({ id, code }: { id?: string; code: string }) => (id ? <Link className="sb" style={{ textDecoration: 'none' }} to={`/orders/${id}`}>{code}</Link> : <b>{code}</b>);
/** Bảng mật khẩu tạm hiển thị một lần. */
export const Credentials = ({ rows }: { rows: { username: string; tempPassword: string }[] }) => <div className="col gap12"><Alert tone="warn">Mật khẩu chỉ hiển thị <b>một lần</b>. Người dùng phải đổi mật khẩu ở lần đăng nhập đầu.</Alert><table className="t"><thead><tr><th>Tên đăng nhập</th><th>Mật khẩu tạm</th></tr></thead><tbody>{rows.map((r) => <tr key={r.username}><td><b>{r.username}</b></td><td><code style={{ fontSize: 15 }}>{r.tempPassword}</code></td></tr>)}</tbody></table></div>;
