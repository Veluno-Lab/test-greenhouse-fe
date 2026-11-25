import { Component, ComponentType, ReactNode, Suspense } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useSession } from './api/session';
import Layout from './components/Layout';
import { Btn, Empty, Loading, Toasts } from './components/ui';
import { lazyPage } from './lib/lazyPage';
import { homeOf } from './lib/nav';
import { ChangePassword, ForgotPassword, Login, ResetPassword } from './pages/auth';

const L = lazyPage;
/** [đường dẫn, quyền cần có (một trong), trang] */
const ROUTES: [string, string[] | null, ComponentType][] = [
  ['/dashboard', ['report.exec'], L(() => import('./pages/reports/Dashboard'))], ['/kpi', ['kpi.read'], L(() => import('./pages/reports/Kpi'))], ['/approvals', ['approval.read'], L(() => import('./pages/system/Approvals'))],
  ['/orders', ['order.read'], L(() => import('./pages/orders/Orders'))], ['/orders/new', ['order.create'], L(() => import('./pages/orders/OrderForm'))], ['/orders/:id', ['order.read'], L(() => import('./pages/orders/OrderDetail'))], ['/orders/:id/edit', ['order.create'], L(() => import('./pages/orders/OrderForm'))],
  ['/dealers', ['dealer.read'], L(() => import('./pages/crm/Dealers'))], ['/leads', ['lead.read'], L(() => import('./pages/crm/Leads'))], ['/crm/requests', ['dealerRequest.read'], L(() => import('./pages/crm/DealerRequests'))], ['/crm/requests/:id', ['dealerRequest.read'], L(() => import('./pages/crm/DealerRequestDetail'))],
  ['/products', ['product.read'], L(() => import('./pages/products/Products'))], ['/debts', ['debt.read'], L(() => import('./pages/debts/Debts'))], ['/payments', ['debt.read'], L(() => import('./pages/debts/Payments'))],
  ['/inventory', ['stock.read'], L(() => import('./pages/inventory/Inventory'))], ['/inventory/documents', ['stock.read'], L(() => import('./pages/inventory/StockDocs'))], ['/packaging', ['item.read'], L(() => import('./pages/inventory/Packaging'))],
  ['/formulas', ['formula.read'], L(() => import('./pages/lab/Formulas'))], ['/formulas/:id', ['formula.read'], L(() => import('./pages/lab/FormulaDetail'))],
  ['/planning', ['plan.read'], L(() => import('./pages/planning/Planning'))], ['/factory', ['mfg.read'], L(() => import('./pages/manufacturing/Factory'))], ['/production', ['mfg.read'], L(() => import('./pages/manufacturing/Production'))], ['/production/:id', ['mfg.read'], L(() => import('./pages/manufacturing/ProductionDetail'))],
  ['/purchasing', ['purchase.read'], L(() => import('./pages/purchasing/Purchasing'))], ['/reports', ['report.export'], L(() => import('./pages/reports/Reports'))], ['/reports/quality', ['report.quality'], L(() => import('./pages/reports/Quality'))],
  ['/users', ['user.read'], L(() => import('./pages/system/Users'))], ['/settings', ['config.read'], L(() => import('./pages/system/Settings'))], ['/audit', ['audit.read'], L(() => import('./pages/system/Audit'))], ['/notifications', null, L(() => import('./pages/system/Notifications'))],
  ['/home', ['order.receive'], L(() => import('./pages/dealer/DealerHome'))], ['/catalog', ['order.receive'], L(() => import('./pages/dealer/Catalog'))], ['/cart', ['order.receive'], L(() => import('./pages/dealer/Cart'))],
];
class Boundary extends Component<{ children: ReactNode; k: string }, { err: boolean; k: string }> {
  state = { err: false, k: this.props.k };
  static getDerivedStateFromError() { return { err: true }; }
  static getDerivedStateFromProps(p: { k: string }, s: { k: string }) { return p.k !== s.k ? { err: false, k: p.k } : null; }
  componentDidCatch(e: Error) { console.error('Lỗi màn hình', this.props.k, e); }
  render() { return this.state.err ? <Empty icon="alert">Không tải được màn hình.<Btn sm onClick={() => location.reload()}>Tải lại trang</Btn></Empty> : this.props.children; }
}
export default function App() {
  const { user, ready, can } = useSession(), loc = useLocation();
  if (!ready) return <div className="login" style={{ alignItems: 'center', justifyContent: 'center' }}><div style={{ width: 220 }}><Loading rows={3} /></div></div>;
  if (!user) return <><Routes><Route path="/login" element={<Login />} /><Route path="/forgot-password" element={<ForgotPassword />} /><Route path="/reset-password" element={<ResetPassword />} /><Route path="*" element={<Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />} /></Routes><Toasts /></>;
  if (user.mustChangePassword) return <><ChangePassword forced /><Toasts /></>;
  return <Layout><Boundary k={loc.pathname}><Suspense fallback={<Loading />}><Routes>
    <Route path="/" element={<Navigate to={homeOf(user.roles)} replace />} /><Route path="/login" element={<Navigate to={(loc.state as { from?: string } | null)?.from ?? homeOf(user.roles)} replace />} />
    <Route path="/change-password" element={<ChangePassword />} />
    {ROUTES.map(([p, perms, C]) => <Route key={p} path={p} element={!perms || can(...perms) ? <C /> : <Empty icon="lock">Bạn không có quyền xem màn hình này</Empty>} />)}
    <Route path="*" element={<Empty icon="search">Không tìm thấy trang. <Link to="/">Về trang chính</Link></Empty>} />
  </Routes></Suspense></Boundary></Layout>;
}
