import { useState } from 'react';
import { post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Alert, Btn, Check, Inp, Modal, NumInp, Table } from '../../../components/ui';
import { dayjs, iso } from '../../../lib/format';

export function MaterialRequestModal({ p, onClose }: { p: any; onClose: () => void }) {
  const [rows, setRows] = useState<any[]>(p.materials.filter((m: any) => m.shortage > 0 && !m.handledBy).map((m: any) => ({ ...m, on: true, qty: m.shortage, date: iso(m.needDate && dayjs(m.needDate).isAfter(dayjs()) ? m.needDate : dayjs().add(1, 'day')), note: '' }))), { busy, run } = useAct(), set = (i: number, o: object) => setRows(rows.map((r, j) => (j === i ? { ...r, ...o } : r)));
  return <Modal size="lg" title="Yêu cầu Kế toán kho lập đề xuất mua" onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} disabled={!rows.some((r) => r.on)} onClick={async () => { if (await run(() => post('/material-requests', { planId: p._id, lines: rows.filter((r) => r.on).map((r) => ({ itemId: r.itemId, qty: r.qty, needDate: r.date, ...(r.note ? { note: r.note } : {}) })) }), 'Đã gửi yêu cầu vật tư')) onClose(); }}>Gửi yêu cầu</Btn></>}><div className="col gap12"><Alert>Danh sách thiếu lấy tự động từ kế hoạch. Kế toán kho lập đề xuất mua chi tiết (nhà cung cấp, giá).</Alert><Table cmp rows={rows} keyOf={(r) => r.itemId} empty="Không còn vật tư thiếu chưa xử lý" cols={[{ h: '', cell: (r, i) => <Check on={r.on} onChange={(v) => set(i, { on: v })} /> }, { h: 'Vật tư', cell: (r) => <b>{r.name}</b> }, { h: 'Thiếu', cell: (r, i) => <NumInp sm dec={3} style={{ width: 130 }} suf={r.unit} value={r.qty} onChange={(v) => set(i, { qty: v })} /> }, { h: 'Ngày cần', cell: (r, i) => <Inp sm type="date" min={iso()} value={r.date} onChange={(v) => set(i, { date: v })} /> }, { h: 'Ghi chú', cell: (r, i) => <Inp sm value={r.note} onChange={(v) => set(i, { note: v })} /> }]} /></div></Modal>;
}
