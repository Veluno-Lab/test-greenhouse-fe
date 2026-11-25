import { DebtState } from './DebtState';
import { useState } from 'react';
import { post } from '../../../api/client';
import { useAct, useGet } from '../../../api/hooks';
import { useSession } from '../../../api/session';
import { Alert, Btn, Check, Chip, Empty, Field, Inp, Modal, NumInp, Uploader, useForm } from '../../../components/ui';
import { iso, money } from '../../../lib/format';

/** Gửi bill thanh toán (đại lý / NVKD gửi thay). */
export function BillModal({ d, picked, onClose }: { d: any; picked: string[]; onClose: () => void }) {
  const orders = [...d.open.filter((o: any) => o.orderId), ...d.prepay.map((p: any) => ({ orderId: p.orderId, orderCode: p.orderCode, remaining: p.remaining, prepay: true }))], [ids, setIds] = useState<string[]>(picked.length ? picked : orders[0] ? [orders[0].orderId] : []), total = orders.filter((o: any) => ids.includes(o.orderId)).reduce((a: number, o: any) => a + o.remaining, 0), bank = useGet('/settings/public'), { is } = useSession(), { busy, run } = useAct();
  const f = useForm({ amount: total as number | undefined, date: iso(), refNo: '', bills: [] as string[], note: '' });
  const toggle = (id: string, on: boolean) => { const n = on ? [...ids, id] : ids.filter((x) => x !== id); setIds(n); f.set('amount', orders.filter((o: any) => n.includes(o.orderId)).reduce((a: number, o: any) => a + o.remaining, 0)); };
  const content = `${d.dealer.code.replace('-', '')} TT ${orders.filter((o: any) => ids.includes(o.orderId)).map((o: any) => o.orderCode.replace('ĐH-', '')).join(' ')}`;
  return <Modal size="lg" title="Gửi bill thanh toán" onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" icon="send" busy={busy} disabled={!ids.length || !f.v.amount || !f.v.bills.length} onClick={async () => { if (await run(() => post('/payments', { ...(is('DEALER') ? {} : { dealerId: d.dealer._id }), orderIds: ids, amount: f.v.amount, date: f.v.date, bills: f.v.bills, ...(f.v.refNo ? { refNo: f.v.refNo } : {}), ...(f.v.note ? { note: f.v.note } : {}) }), 'Đã gửi bill, chờ kế toán xác nhận')) onClose(); }}>Gửi kế toán</Btn></>}><div className="col gap16">
    <div className="col gap8">{orders.map((o: any) => <Check key={o.orderId} on={ids.includes(o.orderId)} onChange={(v) => toggle(o.orderId, v)}><b>{o.orderCode}</b> · còn {money(o.remaining)} {o.prepay ? <Chip tone="info">Trả trước</Chip> : <DebtState o={o} />}</Check>)}{!orders.length && <Empty icon="wallet">Không có đơn cần thanh toán</Empty>}</div>
    {bank.data?.bankAccount && <Alert icon="card">{bank.data.bankName} · <b>{bank.data.bankAccount}</b> · {bank.data.bankHolder}</Alert>}<Alert icon="copy">Nội dung chuyển khoản: <b>{content}</b> <button className="lnk" onClick={() => void navigator.clipboard?.writeText(content)}>Sao chép</button></Alert>
    <div className="fgrid"><Field label="Số tiền đã chuyển" req hint={`Tổng các đơn đã chọn: ${money(total)}`}><NumInp suf="đ" {...f.bind('amount')} /></Field><Field label="Ngày chuyển" req><Inp type="date" max={iso()} {...f.bind('date')} /></Field><Field label="Mã giao dịch"><Inp {...f.bind('refNo')} /></Field><Field label="Ghi chú"><Inp {...f.bind('note')} /></Field><Field label="Ảnh bill (1–3 ảnh)" req full><Uploader max={3} label="Chụp / chọn ảnh bill" {...f.bind('bills')} /></Field></div></div></Modal>;
}
