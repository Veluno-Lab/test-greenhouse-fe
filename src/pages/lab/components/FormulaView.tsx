




import { Alert, Card, Chip, KV, Table } from '../../../components/ui';

import { kg2, money, num, pct3 } from '../../../lib/format';

import { specText } from '../../../lib/spec';
import { AT } from './FormulaEditor';

export function FormulaView({ v }: { v: any }) {
  return <div className="stack"><Card title="Thông tin chung"><KV rows={[['Khối lượng mẻ chuẩn', `${num(v.batchKg)} kg`], ['Hao hụt định mức', `${num(v.lossPct)} %`], ['Chi phí NVL ước tính', `${money(v.costPerTon)} / tấn`], ['Ghi chú', v.note ?? '—']]} /></Card><Card title="Thành phần (đơn liệu)" pad={false} extra={<Chip tone="ok">Tổng {pct3(v.total)}</Chip>}><Table cmp rows={v.lines} keyOf={(l: any) => l.itemId} cols={[{ h: 'STT', cell: (_l: any, i) => i + 1, foot: '' }, { h: 'Nguyên liệu', cell: (l: any) => <b>{l.name}</b>, foot: 'Tổng' }, { h: 'Mã', cell: (l: any) => l.code }, { h: 'Tỷ lệ (%)', r: true, cell: (l: any) => pct3(l.ratio), foot: pct3(v.total) }, { h: 'Đơn vị', cell: (l: any) => l.unit }, { h: `KL theo mẻ ${num(v.batchKg)} kg`, r: true, cell: (l: any) => kg2((l.ratio * v.batchKg) / 100), foot: kg2(v.batchKg) }, { h: 'Thứ tự vào cối', c: true, cell: (l: any) => l.order }]} /></Card><Card title="Trình tự sản xuất & lưu ý an toàn"><div className="col gap8 sm">{v.steps.map((s: any) => <div key={s.no}><b>{String(s.no).padStart(2, '0')}.</b> {s.text}</div>)}{v.safety && <Alert tone="warn"><b>Lưu ý an toàn:</b> {v.safety}</Alert>}</div></Card><Card title="Tiêu chuẩn kiểm tra chất lượng (KCS)" pad={false}><Table cmp rows={v.qcSpecs} keyOf={(s: any) => s.name} cols={[{ h: 'Chỉ tiêu', cell: (s: any) => <b>{s.name}</b> }, { h: 'Yêu cầu kỹ thuật', cell: (s: any) => specText(s) }, { h: 'Đo lúc', cell: (s: any) => AT.find((a) => a[0] === s.measureAt)?.[1] }, { h: 'Xuất xưởng', cell: (s: any) => (s.forRelease ? <Chip tone="g">Có</Chip> : '—') }]} /></Card></div>;
}
