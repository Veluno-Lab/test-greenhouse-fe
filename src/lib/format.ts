import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
dayjs.extend(isoWeek);
export { dayjs };
const nf = (d: number, min = 0) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: min });
export const num = (n?: number | null, d = 3) => (n === null || n === undefined || Number.isNaN(n) ? '—' : nf(d).format(n));
export const money = (n?: number | null) => (n === null || n === undefined ? '—' : `${nf(0).format(n)} đ`);
export const vnd = (n?: number | null) => num(n, 0);
/** Rút gọn cho KPI: [giá trị, đơn vị] */
export const short = (n = 0): [string, string] => { const a = Math.abs(n); return a >= 1e9 ? [nf(2).format(n / 1e9), 'tỷ đ'] : a >= 1e6 ? [nf(1).format(n / 1e6), 'tr đ'] : [nf(0).format(n), 'đ']; };
export const shortStr = (n = 0) => short(n).join(' ');
export const ton = (kg?: number | null, d = 1) => (kg === null || kg === undefined ? '—' : nf(d, d).format(kg / 1000));
export const pct3 = (n?: number | null) => (n === null || n === undefined ? '—' : `${nf(3, 3).format(n)} %`);
export const kg2 = (n?: number | null) => (n === null || n === undefined ? '—' : nf(2, 2).format(n));
export const date = (d?: string | Date | null) => (d ? dayjs(d).format('DD/MM/YYYY') : '—');
export const dm = (d?: string | Date | null) => (d ? dayjs(d).format('DD/MM') : '—');
export const dt = (d?: string | Date | null) => (d ? dayjs(d).format('HH:mm · DD/MM/YYYY') : '—');
export const iso = (d: dayjs.ConfigType = undefined) => dayjs(d).format('YYYY-MM-DD');
export const weekKey = (d: dayjs.ConfigType = undefined) => `${dayjs(d).isoWeekYear()}-W${String(dayjs(d).isoWeek()).padStart(2, '0')}`;
export const weekStart = (k: string) => dayjs(`${k.slice(0, 4)}-01-04`).isoWeek(Number(k.slice(-2))).startOf('isoWeek');
export const weekLabel = (k: string) => { const s = weekStart(k); return `Tuần ${Number(k.slice(-2))} · ${s.format('DD/MM')} – ${s.add(6, 'day').format('DD/MM/YYYY')}`; };
export const initials = (n = '') => n.split(' ').filter(Boolean).slice(-2).map((x) => x[0]).join('').toUpperCase();
const COLORS = ['var(--g900)', 'var(--g600)', '#8A5A1C', '#36536B', '#5E6E7E', '#7A3E3E', '#4A5560'];
export const colorOf = (s = '') => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
export const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/** Tiêu đề đơn để nhận ra ngay đơn của đại lý nào: "Tên đại lý_Mã đơn". */
export const orderTitle = (code: string, dealerName?: string) => (dealerName ? `${dealerName}_${code}` : code);
