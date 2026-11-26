import { num } from '../lib/format';

const niceMax = (v: number) => { if (v <= 0) return 1; const p = 10 ** Math.floor(Math.log10(v)); const n = v / p; return (n <= 1 ? 1 : n <= 1.5 ? 1.5 : n <= 2 ? 2 : n <= 3 ? 3 : n <= 5 ? 5 : n <= 8 ? 8 : 10) * p; };
/** Biểu đồ cột nhóm theo design system; di chuột xem giá trị. */
export function BarChart({ labels, series, names, colors, w = 640, h = 230, fmt = (v: number) => num(v, 1) }: { labels: string[]; series: number[][]; names: string[]; colors: string[]; w?: number; h?: number; fmt?: (v: number) => string }) {
  const L = 48, R = 8, T = 12, B = 28, pw = w - L - R, ph = h - T - B, max = niceMax(Math.max(0, ...series.flat()) * 1.05), gw = pw / Math.max(1, labels.length), bw = Math.min(26, (gw * 0.62) / series.length);
  return <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block', fontFamily: 'BVP' }} role="img">
    {[0, 1, 2, 3, 4].map((k) => { const y = T + ph - (ph * k) / 4; return <g key={k}><line x1={L} x2={w - R} y1={y} y2={y} stroke={k ? '#EEF1F3' : '#D5DBDF'} /><text x={L - 8} y={y + 4} fontSize="11" fill="#7A858F" textAnchor="end">{fmt((max * k) / 4)}</text></g>; })}
    {labels.map((lb, i) => { const gx = L + gw * i + gw / 2; return <g key={i}>{series.map((a, j) => { const v = a[i] ?? 0, bh = (ph * v) / max, x = gx - (series.length * bw + (series.length - 1) * 3) / 2 + j * (bw + 3), y = T + ph - bh, r = Math.min(4, bh); return <path key={j} d={`M${x},${y + bh} V${y + r} q0,-${r} ${r},-${r} H${x + bw - r} q${r},0 ${r},${r} V${y + bh}z`} style={{ fill: colors[j] }}><title>{`${lb} · ${names[j]}: ${fmt(v)}`}</title></path>; })}<text x={gx} y={h - 8} fontSize="11" fill="#7A858F" textAnchor="middle">{lb}</text></g>; })}
  </svg>;
}
export const Legend = ({ items }: { items: [string, string][] }) => <div className="legend">{items.map(([n, c]) => <span key={n}><i style={{ background: c }} />{n}</span>)}</div>;
export function Donut({ values, colors, names, size = 150, thick = 20, center, sub }: { values: number[]; colors: string[]; names: string[]; size?: number; thick?: number; center?: string; sub?: string }) {
  const r = (size - thick) / 2, C = 2 * Math.PI * r, tot = values.reduce((a, b) => a + b, 0) || 1;
  let off = 0;
  return <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ display: 'block', fontFamily: 'BVP', flex: 'none' }}><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EEF1F3" strokeWidth={thick} /><g transform={`rotate(-90 ${size / 2} ${size / 2})`}>{values.map((v, i) => { const len = (C * v) / tot, o = off; off += len; return v ? <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" style={{ stroke: colors[i] }} strokeWidth={thick} strokeDasharray={`${Math.max(len - 2, 1)} ${C}`} strokeDashoffset={-o}><title>{`${names[i]}: ${v}`}</title></circle> : null; })}</g>{center && <text x="50%" y={size / 2 + 2} textAnchor="middle" fontSize={size / 7} fontWeight="700" fill="#1D2731">{center}</text>}{sub && <text x="50%" y={size / 2 + size / 9} textAnchor="middle" fontSize={size / 14} fill="#7A858F">{sub}</text>}</svg>;
}
/** Ảnh bao sản phẩm vẽ theo mã. */
export function ProductArt({ code, line, kg }: { code: string; line?: string; kg?: number }) {
  const c = /keo/i.test(line ?? '') ? '#19663F' : /thấm/i.test(line ?? '') ? '#2B6CB0' : /kỹ thuật/i.test(line ?? '') ? '#4A5560' : '#8A5A1C';
  return <div className="pimg"><svg viewBox="0 0 120 120" style={{ height: '100%', width: 'auto' }}><ellipse cx="60" cy="112" rx="34" ry="4" fill="rgba(0,0,0,.12)" /><path d="M28 16c10 3 54 3 64 0l4 94c-12 3-60 3-72 0z" fill="#fff" stroke="#D5DBDF" /><path d="M27 38h66l1.6 36H25.4z" fill={c} /><text x="60" y="31" fontWeight="800" fontSize="8" fill={c} textAnchor="middle">GREEN HOUSE</text><text x="60" y="60" fontWeight="800" fontSize="13" fill="#fff" textAnchor="middle">{code.replace('GH-', '')}</text><text x="60" y="92" fontWeight="700" fontSize="10" fill="#6B7680" textAnchor="middle">{kg} kg</text></svg></div>;
}
