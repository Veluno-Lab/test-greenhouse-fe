import { useState } from 'react';
import { patch } from '../../api/client';
import { useAct, useGet } from '../../api/hooks';
import { useSession } from '../../api/session';
import { Btn, Card, Field, Inp, NumInp, Page, Q, Sel, Switch } from '../../components/ui';

type F = [string, string, 'text' | 'num' | 'bool' | 'weekday', string?, number?];
const GROUPS: [string, F[]][] = [
  ['Thông tin công ty & tài khoản nhận thanh toán', [['companyName', 'Tên công ty', 'text'], ['companyAddress', 'Địa chỉ', 'text'], ['companyPhone', 'Điện thoại', 'text'], ['companyTaxCode', 'Mã số thuế', 'text'], ['bankName', 'Ngân hàng', 'text'], ['bankAccount', 'Số tài khoản', 'text'], ['bankHolder', 'Chủ tài khoản', 'text']]],
  ['Đơn hàng & công nợ', [['nearLimitPct', 'Ngưỡng gần hạn mức', 'num', '%'], ['autoReceiveDays', 'Tự xác nhận nhận hàng sau', 'num', 'ngày'], ['reserveWithinDays', 'Giữ hàng ngay cho đơn giao trong', 'num', 'ngày'], ['blockOverdueDays', 'Chặn đặt đơn khi quá hạn quá (0 = tắt)', 'num', 'ngày'], ['remindBeforeDays', 'Nhắc nợ trước hạn', 'num', 'ngày'], ['remindEveryDays', 'Nhắc lại sau hạn mỗi', 'num', 'ngày']]],
  ['Kế hoạch & sản xuất', [['cutoffWeekday', 'Ngày chốt đơn cho tuần sau', 'weekday'], ['cutoffHour', 'Giờ chốt', 'num', 'giờ'], ['workDaysPerWeek', 'Ngày làm việc / tuần', 'num', 'ngày'], ['capacityTonPerDay', 'Công suất', 'num', 'tấn/ngày', 1], ['batchKg', 'Khối lượng mẻ chuẩn', 'num', 'kg'], ['toleranceMainPct', 'Dung sai cân NVL chính', 'num', '%', 2], ['toleranceAdditivePct', 'Dung sai cân phụ gia', 'num', '%', 2], ['bagLossPct', 'Hao hụt đóng bao', 'num', '%', 2], ['planAdjustPct', 'Điều chỉnh kế hoạch không cần duyệt lại', 'num', '%', 1]]],
  ['Phê duyệt', [['creditBodPct', 'Tăng hạn mức quá … cần BGĐ', 'num', '%'], ['creditBodAmount', 'Hoặc tăng quá', 'num', 'đ'], ['purchaseBodAmount', 'Đề xuất mua dưới mức này GĐ nhà máy duyệt (0 = luôn trình BGĐ)', 'num', 'đ'], ['approvalSlaHours', 'Nhắc yêu cầu chờ duyệt quá', 'num', 'giờ'], ['allowSubstitute', 'Giám đốc còn lại được duyệt thay', 'bool']]],
];
const WDS: [string, string][] = [['1', 'Thứ Hai'], ['2', 'Thứ Ba'], ['3', 'Thứ Tư'], ['4', 'Thứ Năm'], ['5', 'Thứ Sáu'], ['6', 'Thứ Bảy'], ['7', 'Chủ nhật']];
export default function Settings() {
  const q = useGet('/settings'), { can } = useSession(), { busy, run } = useAct(), [v, setV] = useState<Record<string, any>>({}), ro = !can('config.manage');
  return <Page crumb={['Hệ thống', 'Cấu hình']} title="Cấu hình hệ thống" acts={!ro && <Btn kind="p" icon="check" busy={busy} disabled={!Object.keys(v).length} onClick={async () => { if (await run(() => patch('/settings', v), 'Đã lưu cấu hình')) setV({}); }}>Lưu cấu hình</Btn>}><Q q={q}>{(s) => <>{GROUPS.map(([g, fs]) => <Card key={g} title={g}><div className="fgrid c3">{fs.map(([k, l, t, suf, dec]) => { const x = v[k] ?? s[k], set = (y: unknown) => setV({ ...v, [k]: y }); return <Field key={k} label={l}>{t === 'text' ? <Inp value={x} disabled={ro} onChange={set} /> : t === 'bool' ? <Switch on={!!x} onChange={(y) => !ro && set(y)} /> : t === 'weekday' ? <Sel value={String(x)} disabled={ro} onChange={(y) => set(Number(y))} opts={WDS} /> : <NumInp value={x} dec={dec ?? 0} suf={suf} disabled={ro} onChange={(y) => set(y ?? 0)} />}</Field>; })}</div></Card>)}</>}</Q></Page>;
}
