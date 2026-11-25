import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { post, qs } from '../../api/client';
import { useAct, useGet } from '../../api/hooks';
import { Btn, Card, Empty, Icon, Page, Pager, Q, Tabs } from '../../components/ui';
import { dt } from '../../lib/format';

export default function Notifications() {
  const [tab, setTab] = useState<'all' | 'unread'>('all'), [page, setPage] = useState(1), nav = useNavigate(), { run, busy } = useAct();
  const q = useGet(`/notifications${qs({ page, limit: 30, status: tab === 'unread' ? 'unread' : '' })}`, { keep: true });
  return <Page title="Thông báo" acts={<Btn icon="check" busy={busy} onClick={() => run(() => post('/notifications/read-all'), 'Đã đọc tất cả')}>Đọc tất cả</Btn>}><Card pad={false}><Tabs value={tab} onChange={(k) => { setTab(k); setPage(1); }} tabs={[{ k: 'all', label: 'Tất cả' }, { k: 'unread', label: 'Chưa đọc', n: q.data?.unread }]} />
    <Q q={q}>{(d) => <>{d.items.map((x: any) => <button key={x._id} className="litem" onClick={() => { if (!x.read) void run(() => post(`/notifications/${x._id}/read`)); if (x.link) nav(x.link); }}><span className={`ico${x.read ? '' : ' unread'}`}><Icon n="bell" size={18} /></span><div className="grow"><div className={x.read ? '' : 'b'}>{x.title}</div>{x.body && <div className="sm muted">{x.body}</div>}</div><span className="xs muted">{dt(x.createdAt)}</span></button>)}{!d.items.length && <Empty icon="bell">Không có thông báo</Empty>}<Pager page={page} limit={30} total={d.total} onPage={setPage} /></>}</Q></Card></Page>;
}
