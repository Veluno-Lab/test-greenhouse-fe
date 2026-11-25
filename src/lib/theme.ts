import { useSyncExternalStore } from 'react';

/** green = giao diện mặc định; black = chữ đen, nút và logo giữ màu xanh. */
export type Theme = 'green' | 'black';
export const THEME_LABEL: Record<Theme, string> = { green: 'Chữ xanh (mặc định)', black: 'Chữ đen' };
const KEY = 'gh.theme', subs = new Set<() => void>();
const load = (): Theme => { try { return localStorage.getItem(KEY) === 'black' ? 'black' : 'green'; } catch { return 'green'; } };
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
