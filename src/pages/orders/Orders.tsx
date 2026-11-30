import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { download, qs } from '../../api/client';
import { useGet } from '../../api/hooks';
import { useSession } from '../../api/session';
import { Card, Dl, Filter, Icon, Page, Pager, Search, St, Table, Tabs, Col } from '../../components/ui';
import { LevelChip } from '../../components/blocks';
import { date, dayjs, dt, num, orderTitle, ton, vnd, weekKey } from '../../lib/format';
import { DEALER_ORDER, ORDER, PAY } from '../../lib/status';

/** Đại lý: tab theo trạng thái rút gọn (tham số stage). */
const DEALER_TABS: [string, string][] = [['all', 'Tất cả'], ...Object.entries(DEALER_ORDER).map(([k, v]) => [k, v[0]] as [string, string])];
const TABS: [string, string, string][] = [['all', 'Tất cả', ''], ['kt', 'Chờ KT duyệt', 'CHO_KE_TOAN'], ['bs', 'Cần bổ sung', 'CAN_BO_SUNG'], ['bgd', 'Chờ BGĐ', 'CHO_BGD'], ['sx', 'Chờ sản xuất', 'CHO_SAN_XUAT'], ['ss', 'Sẵn sàng giao', 'SAN_SANG_GIAO'], ['dg', 'Đang giao', 'DANG_GIAO,DA_GIAO'], ['ht', 'Hoàn thành', 'HOAN_THANH'], ['x', 'Từ chối / hủy', 'TU_CHOI,DA_HUY']];
export default function Orders() {
  const { can, is } = useSession(), [sp, setSp] = useSearchParams(), nav = useNavigate(), dealer = is('DEALER');
  const def = is('ACC_OFFICE') ? 'CHO_KE_TOAN' : is('FACTORY') ? 'CHO_SAN_XUAT' : is('ACC_WH') ? 'SAN_SANG_GIAO' : '', status = dealer ? '' : sp.get('status') ?? def, stage = dealer ? sp.get('stage') ?? '' : '';
  const [q, setQ] = useState(''), [rep, setRep] = useState(''), [week, setWeek] = useState(''), [pay, setPay] = useState(''), [page, setPage] = useState(1);
  const list = useGet(`/orders${qs({ status, stage, q, salesRepId: rep, week, paymentStatus: pay, page, limit: 25 })}`, { keep: true }), reps = useGet<any[]>(can('dealer.read') && !is('SALES') ? '/users/sales-reps' : null);
  const cnt = (s: string) => (s ? s.split(',').reduce((a, k) => a + (list.data?.counts[k] ?? 0), 0) : Object.values(list.data?.counts ?? {}).reduce((a: number, b: any) => a + b, 0)) as number;
  const weeks = Array.from({ length: 6 }, (_, i) => weekKey(dayjs().add(i - 1, 'week')));
  const cols: Col<any>[] = [
    { h: dealer ? 'Mã đơn' : 'Đơn hàng', cell: (o) => <><b>{dealer ? o.code : orderTitle(o.code, o.dealerId?.name)}</b>{!dealer && <div className="sub">{o.dealerId?.code} · {o.dealerId?.salesRepId?.name}</div>}{o.onBehalf && <div className="sub">NVKD tạo thay</div>}{['MOI', 'TIEP_NHAN'].includes(o.changeRequest?.status) && <div className="sub" style={{ color: 'var(--warn)' }}>Có yêu cầu {o.changeRequest.type === 'HUY' ? 'hủy' : 'sửa'}</div>}</> },
    { h: 'Ngày gửi', cell: (o) => dt(o.submittedAt) }, { h: 'Giao', cell: (o) => <>{date(o.schedules?.[0]?.date)}{o.schedules?.length > 1 && <div className="sub">{o.schedules.length} đợt</div>}</> }, { h: 'Tấn', r: true, cell: (o) => ton(o.totalKg) }, { h: 'Giá trị', r: true, cell: (o) => <b>{vnd(o.total)}</b> },
    ...(!dealer && list.data?.items.some((o: any) => o.creditCheck) ? [{ h: 'Đối chiếu hạn mức', cell: (o: any) => (o.creditCheck ? <><LevelChip level={o.creditCheck.level} /><div className="sub">{num(o.creditCheck.pct, 1)}%{o.creditCheck.overdue > 0 && ` · quá hạn ${vnd(o.creditCheck.overdue)}`}</div></> : '—') }] : []),
    { h: 'Trạng thái', cell: (o) => (dealer ? <St m={DEALER_ORDER} v={o.dealerStage} /> : <St m={ORDER} v={o.status} />) }, { h: 'Thanh toán', cell: (o) => <St m={PAY} v={o.paymentStatus} /> },
  ];
  return <Page crumb={['Bán hàng', 'Đơn hàng']} title={dealer ? 'Đơn hàng của tôi' : 'Quản lý đơn hàng'} acts={<>{can('report.export') && <Dl onClick={() => download('/reports/exports/orders')}>Xuất Excel</Dl>}{can('order.create') && <Link className="btn btn-p" to={dealer ? '/catalog' : '/orders/new'}><Icon n="plus" />{dealer ? 'Đặt hàng' : 'Tạo đơn thay đại lý'}</Link>}</>}>
    <Card pad={false}>{dealer
      ? <Tabs value={stage || 'all'} onChange={(k) => { setSp(k === 'all' ? {} : { stage: k }, { replace: true }); setPage(1); }} tabs={DEALER_TABS.map(([k, label]) => ({ k, label, n: list.data?.stageCounts ? (k === 'all' ? Object.values<number>(list.data.stageCounts).reduce((a, b) => a + b, 0) : list.data.stageCounts[k] ?? 0) : undefined }))} />
      : <Tabs value={TABS.find((t) => t[2] === status)?.[0] ?? 'all'} onChange={(k) => { setSp({ status: TABS.find((t) => t[0] === k)![2] }, { replace: true }); setPage(1); }} tabs={TABS.map(([k, label, s]) => ({ k, label, n: list.data ? cnt(s) : undefined }))} />}
      <div className="filters"><Search value={q} onChange={(v) => { setQ(v); setPage(1); }} ph="Mã đơn, đại lý…" />{reps.data && <Filter value={rep} onChange={(v) => { setRep(v); setPage(1); }} ph="NVKD: Tất cả" opts={reps.data.map((r) => [r._id, r.name])} />}<Filter value={week} onChange={(v) => { setWeek(v); setPage(1); }} ph="Tuần giao: Tất cả" opts={weeks.map((w) => [w, `Tuần ${Number(w.slice(-2))}`])} /><Filter value={pay} onChange={(v) => { setPay(v); setPage(1); }} ph="Thanh toán: Tất cả" opts={Object.entries(PAY).map(([k, v]) => [k, v[0]])} /></div>
      <Table cols={cols} rows={list.data?.items} q={list} onRow={(o) => nav(`/orders/${o._id}`)} empty="Không có đơn hàng ở trạng thái này" emptyIcon="orders" />{list.data && <Pager page={page} limit={25} total={list.data.total} onPage={setPage} />}</Card></Page>;
}
