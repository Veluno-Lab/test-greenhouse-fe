import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGet } from '../../api/hooks';
import { useSession } from '../../api/session';
import { BarChart, Donut, Legend } from '../../components/charts';
import { Alert, Bar, Card, Chip, Icon, Kpi, Page, Person, Q, Seg, Table } from '../../components/ui';
import { dayjs, num, short, shortStr, ton } from '../../lib/format';

type P = 'week' | 'month' | 'quarter';
const ST: [string, string, string][] = [['Chờ KT duyệt', 'CHO_KE_TOAN,CAN_BO_SUNG,CHO_BGD', '#B45309'], ['Chờ sản xuất', 'CHO_SAN_XUAT', '#2563EB'], ['Sẵn sàng giao', 'SAN_SANG_GIAO', 'var(--g500)'], ['Đang giao', 'DANG_GIAO,DA_GIAO', '#C8892B'], ['Hoàn thành', 'HOAN_THANH', '#A3ACB4']];
export default function Dashboard() {
  const [period, setPeriod] = useState<P>('month'), { can } = useSession(), q = useGet(`/reports/executive?period=${period}`, { keep: true, refetchInterval: 120_000 });
  const now = dayjs(), name = { week: `Tuần ${now.isoWeek()}`, month: `Tháng ${now.format('MM/YYYY')}`, quarter: `Quý ${Math.floor(now.month() / 3) + 1}` };
  return <Page crumb={['Tổng quan', 'Dashboard điều hành']} title="Dashboard điều hành" acts={<><Seg value={period} onChange={setPeriod} opts={[['week', name.week], ['month', name.month], ['quarter', name.quarter]]} />{can('report.export') && <Link className="btn btn-s" to="/reports"><Icon n="download" />Xuất báo cáo</Link>}</>}>
    <Q q={q}>{(d) => {
      const sc = (keys: string) => keys.split(',').reduce((a, k) => a + (d.orders[k] ?? 0), 0), open = ST.slice(0, 4).reduce((a, s) => a + sc(s[1]), 0);
      const [rv, ru] = short(d.revenue), p = d.production, alerts: { tone: 'bad' | 'warn' | 'info'; icon?: any; text: React.ReactNode; to: string }[] = [];
      for (const s of p?.shortages ?? []) alerts.push({ tone: 'bad', to: '/planning', text: <><b>Thiếu {s.name}</b> cho {p.planCode}: thiếu {num(s.shortage)} {s.unit}. {s.handledBy ?? 'Chưa có đề xuất mua'}</> });
      for (const b of (p?.failed ?? []).slice(0, 3)) alerts.push({ tone: 'bad', icon: 'flask', to: `/production/${b.productionOrderId}`, text: <>Mẻ <b>{b.lotNo}</b> không đạt KCS, đang giữ lại.</> });
      for (const b of (p?.waitQc ?? []).slice(0, 3)) alerts.push({ tone: 'warn', icon: 'flask', to: `/production/${b.productionOrderId}?batch=${b.seq}`, text: <>Mẻ <b>{b.lotNo}</b> chờ KCS.</> });
      for (const x of d.debt?.overdueDealers ?? []) alerts.push({ tone: 'warn', icon: 'wallet', to: `/debts?dealer=${x._id}`, text: <><b>{x.name}</b> có {x.orders} đơn quá hạn, lâu nhất {x.days} ngày ({shortStr(x.overdue)}).</> });
      if (d.approvalsWaiting) alerts.push({ tone: 'info', icon: 'stamp', to: '/approvals', text: <>{d.approvalsWaiting} yêu cầu đang chờ bạn phê duyệt.</> });
      return <>
        <div className="grid g6">
          {d.debt && <Kpi icon="trend" label={`Doanh số ${name[period].toLowerCase()}`} value={rv} unit={ru} tone="up" sub={d.target ? `${num((d.revenue / d.target) * 100, 1)}% kế hoạch ${shortStr(d.target)}` : 'Chưa giao chỉ tiêu'} to={can('kpi.read') ? '/kpi' : '/orders'} />}
          {d.debt && <Kpi icon="wallet" color="s" label="Công nợ phải thu" value={short(d.debt.total.amount)[0]} unit={short(d.debt.total.amount)[1]} sub={`${d.debt.total.orders} đơn chưa thanh toán`} to="/debts" />}
          {d.debt && <Kpi icon="alert" color="b" label="Nợ quá hạn" value={short(d.debt.overdue.amount)[0]} unit={short(d.debt.overdue.amount)[1]} tone="down" sub={`${d.debt.overdue.orders} đơn · ${d.debt.overdue.dealers} đại lý`} to="/debts" />}
          {p && <Kpi icon="factory" color="i2" label={`Sản lượng tuần ${Number(p.week.slice(-2))}`} value={ton(p.actualKg)} unit={`/ ${ton(p.plannedKg, 0)} tấn`} sub={p.plannedKg ? `${num((p.actualKg / p.plannedKg) * 100, 1)}% kế hoạch` : 'Chưa có kế hoạch'} to="/factory" />}
          <Kpi icon="orders" color="w2" label="Đơn đang xử lý" value={open} sub={`${sc(ST[0][1])} chờ duyệt · ${sc(ST[1][1])} chờ SX · ${sc(ST[3][1])} đang giao`} to="/orders" />
          <Kpi icon="stamp" label="Chờ tôi phê duyệt" value={d.approvalsWaiting} sub={<>Mở trung tâm phê duyệt <Icon n="arrowR" /></>} tone="up" to="/approvals" />
        </div>
        <div className="grid g-main">
          {d.debt && <Card title="Doanh số giao hàng theo tuần (triệu đ)" extra={<Legend items={[['Thực tế', 'var(--g600)'], ['Kế hoạch', 'var(--g200)']]} />}><BarChart labels={d.revenueByWeek.map((w: any) => w.week)} series={[d.revenueByWeek.map((w: any) => w.actual / 1e6), d.revenueByWeek.map((w: any) => w.plan / 1e6)]} names={['Thực tế', 'Kế hoạch']} colors={['var(--g600)', 'var(--g200)']} fmt={(v) => num(v, 0)} /></Card>}
          {p && <Card title={`Sản xuất theo dòng sản phẩm – tuần ${Number(p.week.slice(-2))} (tấn)`} extra={<Legend items={[['Thực tế', '#2563EB'], ['Kế hoạch', '#C8DAFD']]} />}><BarChart w={520} labels={p.byLine.map((l: any) => l.name.replace('Vữa xây và vữa trát', 'Vữa xây, trát'))} series={[p.byLine.map((l: any) => l.actualKg / 1000), p.byLine.map((l: any) => l.plannedKg / 1000)]} names={['Thực tế', 'Kế hoạch']} colors={['#2563EB', '#C8DAFD']} /></Card>}
        </div>
        <div className="grid g3">
          {can('kpi.read') && <Card pad={false} title={`KPI nhân viên kinh doanh – tháng ${now.month() + 1}`} extra={<Link className="lnk" to="/kpi">Chi tiết</Link>}><Table cmp rows={d.kpi} cols={[{ h: 'Nhân viên', cell: (r: any) => <Person name={r.name} /> }, { h: 'Doanh số', r: true, cell: (r: any) => <b>{shortStr(r.revenue)}</b> }, { h: '% chỉ tiêu', cell: (r: any) => <div className="row gap8"><div style={{ width: 50 }}><Bar parts={[[r.revenuePct ?? 0, (r.revenuePct ?? 0) >= 80 ? 'var(--g600)' : 'var(--warn)']]} /></div><b>{num(r.revenuePct, 0)}%</b></div> }, { h: 'ĐL mới', r: true, cell: (r: any) => r.newDealers }]} /></Card>}
          <Card title="Đơn hàng theo trạng thái"><div className="row gap16" style={{ flexWrap: 'wrap' }}><Donut values={ST.map((s) => sc(s[1]))} names={ST.map((s) => s[0])} colors={ST.map((s) => s[2])} center={String(ST.reduce((a, s) => a + sc(s[1]), 0))} sub="đơn" /><div className="col gap8">{ST.map((s) => <Link key={s[0]} to={`/orders?status=${s[1]}`} className="sm row gap8" style={{ color: 'inherit', textDecoration: 'none' }}><span className="dot" style={{ background: s[2] }} />{s[0]} · <b>{sc(s[1])}</b></Link>)}</div></div></Card>
          <Card title="Cảnh báo cần chú ý" extra={alerts.length > 0 && <Chip tone="bad">{alerts.length}</Chip>}><div className="col gap10">{alerts.slice(0, 7).map((a, i) => <Link key={i} to={a.to} style={{ textDecoration: 'none' }}><Alert tone={a.tone} icon={a.icon}>{a.text}</Alert></Link>)}{!alerts.length && <Alert tone="ok">Không có cảnh báo.</Alert>}</div></Card>
        </div></>;
    }}</Q></Page>;
}
