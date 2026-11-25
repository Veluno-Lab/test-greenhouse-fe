import { useState } from 'react';
import { post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { useSession } from '../../../api/session';
import { Btn, Card, Chip, NumInp, Table } from '../../../components/ui';
import { date, dayjs, num } from '../../../lib/format';

export function LateTests({ b }: { b: any }) {
  const { can } = useSession(), { run, busy } = useAct(), [v, setV] = useState<Record<string, number | undefined>>({});
  if (!b.lateTests.length) return null;
  return <Card title="Cường độ theo lịch" pad={false}><Table cmp rows={b.lateTests} keyOf={(t: any) => t.name} cols={[{ h: 'Chỉ tiêu', cell: (t: any) => <><b>{t.name}</b><div className="sub">{t.spec} {t.spec !== 'Ghi nhận' && t.unit}</div></> }, { h: 'Lịch đo', cell: (t: any) => date(t.dueDate) }, { h: 'Kết quả', cell: (t: any) => (t.value !== undefined && t.value !== null ? <Chip tone={t.pass ? 'ok' : 'bad'}>{num(t.value)} {t.unit}</Chip> : can('mfg.qc') && !dayjs(t.dueDate).isAfter(dayjs(), 'day') ? <div className="row gap6"><NumInp sm dec={3} style={{ width: 80 }} value={v[t.name]} onChange={(n) => setV({ ...v, [t.name]: n })} /><Btn sm busy={busy} disabled={v[t.name] === undefined} onClick={() => run(() => post(`/production/batches/${b._id}/late-test`, { name: t.name, value: v[t.name] }), 'Đã lưu kết quả')}>Lưu</Btn></div> : <span className="muted sm">Chưa đến hạn</span>) }]} /></Card>;
}
