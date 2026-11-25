import { ComponentType, lazy } from 'react';

type Page = { default: ComponentType };
const KEY = 'gh.reloadedAt', GAP = 15_000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Chỉ tự tải lại một lần trong 15 giây, tránh lặp vô hạn khi máy chủ thật sự lỗi. */
function reloadOnce(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < GAP) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch { return false; }
  location.reload();
  return true;
}
/**
 * Nạp màn theo yêu cầu. File không tải được (mạng chập chờn hoặc vừa deploy bản mới nên tên file đổi):
 * thử lại hai lần, vẫn lỗi thì tự tải lại trang để lấy bản mới thay vì báo lỗi.
 */
export const lazyPage = (load: () => Promise<Page>) => lazy(async () => {
  for (const ms of [400, 1200]) {
    try { return await load(); } catch { await wait(ms); }
  }
  try { return await load(); } catch (e) {
    if (reloadOnce()) return new Promise<Page>(() => undefined); // giữ khung đang tải tới khi trang mới mở
    throw e;
  }
});
