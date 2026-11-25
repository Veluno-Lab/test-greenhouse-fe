import { num } from './format';

/** Diễn giải yêu cầu kỹ thuật của chỉ tiêu KCS. */
export const specText = (s: any) => (s.kind === 'RECORD' ? 'Ghi nhận' : s.kind === 'GTE' ? `≥ ${num(s.min)} ${s.unit}` : s.kind === 'LTE' ? `≤ ${num(s.max)} ${s.unit}` : `${num(s.min)} – ${num(s.max)} ${s.unit}`);
