import { post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Area, Btn, Field, Modal, NumInp, Radio, Sel, useForm } from '../../../components/ui';
import { vnd } from '../../../lib/format';

export function AdjustModal({ d, onClose }: { d: any; onClose: () => void }) {
  const f = useForm({ dir: '-', amount: undefined as number | undefined, orderId: '', reason: '' }), { busy, run } = useAct();
  return <Modal title={`Điều chỉnh công nợ – ${d.dealer.name}`} onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} disabled={!f.v.amount || !f.v.reason.trim()} onClick={async () => { if ((await run(() => post('/debts/adjust', { dealerId: d.dealer._id, amount: f.v.dir === '-' ? -f.v.amount! : f.v.amount, reason: f.v.reason, ...(f.v.orderId ? { orderId: f.v.orderId } : {}) }), 'Đã điều chỉnh')) !== undefined) onClose(); }}>Lưu</Btn></>}><div className="fgrid"><Radio on={f.v.dir === '-'} onClick={() => f.set('dir', '-')} title="Giảm công nợ" sub="Hàng thiếu / hỏng, sai sót" /><Radio on={f.v.dir === '+'} onClick={() => f.set('dir', '+')} title="Tăng công nợ" sub="Số dư đầu kỳ, sai sót" /><Field label="Số tiền" req><NumInp suf="đ" {...f.bind('amount')} /></Field><Field label="Gắn với đơn"><Sel {...f.bind('orderId')} ph="Không gắn đơn" opts={d.open.filter((o: any) => o.orderId).map((o: any) => [o.orderId, `${o.orderCode} · còn ${vnd(o.remaining)}`])} /></Field><Field label="Lý do" req full><Area {...f.bind('reason')} /></Field></div></Modal>;
}
