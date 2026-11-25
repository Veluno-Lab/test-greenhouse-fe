import { post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Area, Btn, Field, Inp, Modal, Sel, useForm } from '../../../components/ui';
import { iso } from '../../../lib/format';
import { ACTIVITY } from '../../../lib/status';

export function ActivityModal({ id, onClose }: { id: string; onClose: () => void }) {
  const f = useForm({ type: 'GOI', date: iso(), content: '', nextAction: '', nextDate: '' }), { busy, run } = useAct();
  return <Modal title="Ghi hoạt động chăm sóc" onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} onClick={async () => { const { nextAction, nextDate, ...b } = f.v; if (await run(() => post(`/leads/${id}/activities`, { ...b, ...(nextAction ? { nextAction } : {}), ...(nextDate ? { nextDate } : {}) }), 'Đã ghi')) onClose(); }}>Lưu</Btn></>}><div className="fgrid"><Field label="Loại" req><Sel {...f.bind('type')} opts={Object.entries(ACTIVITY).filter(([k]) => k !== 'KHAO_SAT')} /></Field><Field label="Ngày" req><Inp type="date" {...f.bind('date')} /></Field><Field label="Nội dung" req full><Area {...f.bind('content')} /></Field><Field label="Việc tiếp theo"><Inp {...f.bind('nextAction')} /></Field><Field label="Ngày hẹn"><Inp type="date" {...f.bind('nextDate')} /></Field></div></Modal>;
}
