import { Alert, NumInp, Table } from '../../../components/ui';
import { date, money, vnd } from '../../../lib/format';

export interface Target { id: string; kind: 'r' | 'o'; label: string; due?: string; remaining: number }
/** Bảng phân bổ tiền vào đơn. */
export function Allocations({ targets, amount, value, onChange }: { targets: Target[]; amount: number; value: Record<string, number>; onChange: (v: Record<string, number>) => void }) {
  const sum = Object.values(value).reduce((a, b) => a + b, 0), over = sum > amount;
  const auto = () => { let left = amount; const v: Record<string, number> = {}; for (const t of targets) { const x = Math.min(left, t.remaining); if (x > 0) v[t.id] = x; left -= x; } onChange(v); };
  return <div className="col gap8"><div className="row sp"><b className="sm">Phân bổ vào đơn</b><button className="lnk" onClick={auto}>Tự phân bổ (đến hạn sớm nhất)</button></div><Table cmp rows={targets} keyOf={(t) => t.id} empty="Không có khoản còn nợ" cols={[{ h: 'Đơn', cell: (t) => <b>{t.label}</b> }, { h: 'Hạn', cell: (t) => (t.due ? date(t.due) : 'Trả trước') }, { h: 'Còn nợ', r: true, cell: (t) => vnd(t.remaining) }, { h: 'Phân bổ', r: true, cell: (t) => <NumInp sm style={{ width: 140, marginLeft: 'auto' }} value={value[t.id] ?? 0} err={(value[t.id] ?? 0) > t.remaining} onChange={(n) => onChange({ ...value, [t.id]: n ?? 0 })} /> }]} /><Alert tone={over ? 'bad' : sum === amount ? 'ok' : 'info'}>{over ? `Phân bổ vượt số tiền ${money(sum - amount)}` : sum === amount ? `Đã phân bổ đủ ${money(amount)}.` : `Đã phân bổ ${money(sum)}; còn ${money(amount - sum)} ghi vào số dư có của đại lý.`}</Alert></div>;
}
export const toAlloc = (targets: Target[], v: Record<string, number>) => targets.filter((t) => v[t.id] > 0).map((t) => (t.kind === 'r' ? { receivableId: t.id, amount: v[t.id] } : { orderId: t.id, amount: v[t.id] }));
export const targetsOf = (d: any): Target[] => [...d.open.flatMap((o: any) => o.receivables.filter((r: any) => r.remaining > 0).map((r: any) => ({ id: r._id, kind: 'r' as const, label: r.shipmentCode ?? r.orderCode, due: r.dueDate, remaining: r.remaining }))).sort((a: Target, b: Target) => +new Date(a.due!) - +new Date(b.due!)), ...d.prepay.map((p: any) => ({ id: p.orderId, kind: 'o' as const, label: p.orderCode, remaining: p.remaining }))];
