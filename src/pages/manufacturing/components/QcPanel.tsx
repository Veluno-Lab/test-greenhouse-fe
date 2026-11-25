import { useState } from 'react';
import { post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Alert, Area, Btn, Card, Chip, Field, NumInp, Radio, Uploader } from '../../../components/ui';
import { dayjs } from '../../../lib/format';
import { specText } from '../../../lib/spec';

export function QcPanel({ mo, b }: { mo: any; b: any }) {
  const specs = mo.formulaSnapshot.qcSpecs.filter((s: any) => s.measureAt === 'MIX'), [v, setV] = useState<Record<string, number | undefined>>({}), [c, setC] = useState(''), [note, setNote] = useState(''), [ph, setPh] = useState<string[]>([]), { busy, run } = useAct();
  const bad = (s: any) => { const x = v[s.name]; return x !== undefined && ((['RANGE', 'GTE'].includes(s.kind) && x < s.min) || (['RANGE', 'LTE'].includes(s.kind) && x > s.max)); }, full = specs.every((s: any) => v[s.name] !== undefined), sug = full ? (specs.some((s: any) => s.forRelease && bad(s)) ? 'KHONG_DAT' : 'DAT') : '';
  return <Card title={`Kết luận KCS · mẻ ${String(b.seq).padStart(2, '0')}`} extra={b.endAt && <Chip tone="warn">Chờ {dayjs().diff(b.endAt, 'minute') < 60 ? `${dayjs().diff(b.endAt, 'minute')} phút` : `${dayjs().diff(b.endAt, 'hour')} giờ`}</Chip>}><div className="col gap12">{specs.map((s: any) => <Field key={s.name} label={`${s.name} (${s.unit})`} req err={bad(s) ? `Ngoài yêu cầu ${specText(s)}` : undefined} hint={`Yêu cầu ${specText(s)}`}><NumInp dec={3} err={bad(s)} value={v[s.name]} onChange={(n) => setV({ ...v, [s.name]: n })} /></Field>)}<Field label="Ảnh mẫu / tệp"><Uploader value={ph} onChange={setPh} /></Field>{sug && <Alert tone={sug === 'DAT' ? 'ok' : 'bad'}>Hệ thống gợi ý: {sug === 'DAT' ? 'Đạt' : 'Không đạt'}</Alert>}<Radio on={c === 'DAT'} onClick={() => setC('DAT')} title="Đồng ý xuất" sub="Cho nhập kho thành phẩm" /><Radio on={c === 'KHONG_DAT'} onClick={() => setC('KHONG_DAT')} title="Không đồng ý xuất" sub='Lô chuyển "Giữ lại – chờ xử lý"' /><Field label="Ý kiến" req={!!sug && !!c && sug !== c}><Area rows={2} value={note} onChange={setNote} /></Field><Btn kind="p" icon="check" busy={busy} disabled={!full || !c} onClick={() => run(() => post(`/production/batches/${b._id}/qc`, { results: specs.map((s: any) => ({ name: s.name, value: v[s.name] })), conclusion: c, photos: ph, ...(note ? { comment: note } : {}) }), 'Đã lưu kết luận KCS')}>Lưu kết luận</Btn></div></Card>;
}
