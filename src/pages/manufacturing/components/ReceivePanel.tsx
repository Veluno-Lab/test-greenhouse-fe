import { useState } from 'react';
import { post } from '../../../api/client';
import { useAct } from '../../../api/hooks';
import { Btn, Card, Field, Inp, KV, NumInp } from '../../../components/ui';
import { kg2, num } from '../../../lib/format';

export function ReceivePanel({ mo, b, p }: { mo: any; b: any; p: any }) {
  const total = b.actualKg + (p?.leftoverKg ?? 0), [bags, setBags] = useState<number | undefined>(Math.floor(b.actualKg / mo.kgPerBag + 1e-6)), [pal, setPal] = useState<number>(), [loc, setLoc] = useState(''), { busy, run } = useAct(), max = Math.floor(total / mo.kgPerBag + 1e-6);
  return <Card title="Nhập kho thành phẩm"><div className="col gap12"><KV rows={[['KL thực tế', `${kg2(b.actualKg)} kg`], ['Bột dư đang có', `${num(p?.leftoverKg ?? 0)} kg`], ...(b.downgradeTo ? [['Nhập với mã', b.downgradeTo.code] as [string, string]] : [])]} /><Field label="Số bao" req err={(bags ?? 0) > max ? `Tối đa ${max} bao` : undefined} hint={`Phần lẻ: ${num(Math.round((total - (bags ?? 0) * mo.kgPerBag) * 1000) / 1000)} kg ghi bột dư`}><NumInp suf="bao" value={bags} onChange={setBags} /></Field><Field label="Số pallet (bỏ trống = tự tính)"><NumInp value={pal} onChange={setPal} /></Field><Field label="Vị trí"><Inp value={loc} onChange={setLoc} /></Field><Btn kind="p" icon="warehouse" busy={busy} onClick={() => run(() => post(`/production/batches/${b._id}/receive`, { bags, ...(pal !== undefined ? { pallets: pal } : {}), ...(loc ? { location: loc } : {}) }), 'Đã nhập kho thành phẩm')}>Xác nhận nhập kho</Btn></div></Card>;
}
