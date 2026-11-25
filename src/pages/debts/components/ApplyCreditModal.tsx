import { Allocations, targetsOf, toAlloc } from './Allocations';
import { useState } from 'react';
import { post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Btn, Modal } from '../../../components/ui';
import { money } from '../../../lib/format';

export function ApplyCreditModal({ d, onClose }: { d: any; onClose: () => void }) {
  const [al, setAl] = useState<Record<string, number>>({}), { busy, run } = useAct(), ts = targetsOf(d).filter((t) => t.kind === 'r');
  return <Modal size="lg" title={`Phân bổ số dư có ${money(d.dealer.creditBalance)}`} onClose={onClose} foot={<><Btn onClick={onClose}>Hủy</Btn><Btn kind="p" busy={busy} onClick={async () => { if ((await run(() => post('/debts/apply-credit', { dealerId: d.dealer._id, allocations: toAlloc(ts, al) }), 'Đã phân bổ')) !== undefined) onClose(); }}>Phân bổ</Btn></>}><Allocations targets={ts} amount={d.dealer.creditBalance} value={al} onChange={setAl} /></Modal>;
}
