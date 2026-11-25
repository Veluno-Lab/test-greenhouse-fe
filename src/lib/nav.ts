import type { IconName } from '../components/icons';

export interface NavItem { to: string; icon: IconName; label: string; perm?: string[]; count?: 'approvals' | 'payments' }
type Group = [string, NavItem[]];
const A = (label: string): NavItem => ({ to: '/approvals', icon: 'stamp', label, perm: ['approval.read'], count: 'approvals' });
const BOD: Group[] = [
  ['Tổng quan', [{ to: '/dashboard', icon: 'pie', label: 'Dashboard điều hành' }, { to: '/kpi', icon: 'target', label: 'KPI kinh doanh' }, A('Trung tâm phê duyệt')]],
  ['Kinh doanh', [{ to: '/orders', icon: 'orders', label: 'Đơn hàng' }, { to: '/dealers', icon: 'store', label: 'Đại lý' }, { to: '/leads', icon: 'userPlus', label: 'Khách hàng tiềm năng' }, { to: '/products', icon: 'box', label: 'Dòng sản phẩm & giá' }]],
  ['Tài chính', [{ to: '/debts', icon: 'wallet', label: 'Công nợ theo đơn' }, { to: '/payments', icon: 'receipt', label: 'Thanh toán' }]],
  ['Nhà máy & kho', [{ to: '/factory', icon: 'factory', label: 'Điều hành nhà máy' }, { to: '/planning', icon: 'calendar', label: 'Kế hoạch sản xuất' }, { to: '/production', icon: 'clipboard', label: 'Lệnh sản xuất' }, { to: '/inventory', icon: 'warehouse', label: 'Tồn kho tổng hợp' }, { to: '/purchasing', icon: 'cartPlus', label: 'Đề xuất mua hàng' }, { to: '/formulas', icon: 'flask', label: 'Công thức' }]],
  ['Báo cáo', [{ to: '/reports', icon: 'chart', label: 'Báo cáo & xuất Excel' }, { to: '/reports/quality', icon: 'shield', label: 'Báo cáo chất lượng' }]],
  ['Hệ thống', [{ to: '/users', icon: 'users', label: 'Người dùng & phân quyền' }, { to: '/audit', icon: 'history', label: 'Nhật ký thao tác' }]],
];
const NAV: Record<string, Group[]> = {
  BOD_OPS: BOD, BOD_SALES: BOD,
  ACC_OFFICE: [
    ['Việc của tôi', [A('Duyệt hạn mức & đơn'), { to: '/payments', icon: 'receipt', label: 'Xác nhận thanh toán', count: 'payments' }]],
    ['Bán hàng', [{ to: '/orders', icon: 'orders', label: 'Đơn hàng' }, { to: '/dealers', icon: 'store', label: 'Đại lý' }, { to: '/debts', icon: 'wallet', label: 'Công nợ theo đơn' }, { to: '/products', icon: 'box', label: 'Sản phẩm & giá' }]],
    ['Kho (giám sát)', [{ to: '/inventory', icon: 'warehouse', label: 'Tồn kho tổng hợp' }, { to: '/inventory/documents', icon: 'file', label: 'Phiếu kho & sổ kho' }, { to: '/purchasing', icon: 'cartPlus', label: 'Đề xuất mua hàng' }]],
    ['Báo cáo', [{ to: '/dashboard', icon: 'pie', label: 'Tổng quan tài chính' }, { to: '/reports', icon: 'chart', label: 'Báo cáo & xuất Excel' }]],
  ],
  ACC_WH: [
    ['Kho', [{ to: '/inventory', icon: 'warehouse', label: 'Tổng quan kho' }, { to: '/inventory/documents', icon: 'file', label: 'Phiếu kho & sổ kho' }, { to: '/packaging', icon: 'pallet', label: 'Bao bì & pallet' }, { to: '/orders', icon: 'truck', label: 'Xuất giao đơn hàng' }]],
    ['Sản xuất', [{ to: '/planning', icon: 'calendar', label: 'Nhu cầu vật tư tuần' }, { to: '/production', icon: 'clipboard', label: 'Lệnh sản xuất' }, { to: '/purchasing', icon: 'cartPlus', label: 'Đề xuất mua hàng' }]],
    ['Khác', [A('Yêu cầu của tôi'), { to: '/reports', icon: 'chart', label: 'Báo cáo kho' }]],
  ],
  SALES: [
    ['Kinh doanh', [{ to: '/kpi', icon: 'target', label: 'KPI của tôi' }, { to: '/leads', icon: 'userPlus', label: 'Khách hàng tiềm năng' }, { to: '/crm/requests', icon: 'stamp', label: 'Đề xuất mở đại lý' }, { to: '/dealers', icon: 'store', label: 'Đại lý phụ trách' }]],
    ['Bán hàng', [{ to: '/orders', icon: 'orders', label: 'Đơn hàng đại lý' }, { to: '/debts', icon: 'wallet', label: 'Công nợ đại lý' }, { to: '/payments', icon: 'receipt', label: 'Thanh toán' }, { to: '/products', icon: 'box', label: 'Sản phẩm & giá' }]],
    ['Khác', [A('Yêu cầu của tôi'), { to: '/reports', icon: 'chart', label: 'Báo cáo & xuất Excel' }]],
  ],
  LAB: [
    ['Phòng thí nghiệm', [{ to: '/formulas', icon: 'flask', label: 'Công thức & nguyên liệu' }, { to: '/production', icon: 'clipboard', label: 'Kiểm tra chất lượng' }, { to: '/reports/quality', icon: 'shield', label: 'Cường độ & chất lượng' }]],
    ['Tham khảo', [{ to: '/planning', icon: 'calendar', label: 'Kế hoạch sản xuất' }, { to: '/inventory/documents', icon: 'file', label: 'Kiểm tra vật tư đầu vào' }, { to: '/products', icon: 'box', label: 'Dòng sản phẩm' }, A('Yêu cầu của tôi'), { to: '/reports', icon: 'chart', label: 'Báo cáo & xuất Excel' }]],
  ],
  FACTORY: [
    ['Nhà máy', [{ to: '/factory', icon: 'factory', label: 'Điều hành nhà máy' }, { to: '/planning', icon: 'calendar', label: 'Kế hoạch sản xuất tuần' }, { to: '/production', icon: 'clipboard', label: 'Lệnh sản xuất' }]],
    ['Vật tư', [{ to: '/inventory', icon: 'warehouse', label: 'Tồn kho vật tư' }, { to: '/purchasing', icon: 'cartPlus', label: 'Yêu cầu mua vật tư' }]],
    ['Đơn hàng', [{ to: '/orders', icon: 'orders', label: 'Đơn hàng chờ sản xuất' }, { to: '/products', icon: 'box', label: 'Sản phẩm' }]],
    ['Khác', [A('Yêu cầu của tôi'), { to: '/formulas', icon: 'flask', label: 'Công thức' }, { to: '/reports/quality', icon: 'shield', label: 'Chất lượng' }, { to: '/reports', icon: 'chart', label: 'Báo cáo & xuất Excel' }]],
  ],
  ADMIN: [['Hệ thống', [{ to: '/users', icon: 'users', label: 'Người dùng & phân quyền' }, { to: '/settings', icon: 'settings', label: 'Cấu hình hệ thống' }, { to: '/audit', icon: 'history', label: 'Nhật ký thao tác' }, A('Yêu cầu phê duyệt')]]],
  DEALER: [['Đại lý', [{ to: '/home', icon: 'home', label: 'Trang chủ' }, { to: '/catalog', icon: 'grid', label: 'Sản phẩm' }, { to: '/cart', icon: 'cart', label: 'Giỏ hàng' }, { to: '/orders', icon: 'orders', label: 'Đơn hàng' }, { to: '/debts', icon: 'wallet', label: 'Công nợ' }, { to: '/payments', icon: 'receipt', label: 'Thanh toán' }]]],
};
/** Menu theo vai trò; nhiều vai trò thì gộp, bỏ mục trùng. */
export function navFor(roles: string[]): Group[] {
  const seen = new Set<string>(), out: Group[] = [];
  for (const r of roles) for (const [g, items] of NAV[r] ?? []) {
    const fresh = items.filter((i) => !seen.has(i.to) && seen.add(i.to));
    if (!fresh.length) continue;
    const ex = out.find((x) => x[0] === g);
    if (ex) ex[1].push(...fresh); else out.push([g, [...fresh]]);
  }
  return out;
}
const HOME: Record<string, string> = { BOD_OPS: '/dashboard', BOD_SALES: '/dashboard', ACC_OFFICE: '/approvals', ACC_WH: '/inventory', SALES: '/kpi', LAB: '/formulas', FACTORY: '/factory', ADMIN: '/users', DEALER: '/home' };
export const homeOf = (roles: string[]) => HOME[roles[0]] ?? '/notifications';
