import { useState } from 'react';
import { put } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Btn, Check, Icon, Inp, Modal } from '../../../components/ui';
import { APPROVAL_TYPE, ROLE } from '../../../lib/status';

const STAFF = Object.entries(ROLE).filter(([k]) => k !== 'DEALER');
export function WorkflowModal({ type, steps, onClose }: { type: string; steps: any[]; onClose: () => void }) {
  const [s, setS] = useState(steps.map((x) => ({ label: x.label, roles: [...x.roles] }))), { busy, run } = useAct(), roles = STAFF.filter(([k]) => k !== 'ADMIN');
  return <Modal size="lg" title={`Luồng duyệt: ${APPROVAL_TYPE[type]?.[0]}`} onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} onClick={async () => { if (await run(() => put('/settings/workflow', { type, steps: s }), 'Đã lưu luồng duyệt')) onClose(); }}>Lưu</Btn></>}><div className="col gap12">{s.map((x, i) => <div key={i} className="card" style={{ padding: 12, boxShadow: 'none' }}><div className="row gap8" style={{ marginBottom: 10 }}><b>Bước {i + 1}</b><div className="grow"><Inp sm value={x.label} onChange={(v) => setS(s.map((y, j) => (j === i ? { ...y, label: v } : y)))} /></div>{s.length > 1 && <button className="lnk d" onClick={() => setS(s.filter((_, j) => j !== i))}><Icon n="trash" size={16} /></button>}</div><div className="row gap12" style={{ flexWrap: 'wrap' }}>{roles.map(([k, l]) => <Check key={k} on={x.roles.includes(k)} onChange={(v) => setS(s.map((y, j) => (j === i ? { ...y, roles: v ? [...y.roles, k] : y.roles.filter((r: string) => r !== k) } : y)))}>{l}</Check>)}</div></div>)}{s.length < 4 && <Btn sm icon="plus" style={{ alignSelf: 'flex-start' }} onClick={() => setS([...s, { label: '', roles: [] }])}>Thêm bước</Btn>}</div></Modal>;
}
