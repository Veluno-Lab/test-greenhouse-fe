type T = { id: number; text: string; err?: boolean };
let list: T[] = [], seq = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export const toasts = { get: () => list, sub: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; } };
export function toast(text: string, err = false) {
  const id = ++seq;
  list = [...list.slice(-3), { id, text, err }]; emit();
  setTimeout(() => { list = list.filter((t) => t.id !== id); emit(); }, err ? 5500 : 3000);
}
