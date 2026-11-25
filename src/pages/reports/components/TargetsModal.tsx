import { useState } from 'react';
import { put } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Btn, Modal, NumInp, Table } from '../../../components/ui';
import { dayjs } from '../../../lib/format';

export function TargetsModal({ month, rows, onClose }: { month: string; rows: any[]; onClose: () => void }) {
  const [v, setV] = useState(rows.map((r) => ({ userId: r.userId, name: r.name, revenue: r.target.revenue, newDealers: r.target.newDealers, collectPct: r.target.collectPct || 90, wRevenue: r.target.wRevenue, wDealers: r.target.wDealers, wCollect: r.target.wCollect }))), { busy, run } = useAct();
  const set = (i: number, k: string, x?: number) => setV((o) => o.map((r, j) => (j === i ? { ...r, [k]: x ?? 0 } : r)));
  const cell = (k: string, suf?: string, w = 110) => (r: any, i: number) => <NumInp sm style={{ width: w }} value={r[k]} suf={suf} onChange={(x) => set(i, k, x)} />;
  return <Modal size="xl" title={`Giao chỉ tiêu tháng ${dayjs(`${month}-01`).format('MM/YYYY')}`} onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} onClick={async () => { if (await run(() => put('/sales-targets', { month, rows: v.map(({ name: _, ...x }) => x) }), 'Đã lưu chỉ tiêu')) onClose(); }}>Lưu chỉ tiêu</Btn></>}>
    <Table cmp rows={v} keyOf={(r) => r.userId} cols={[{ h: 'Nhân viên', cell: (r) => <b>{r.name}</b> }, { h: 'Doanh số', cell: cell('revenue', 'đ', 170) }, { h: 'Đại lý mới', cell: cell('newDealers', '', 70) }, { h: 'Thu hồi đúng hạn', cell: cell('collectPct', '%', 90) }, { h: 'TS doanh số', cell: cell('wRevenue', '%', 84) }, { h: 'TS đại lý', cell: cell('wDealers', '%', 84) }, { h: 'TS thu hồi', cell: cell('wCollect', '%', 84) }]} /><div className="hint" style={{ marginTop: 8 }}>Tổng ba trọng số (TS) phải bằng 100%.</div></Modal>;
}
