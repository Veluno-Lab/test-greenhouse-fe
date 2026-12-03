import { useSyncExternalStore } from 'react';

/** red = mặc định: màu chủ đạo đỏ;
 *  blue = xanh dương theo logo đối tác (mặc định cũ);
 *  black = chữ đen, nút màu xanh lá; green = chữ menu / liên kết màu xanh lá. */
export type Theme = 'black' | 'green' | 'blue' | 'red';
export const THEMES: Theme[] = ['red', 'blue', 'black', 'green'];
export const THEME_LABEL: Record<Theme, string> = { red: 'Đỏ (mặc định)', blue: 'Xanh dương', black: 'Xanh lá – chữ đen', green: 'Xanh lá – chữ xanh' };
export const THEME_DOT: Record<Theme, string> = { black: '#000', green: '#19663F', blue: '#0061EC', red: '#D92D20' };
const KEY = 'gh.theme', subs = new Set<() => void>();
const load = (): Theme => { try { const v = localStorage.getItem(KEY) as Theme; return THEMES.includes(v) ? v : 'red'; } catch { return 'red'; } };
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
