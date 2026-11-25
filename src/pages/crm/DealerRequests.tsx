import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { qs } from '../../api/client';
import { useGet } from '../../api/hooks';
import { Card, Page, Pager, Search, St, Table, Tabs } from '../../components/ui';
import { dt, shortStr } from '../../lib/format';
import { REQ } from '../../lib/status';

export default function DealerRequests() {
  const [st, setSt] = useState(''), [q, setQ] = useState(''), [page, setPage] = useState(1), nav = useNavigate(), list = useGet(`/dealer-requests${qs({ status: st, q, page, limit: 30 })}`, { keep: true });
  return <Page crumb={['Kinh doanh', 'Đề xuất mở đại lý']} title="Đề xuất mở đại lý"><Card pad={false}><Tabs value={st} onChange={(k) => { setSt(k); setPage(1); }} tabs={[{ k: '', label: 'Tất cả' }, ...Object.entries(REQ).map(([k, v]) => ({ k, label: v[0] }))]} /><div className="filters"><Search value={q} onChange={setQ} ph="Mã, tên…" /></div><Table rows={list.data?.items} q={list} onRow={(r: any) => nav(`/crm/requests/${r._id}`)} empty="Chưa có đề xuất. Lập đề xuất từ khách hàng đã khảo sát." emptyIcon="stamp" cols={[{ h: 'Mã', cell: (r: any) => <b>{r.code}</b> }, { h: 'Đại lý', cell: (r: any) => <><b>{r.name}</b><div className="sub">{r.region} · {r.representative}</div></> }, { h: 'NVKD', cell: (r: any) => r.salesRepId?.name }, { h: 'Hạn mức đề xuất', r: true, cell: (r: any) => shortStr(r.proposedLimit) }, { h: 'KT duyệt', r: true, cell: (r: any) => (r.approvedLimit !== undefined ? shortStr(r.approvedLimit) : '—') }, { h: 'Ngày lập', cell: (r: any) => dt(r.createdAt) }, { h: 'Trạng thái', cell: (r: any) => <St m={REQ} v={r.status} /> }, { h: 'Đại lý tạo', cell: (r: any) => r.dealerId?.code ?? '—' }]} />{list.data && <Pager page={page} limit={30} total={list.data.total} onPage={setPage} />}</Card></Page>;
}
