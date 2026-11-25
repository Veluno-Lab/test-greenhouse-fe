import { patch, post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Area, Btn, Field, Inp, Modal, NumInp, Sel, useForm } from '../../../components/ui';

const SRC = ['Đi thị trường', 'Giới thiệu', 'Website', 'Khác'];
export function LeadModal({ l, onClose }: { l?: any; onClose: () => void }) {
  const f = useForm({ name: l?.name ?? '', contact: l?.contact ?? '', phone: l?.phone ?? '', region: l?.region ?? '', address: l?.address ?? '', taxCode: l?.taxCode ?? '', source: l?.source ?? SRC[0], potentialTon: l?.potentialTon as number | undefined, currentBrands: l?.currentBrands ?? '', note: l?.note ?? '' }), { busy, run } = useAct();
  const body = () => Object.fromEntries(Object.entries(f.v).filter(([, v]) => v !== '' && v !== undefined));
  return <Modal size="lg" title={l ? 'Sửa khách hàng' : 'Thêm khách hàng tiềm năng'} onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} onClick={async () => { if (await run(() => (l ? patch(`/leads/${l._id}`, body()) : post('/leads', body())), 'Đã lưu')) onClose(); }}>Lưu</Btn></>}><div className="fgrid"><Field label="Tên cửa hàng / doanh nghiệp" req><Inp {...f.bind('name')} /></Field><Field label="Người liên hệ" req><Inp {...f.bind('contact')} /></Field><Field label="Số điện thoại" req hint="Hệ thống chặn trùng SĐT / mã số thuế"><Inp inputMode="tel" {...f.bind('phone')} /></Field><Field label="Khu vực (tỉnh)" req><Inp {...f.bind('region')} /></Field><Field label="Địa chỉ" full><Inp {...f.bind('address')} /></Field><Field label="Mã số thuế"><Inp {...f.bind('taxCode')} /></Field><Field label="Nguồn"><Sel {...f.bind('source')} opts={SRC.map((s) => [s, s])} /></Field><Field label="Tiềm năng"><NumInp dec={1} suf="tấn/tháng" {...f.bind('potentialTon')} /></Field><Field label="Đang bán thương hiệu"><Inp {...f.bind('currentBrands')} /></Field><Field label="Ghi chú" full><Area {...f.bind('note')} /></Field></div></Modal>;
}
