import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { post, qs } from '../../api/client';
import { useAct, useGet } from '../../api/hooks';
import { useSession } from '../../api/session';
import { Ask, Btn, Card, Empty, Files, KV, Page, Pager, Q, Search, St, Table, Timeline } from '../../components/ui';
import { date, money, num } from '../../lib/format';
import { ACTIVITY, LEAD } from '../../lib/status';
import { LeadModal } from './components/LeadModal';
import { ActivityModal } from './components/ActivityModal';
import { SurveyModal } from './components/SurveyModal';

function Detail({ id }: { id: string }) {
  const q = useGet(`/leads/${id}`), { can } = useSession(), { busy, run } = useAct(), [m, setM] = useState(''), nav = useNavigate();
  return <Q q={q}>{(l) => { const edit = can('lead.manage') && ['MOI', 'DA_LIEN_HE', 'DA_KHAO_SAT'].includes(l.stage);
    return <Card title={l.name} extra={<St m={LEAD} v={l.stage} />}><div className="col gap16"><KV rows={[['Mã', l.code], ['Liên hệ', `${l.contact} · ${l.phone}`], ['Khu vực', l.region], ['Địa chỉ', l.address ?? '—'], ['Mã số thuế', l.taxCode ?? '—'], ['Nguồn', l.source ?? '—'], ['Tiềm năng', l.potentialTon ? `${num(l.potentialTon)} tấn/tháng` : '—'], ['NVKD', l.ownerId?.name], ...(l.note ? [['Ghi chú', l.note] as [string, string]] : []), ...(l.stopReason ? [['Lý do ngừng', l.stopReason] as [string, string]] : [])]} />
      {edit && <div className="row gap8" style={{ flexWrap: 'wrap' }}><Btn sm kind="p" icon="phone" onClick={() => setM('act')}>Ghi hoạt động</Btn><Btn sm icon="clipboard" onClick={() => setM('survey')}>{l.survey ? 'Sửa khảo sát' : 'Khảo sát'}</Btn>{l.stage === 'DA_KHAO_SAT' && <Btn sm kind="g" icon="userPlus" onClick={() => nav(`/crm/requests/new?lead=${id}`)}>Lập đề xuất mở đại lý</Btn>}<Btn sm icon="edit" onClick={() => setM('edit')}>Sửa</Btn><Btn sm kind="d" onClick={() => setM('stop')}>Ngừng theo dõi</Btn></div>}{can('lead.manage') && l.stage === 'NGUNG_THEO_DOI' && <Btn sm busy={busy} onClick={() => run(() => post(`/leads/${id}/reopen`), 'Đã mở lại')}>Theo dõi lại</Btn>}
      {l.survey && <div className="col gap8"><b className="sm">Khảo sát {date(l.survey.date)}</b><KV rows={[['Sản lượng dự kiến', `${num(l.survey.expectedTon)} tấn/tháng`], ['Kho bãi', l.survey.warehouse ?? '—'], ['Doanh thu', l.survey.revenue ? money(l.survey.revenue) : '—'], ['Thanh toán', l.survey.paymentHistory ?? '—'], ['Quan tâm', l.survey.lineIds.map((x: any) => x.name).join(', ') || '—']]} /><Files ids={[...l.survey.photos, ...l.survey.license]} /></div>}
      <div><b className="sm">Hoạt động</b><div style={{ height: 10 }} /><Timeline items={[...l.activities].reverse().map((a: any) => ({ icon: a.type === 'GOI' ? 'phone' : a.type === 'KHAO_SAT' ? 'clipboard' : 'users', text: <><b>{ACTIVITY[a.type]}</b> · {date(a.date)} · {a.byName}</>, note: `${a.content}${a.nextAction ? ` → ${a.nextAction} (${date(a.nextDate)})` : ''}` }))} /></div></div>
      {m === 'act' && <ActivityModal id={id} onClose={() => setM('')} />}{m === 'survey' && <SurveyModal l={l} onClose={() => setM('')} />}{m === 'edit' && <LeadModal l={l} onClose={() => setM('')} />}{m === 'stop' && <Ask title="Ngừng theo dõi" label="Lý do" required danger busy={busy} onClose={() => setM('')} onOk={async (reason) => { if (await run(() => post(`/leads/${id}/stop`, { reason }), 'Đã ngừng theo dõi')) setM(''); }} />}</Card>; }}</Q>;
}
export default function Leads() {
  const { can } = useSession(), [stage, setStage] = useState(''), [q, setQ] = useState(''), [page, setPage] = useState(1), [sel, setSel] = useState<string | null>(null), [add, setAdd] = useState(false);
  const list = useGet(`/leads${qs({ status: stage, q, page, limit: 30 })}`, { keep: true }), id = sel ?? list.data?.items[0]?._id;
  return <Page crumb={['Kinh doanh', 'Khách hàng tiềm năng']} title="Khách hàng tiềm năng" acts={<>{can('dealerRequest.read') && <Link className="btn btn-s" to="/crm/requests">Đề xuất mở đại lý</Link>}{can('lead.manage') && <Btn kind="p" icon="plus" onClick={() => setAdd(true)}>Thêm khách hàng</Btn>}</>}>
    <div className="grid g6">{Object.entries(LEAD).map(([k, v]) => <button key={k} className="card kpi" style={{ textAlign: 'left', cursor: 'pointer', borderColor: stage === k ? 'var(--g600)' : undefined }} onClick={() => { setStage(stage === k ? '' : k); setPage(1); setSel(null); }}><div className="lbl">{v[0]}</div><div className="val">{list.data?.stages[k] ?? 0}</div></button>)}</div>
    <div className="grid g-main"><Card pad={false} style={{ alignSelf: 'start' }}><div className="filters"><Search value={q} onChange={(v) => { setQ(v); setPage(1); }} ph="Tên, SĐT, mã…" /></div><Table rows={list.data?.items} q={list} sel={(l: any) => l._id === id} onRow={(l: any) => setSel(l._id)} emptyIcon="userPlus" empty="Chưa có khách hàng" cols={[{ h: 'Khách hàng', cell: (l: any) => <><b>{l.name}</b><div className="sub">{l.code} · {l.contact}</div></> }, { h: 'SĐT', cell: (l: any) => l.phone }, { h: 'Khu vực', cell: (l: any) => l.region }, { h: 'Tiềm năng', r: true, cell: (l: any) => (l.potentialTon ? `${num(l.potentialTon)} t` : '—') }, { h: 'NVKD', cell: (l: any) => l.ownerId?.name }, { h: 'Giai đoạn', cell: (l: any) => <St m={LEAD} v={l.stage} /> }]} />{list.data && <Pager page={page} limit={30} total={list.data.total} onPage={setPage} />}</Card>{id ? <Detail key={id} id={id} /> : <Card><Empty icon="userPlus">Chọn khách hàng để xem chi tiết</Empty></Card>}</div>
    {add && <LeadModal onClose={() => setAdd(false)} />}</Page>;
}
