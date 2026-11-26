import { useSyncExternalStore } from 'react';

/** black = mặc định: chữ đen, nút và logo màu xanh lá; green = chữ menu / liên kết màu xanh lá;
 *  blue = chữ đen, màu chủ đạo xanh dương theo logo đối tác. */
export type Theme = 'black' | 'green' | 'blue';
export const THEMES: Theme[] = ['black', 'green', 'blue'];
export const THEME_LABEL: Record<Theme, string> = { black: 'Chữ đen (mặc định)', green: 'Chữ xanh lá', blue: 'Xanh dương theo logo' };
export const THEME_DOT: Record<Theme, string> = { black: '#000', green: '#19663F', blue: '#0061EC' };
const KEY = 'gh.theme', subs = new Set<() => void>();
const load = (): Theme => { try { const v = localStorage.getItem(KEY) as Theme; return THEMES.includes(v) ? v : 'black'; } catch { return 'black'; } };
let current = load();
const apply = () => { document.documentElement.dataset.theme = current; };
apply();

export function setTheme(t: Theme) {
  current = t;
  apply();
  try { localStorage.setItem(KEY, t); } catch { /* trình duyệt chặn lưu trữ */ }
  subs.forEach((f) => f());
}
export const useTheme = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => current);
