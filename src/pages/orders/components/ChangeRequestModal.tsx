import { useState } from 'react';
import { Ask, Radio } from '../../../components/ui';

export function ChangeRequestModal({ busy, onOk, onClose }: { busy: boolean; onOk: (b: { type: string; reason: string }) => void; onClose: () => void }) {
  const [type, setType] = useState('HUY');
  return <Ask title="Yêu cầu hủy / sửa đơn" label="Lý do" required busy={busy} onClose={onClose} onOk={(reason) => onOk({ type, reason })}><div className="grid g2"><Radio on={type === 'HUY'} onClick={() => setType('HUY')} title="Hủy đơn" /><Radio on={type === 'SUA'} onClick={() => setType('SUA')} title="Sửa đơn" /></div></Ask>;
}
