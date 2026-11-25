import { post } from '../../../api/client';
import { useAct, useGet } from '../../../api/hooks';
import { Btn, Field, Inp, Modal, Sel, Uploader, useForm } from '../../../components/ui';
import { iso } from '../../../lib/format';

export function PaperRecordModal({ onClose }: { onClose: () => void }) {
  const ps = useGet<any[]>('/products'), f = useForm({ date: iso(), productId: '', files: [] as string[], note: '' }), { busy, run } = useAct();
  return <Modal title="Lưu ảnh phiếu giấy" onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} disabled={!f.v.productId || !f.v.files.length} onClick={async () => { if (await run(() => post('/formulas/papers', f.v), 'Đã lưu')) onClose(); }}>Lưu</Btn></>}><div className="fgrid"><Field label="Ngày" req><Inp type="date" {...f.bind('date')} /></Field><Field label="Sản phẩm" req><Sel {...f.bind('productId')} ph="Chọn…" opts={(ps.data ?? []).map((p) => [p._id, `${p.code} · ${p.name}`])} /></Field><Field label="Ghi chú" full><Inp {...f.bind('note')} /></Field><Field label="Ảnh phiếu" req full><Uploader {...f.bind('files')} /></Field></div></Modal>;
}
