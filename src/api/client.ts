/** Lớp gọi API: access token giữ trong bộ nhớ, refresh token ở cookie httpOnly; tự làm mới phiên khi 401. */
export const API = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api/v1';
export interface SessionUser { id: string; username: string; name: string; roles: string[]; roleNames: string[]; dealerId?: string; permissions: string[]; mustChangePassword: boolean }
export class ApiError extends Error { constructor(public status: number, message: string, public messages: string[] = [], public code?: string) { super(message); } }

let token = '';
let onExpired: () => void = () => undefined;
let refreshing: Promise<SessionUser | null> | null = null;
export const setToken = (t: string) => { token = t; };
export const setOnExpired = (f: () => void) => { onExpired = f; };

/** Nhiều request 401 cùng lúc chỉ làm mới một lần. */
export function refresh(): Promise<SessionUser | null> {
  refreshing ??= fetch(`${API}/auth/refresh`, { method: 'POST', credentials: 'include' })
    .then(async (r) => { if (!r.ok) return null; const d = await r.json(); token = d.accessToken; return d.user as SessionUser; })
    .finally(() => { setTimeout(() => { refreshing = null; }, 0); });
  return refreshing;
}
async function raw(path: string, init: RequestInit, retry = true): Promise<Response> {
  let r: Response;
  try { r = await fetch(API + path, { ...init, credentials: 'include', headers: { ...(init.headers ?? {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) } }); }
  catch { throw new ApiError(0, 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'); }
  if (r.status === 401 && retry && !path.startsWith('/auth/login')) {
    if (await refresh().catch(() => null)) return raw(path, init, false);
    token = ''; onExpired();
  }
  if (!r.ok) {
    const d = await r.json().catch(() => null);
    const ms: string[] = Array.isArray(d?.message) ? d.message : d?.message ? [d.message] : [`Lỗi máy chủ (${r.status})`];
    throw new ApiError(r.status, ms.join('; '), ms, d?.code);
  }
  return r;
}
async function json<T>(method: string, path: string, body?: unknown): Promise<T> {
  const r = await raw(path, { method, ...(body !== undefined ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
  const t = await r.text();
  return (t ? JSON.parse(t) : null) as T;
}
export const get = <T = any>(p: string) => json<T>('GET', p);
export const post = <T = any>(p: string, b: unknown = {}) => json<T>('POST', p, b);
export const put = <T = any>(p: string, b: unknown) => json<T>('PUT', p, b);
export const patch = <T = any>(p: string, b: unknown) => json<T>('PATCH', p, b);
export const del = <T = any>(p: string) => json<T>('DELETE', p);
export async function upload(file: File): Promise<{ _id: string; name: string; mime: string }> {
  const f = new FormData();
  f.append('file', file);
  return (await raw('/files', { method: 'POST', body: f })).json();
}
export const fileUrl = async (id: string) => { const b = await (await raw(`/files/${id}`, {})).blob(); return { url: URL.createObjectURL(b), mime: b.type }; };
export async function download(path: string) {
  const r = await raw(path, {});
  const name = /filename="(.+?)"/.exec(r.headers.get('Content-Disposition') ?? '')?.[1] ?? 'bao-cao.xlsx';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(await r.blob()); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
export const qs = (o: Record<string, unknown>) => { const p = new URLSearchParams(); for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v)); const s = p.toString(); return s ? `?${s}` : ''; };
