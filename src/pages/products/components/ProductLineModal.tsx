import { patch, post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Area, Btn, Field, Inp, Modal, NumInp, Switch, useForm } from '../../../components/ui';

export function ProductLineModal({ l, onClose }: { l?: any; onClose: () => void }) {
  const f = useForm({ name: l?.name ?? '', description: l?.description ?? '', order: (l?.order ?? 0) as number | undefined, visible: l?.visible ?? true }), { busy, run } = useAct();
  return <Modal title={l ? 'Sửa dòng sản phẩm' : 'Thêm dòng sản phẩm'} onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} onClick={async () => { if (await run(() => (l ? patch(`/product-lines/${l._id}`, f.v) : post('/product-lines', f.v)), 'Đã lưu')) onClose(); }}>Lưu</Btn></>}><div className="fgrid"><Field label="Tên dòng" req full><Inp {...f.bind('name')} /></Field><Field label="Phạm vi sử dụng" full><Area {...f.bind('description')} /></Field><Field label="Thứ tự"><NumInp {...f.bind('order')} /></Field><Field label="Hiển thị"><Switch on={f.v.visible} onChange={(v) => f.set('visible', v)} /></Field></div></Modal>;
}
