import { useState } from 'react';
import { Link } from 'react-router-dom';
import { put, qs } from '../../api/client';
import { useAct, useGet } from '../../api/hooks';
import { ProductArt } from '../../components/charts';
import { Btn, Card, Empty, Files, Icon, Modal, Page, Q, Search, St } from '../../components/ui';
import { money, num } from '../../lib/format';
import { STOCK_LABEL } from '../../lib/status';

export default function Catalog() {
  const [line, setLine] = useState(''), [q, setQ] = useState(''), [x, setX] = useState<any>(null), lines = useGet<any[]>('/product-lines'), list = useGet<any[]>(`/products${qs({ lineId: line, q })}`, { keep: true }), cart = useGet('/cart'), { busy, run } = useAct(), items: any[] = cart.data?.items ?? [];
  const add = (p: any) => { const cur = items.find((i) => i.productId === p._id); return run(() => put('/cart', { items: cur ? items.map((i) => ({ productId: i.productId, qty: i.productId === p._id ? i.qty + p.minQty : i.qty })) : [...items.map(({ productId, qty }) => ({ productId, qty })), { productId: p._id, qty: p.minQty }] }), `Đã thêm ${p.name} vào giỏ`); };
  return <Page title="Sản phẩm" acts={<Link className="btn btn-p" to="/cart"><Icon n="cart" />Giỏ hàng ({items.length})</Link>}><div className="row gap8" style={{ flexWrap: 'wrap' }}><Search value={q} onChange={setQ} ph="Tìm sản phẩm…" /><button className={`chip pchip ${line ? 'c-neu' : 'c-g'}`} style={{ height: 34 }} onClick={() => setLine('')}>Tất cả</button>{(lines.data ?? []).map((l) => <button key={l._id} className={`chip pchip ${line === l._id ? 'c-g' : 'c-neu'}`} style={{ height: 34 }} onClick={() => setLine(l._id)}>{l.name}</button>)}</div>
    <Q q={list}>{(ps) => ps.length ? <div className="prodgrid">{ps.map((p) => <Card key={p._id} pad={false} className="prodc"><button style={{ border: 0, background: 'none', padding: 0, cursor: 'pointer' }} onClick={() => setX(p)}><ProductArt code={p.code} line={p.lineId?.name} kg={p.kgPerBag} /></button><div><b>{p.name}</b><div className="xs muted">{p.code} · bao {num(p.kgPerBag)}kg</div></div><div className="row sp"><b style={{ color: 'var(--g700)', fontSize: 16 }}>{money(p.price)}</b><St m={STOCK_LABEL} v={p.stockLabel} /></div><Btn kind="p" sm block icon="cartPlus" busy={busy} onClick={() => add(p)}>Thêm vào giỏ</Btn></Card>)}</div> : <Empty icon="box">Không có sản phẩm</Empty>}</Q>
    {x && <Modal title={x.name} onClose={() => setX(null)} foot={<Btn kind="p" icon="cartPlus" busy={busy} onClick={() => add(x).then(() => setX(null))}>Thêm vào giỏ</Btn>}><div className="col gap12"><div style={{ height: 180 }}><ProductArt code={x.code} line={x.lineId?.name} kg={x.kgPerBag} /></div><div className="row sp"><b style={{ fontSize: 20, color: 'var(--g700)' }}>{money(x.price)} / bao</b><St m={STOCK_LABEL} v={x.stockLabel} /></div><div className="sm muted">{x.code} · {x.lineId?.name} · bao {num(x.kgPerBag)}kg · đặt tối thiểu {x.minQty} bao</div>{x.description && <p style={{ lineHeight: 1.6 }}>{x.description}</p>}{x.usage && <p style={{ lineHeight: 1.6 }}><b>Công dụng:</b> {x.usage}</p>}{[...x.images, ...x.documents].length > 0 && <Files ids={[...x.images, ...x.documents]} />}</div></Modal>}</Page>;
}
