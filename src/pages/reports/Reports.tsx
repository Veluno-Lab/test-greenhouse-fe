import { useState } from 'react';
import { download, qs } from '../../api/client';
import { useGet } from '../../api/hooks';
import { Card, Dl, Field, Icon, Inp, Page, Q } from '../../components/ui';
import { dayjs, iso } from '../../lib/format';

const DESC: Record<string, string> = { orders: 'Chi tiết dòng đơn, trạng thái, thanh toán', debts: 'Khoản phải thu theo đơn / đợt, hạn và tuổi nợ', dealers: 'Hồ sơ, hạn mức, công nợ từng đại lý', stock: 'Tồn, đã cấp, giữ đơn, khả dụng', movements: 'Sổ cái biến động kho', inout: 'Tồn đầu, nhập, xuất, tồn cuối', kpi: 'Doanh số, thu tiền, đại lý mới, thu hồi nợ', production: 'Sản lượng theo mẻ, lệnh, sản phẩm', consumption: 'Cân thực tế so với định mức', shipments: 'Xuất giao theo đơn, số lô', purchases: 'Đề xuất, đã nhận, dự kiến về', leads: 'Khách hàng tiềm năng và giai đoạn', quality: 'Kết quả KCS, cường độ, cảnh báo' };
export default function Reports() {
  const [from, setFrom] = useState(iso(dayjs().startOf('month'))), [to, setTo] = useState(iso()), q = useGet<any[]>('/reports/exports');
  return <Page crumb={['Báo cáo', 'Báo cáo & xuất Excel']} title="Báo cáo & xuất Excel"><Card title="Kỳ báo cáo"><div className="fgrid" style={{ maxWidth: 520 }}><Field label="Từ ngày"><Inp type="date" value={from} onChange={setFrom} /></Field><Field label="Đến ngày"><Inp type="date" value={to} onChange={setTo} /></Field></div></Card><Q q={q}>{(l) => <div className="grid g3">{l.map((r) => <Card key={r.key}><div className="col gap10"><div className="row gap10"><span className="mini-av" style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--g100)', color: 'var(--g700)' }}><Icon n="chart" size={18} /></span><b>{r.name}</b></div><span className="sm muted">{DESC[r.key]}</span><div><Dl onClick={() => download(`/reports/exports/${r.key}${qs({ from, to })}`)}>Xuất Excel</Dl></div></div></Card>)}</div>}</Q></Page>;
}
