import { useState } from 'react';
import { post } from '../../../api/client';
import { useAct, useGet } from '../../../api/hooks';
import { Alert, Area, Btn, Card, Field, Radio, Sel } from '../../../components/ui';

export function HandlePanel({ b }: { b: any }) {
  const [k, setK] = useState('LAM_LAI'), [note, setNote] = useState(''), [to, setTo] = useState(''), ps = useGet<any[]>('/products'), { busy, run } = useAct();
  if (b.downgradeTo) return <Alert tone="warn">Đang chờ Ban Giám đốc duyệt hạ cấp thành {b.downgradeTo.code}.</Alert>;
  return <Card title="Xử lý mẻ không đạt"><div className="col gap12"><Radio on={k === 'LAM_LAI'} onClick={() => setK('LAM_LAI')} title="Trộn bổ sung / làm lại" sub="KCS kiểm tra lại" /><Radio on={k === 'HA_CAP'} onClick={() => setK('HA_CAP')} title="Hạ cấp" sub="Nhập kho với mã khác, cần BGĐ duyệt" /><Radio on={k === 'HUY'} onClick={() => setK('HUY')} title="Hủy mẻ" sub="Ghi nhận hao hụt" />{k === 'HA_CAP' && <Field label="Mã sản phẩm hạ cấp" req><Sel value={to} onChange={setTo} ph="Chọn…" opts={(ps.data ?? []).filter((p) => p._id !== b.productId).map((p) => [p._id, `${p.code} · ${p.name}`])} /></Field>}<Field label="Ghi chú xử lý" req><Area rows={2} value={note} onChange={setNote} /></Field><Btn kind="p" busy={busy} disabled={!note.trim() || (k === 'HA_CAP' && !to)} onClick={() => run(() => post(`/production/batches/${b._id}/handle`, { method: k, note, ...(k === 'HA_CAP' ? { toProductId: to } : {}) }), 'Đã ghi nhận xử lý')}>Xác nhận</Btn></div></Card>;
}
