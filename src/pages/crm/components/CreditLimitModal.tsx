import { useState } from 'react';
import { post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { useSession } from '../../../api/session';
import { Alert, Area, Btn, Field, Inp, Modal, NumInp } from '../../../components/ui';
import { money, shortStr } from '../../../lib/format';

export function CreditLimitModal({ d, onClose }: { d: any; onClose: () => void }) {
  const { is } = useSession(), { busy, run } = useAct(), [v, setV] = useState<number | undefined>(d.creditLimit), [reason, setReason] = useState('');
  return <Modal title={`${is('SALES') ? 'Đề xuất' : 'Điều chỉnh'} hạn mức – ${d.name}`} onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} disabled={v === undefined || !reason.trim()} onClick={async () => { const r = await run<any>(() => post(`/dealers/${d._id}/credit-limit`, { newLimit: v, reason }), 'Đã gửi'); if (r) onClose(); }}>{is('SALES') ? 'Gửi đề xuất' : 'Lưu hạn mức'}</Btn></>}><div className="fgrid"><Field label="Hạn mức hiện tại"><Inp disabled value={money(d.creditLimit)} onChange={() => undefined} /></Field><Field label="Hạn mức mới" req><NumInp value={v} onChange={setV} suf="đ" /></Field><Field label="Lý do" req full><Area value={reason} onChange={setReason} /></Field><div className="full">{v !== undefined && v < d.credit.used ? <Alert tone="warn">Hạn mức mới thấp hơn mức đang dùng ({shortStr(d.credit.used)}): đại lý không đặt thêm được cho tới khi thanh toán bớt. Các đơn đã duyệt không bị ảnh hưởng.</Alert> : <Alert>Kế toán văn phòng giảm hạn mức có hiệu lực ngay. Tăng vượt ngưỡng cấu hình cần Ban Giám đốc duyệt.</Alert>}</div></div></Modal>;
}
