import { Allocations, targetsOf, toAlloc } from './Allocations';
import { useState } from 'react';
import { post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Btn, Field, Inp, Modal, NumInp, Sel, useForm } from '../../../components/ui';
import { iso } from '../../../lib/format';

export function DirectPaymentModal({ d, onClose }: { d: any; onClose: () => void }) {
  const f = useForm({ amount: undefined as number | undefined, date: iso(), method: 'CK', refNo: '', note: '' }), [al, setAl] = useState<Record<string, number>>({}), { busy, run } = useAct(), ts = targetsOf(d);
  return <Modal size="lg" title={`Ghi nhận thanh toán trực tiếp – ${d.dealer.name}`} onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} disabled={!f.v.amount} onClick={async () => { const { refNo, note, ...b } = f.v; if (await run(() => post('/payments/direct', { ...b, dealerId: d.dealer._id, ...(refNo ? { refNo } : {}), ...(note ? { note } : {}), allocations: toAlloc(ts, al) }), 'Đã ghi nhận thanh toán')) onClose(); }}>Ghi nhận</Btn></>}><div className="col gap16"><div className="fgrid"><Field label="Số tiền" req><NumInp suf="đ" {...f.bind('amount')} /></Field><Field label="Ngày nhận" req><Inp type="date" max={iso()} {...f.bind('date')} /></Field><Field label="Hình thức"><Sel {...f.bind('method')} opts={[['CK', 'Chuyển khoản'], ['TIEN_MAT', 'Tiền mặt']]} /></Field><Field label="Mã giao dịch"><Inp {...f.bind('refNo')} /></Field></div><Allocations targets={ts} amount={f.v.amount ?? 0} value={al} onChange={setAl} /></div></Modal>;
}
