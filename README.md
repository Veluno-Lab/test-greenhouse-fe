# GreenHouseVN ERP – Frontend

React 18 · Vite 6 · TypeScript · Node 22. Giao diện theo design system `ds.css` / `erp.css` (font Be Vietnam Pro).

```
src/
  api/         client (tự làm mới phiên), session, hooks useGet / useAct
  components/  ui, charts, icons, Layout, blocks dùng chung
  lib/         định dạng, nhãn trạng thái, menu theo vai trò
  pages/       theo phân hệ: auth, system, reports, crm, products, orders, debts, inventory, lab, planning, manufacturing, purchasing, dealer
               (mỗi phân hệ có components/ cho modal và khối riêng)
  styles/      ds.css + erp.css (bản thiết kế), app.css (lớp ứng dụng, responsive, in)
```
Chạy: `nvm use && npm ci && npm run dev` (API mặc định `http://localhost:3000`, đổi bằng `VITE_API_PROXY`).
Triển khai: push `main` → runner build image → cập nhật tag ở `owlle_deployment/charts/greenhouse/values-dev.yaml` → Argo CD (`greenhouse-dev`) đồng bộ, NodePort 30110. Nginx chuyển `/api` sang `greenhouse-be`.
