import { useSyncExternalStore } from 'react';

/** black = mặc định: chữ đen, nút và logo màu xanh; green = chữ menu / liên kết màu xanh. */
export type Theme = 'green' | 'black';
export const THEME_LABEL: Record<Theme, string> = { black: 'Chữ đen (mặc định)', green: 'Chữ xanh' };
const KEY = 'gh.theme', subs = new Set<() => void>();
const load = (): Theme => { try { return localStorage.getItem(KEY) === 'green' ? 'green' : 'black'; } catch { return 'black'; } };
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
