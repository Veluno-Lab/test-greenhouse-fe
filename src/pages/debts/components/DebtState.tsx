import { Chip } from '../../../components/ui';

export const DebtState = ({ o }: { o: any }) => (o.remaining === 0 ? <Chip tone="ok">Đã thanh toán</Chip> : o.overdueDays > 0 ? <Chip tone="bad">Quá hạn {o.overdueDays} ngày{o.partial && ' · TT 1 phần'}</Chip> : o.daysLeft <= 3 ? <Chip tone="warn">{o.daysLeft === 0 ? 'Đến hạn hôm nay' : `Còn ${o.daysLeft} ngày`}{o.partial && ' · TT 1 phần'}</Chip> : <Chip tone="info">Chưa đến hạn{o.partial && ' · TT 1 phần'}</Chip>);
