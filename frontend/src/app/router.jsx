import { adminTabs } from '../pages/admin/AdminTabs'
import { AuditTabs } from '../pages/audit/AuditTabs'
import { Integrity } from '../pages/audit/Integrity'
import { Anchors } from '../pages/audit/Anchors'
import { DisposalCreate } from '../pages/disposals/DisposalCreate'
import { DisposalDetail } from '../pages/disposals/DisposalDetail'
import { HoldDetail } from '../pages/holds/HoldDetail'
import { HoldCreate } from '../pages/holds/HoldCreate'
import { ExtensionDetail } from '../pages/extensions/ExtensionDetail'
import { createBrowserRouter, Navigate } from 'react-router'
import { LabelDetail } from '../pages/labels/LabelDetail'
import { ProposalCreate } from '../pages/labels/ProposalCreate'
import { ProposalDetail } from '../pages/labels/ProposalDetail'
import { Result } from 'antd'
import { menu } from './menu'
import { RequirePermission } from '../auth/RequirePermission'
import { useAuth } from '../auth/AuthProvider'
import { AppLayout } from '../layouts/AppLayout'
import { RecordCreate } from '../pages/records/RecordCreate'
import { RecordDetail } from '../pages/records/RecordDetail'
import { Login } from '../pages/auth/Login'
import { ChangePassword } from '../pages/auth/ChangePassword'

// Chọn mục đầu tiên mà tài khoản có quyền truy cập.
function Home() {
  const { canAny } = useAuth()
  const first = menu.find((item) => canAny(...item.anyOf))
  return first ? <Navigate replace to={first.path} /> : <Result status="403" title="403" subTitle="Bạn không có quyền xem trang này" />
}

const auditMenu = menu.find((item) => item.path === '/audit')

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { element: <RequirePermission><AppLayout /></RequirePermission>, children: [
    { index: true, element: <Home /> },
    { path: '/change-password', element: <RequirePermission anyOf={['ACCOUNT.CHANGE_PASSWORD']}><ChangePassword /></RequirePermission> },
    { path: '/records/new', element: <RequirePermission anyOf={['RECORD.CREATE']}><RecordCreate /></RequirePermission> },
    { path: '/records/:code', element: <RequirePermission anyOf={['RECORD.VIEW']}><RecordDetail /></RequirePermission> },
    { path: '/disposals/new', element: <RequirePermission anyOf={['DISPOSAL.MANAGE']}><DisposalCreate /></RequirePermission> },
    { path: '/disposals/:code', element: <RequirePermission anyOf={['DISPOSAL.VIEW']}><DisposalDetail /></RequirePermission> },
    ...menu.filter((item) => item.path !== '/audit').map(({ path, anyOf, element }) => ({
      path,
      children: path === '/admin' ? adminTabs.map((tab) => ({ path: tab.key, element: tab.element })) : undefined,
      element: <RequirePermission anyOf={anyOf}>{element}</RequirePermission>,
    })),
    { path: '/audit', element: <AuditTabs />, children: [
      { index: true, element: <RequirePermission anyOf={auditMenu.anyOf}>{auditMenu.element}</RequirePermission> },
      { path: 'integrity', element: <RequirePermission anyOf={['AUDIT.VERIFY']}><Integrity /></RequirePermission> },
      { path: 'anchors', element: <RequirePermission anyOf={['AUDIT.VERIFY']}><Anchors /></RequirePermission> },
    ] },
    { path: '/labels/proposals/new', element: <RequirePermission anyOf={['LABEL.PROPOSE']}><ProposalCreate /></RequirePermission> },
    { path: '/labels/proposals/:id', element: <RequirePermission anyOf={['LABEL.VIEW']}><ProposalDetail /></RequirePermission> },
    { path: '/labels/:code', element: <RequirePermission anyOf={['LABEL.VIEW']}><LabelDetail /></RequirePermission> },
    { path: '/extensions/:code', element: <RequirePermission anyOf={['EXTENSION.VIEW']}><ExtensionDetail /></RequirePermission> },
    { path: '/holds/new', element: <RequirePermission anyOf={['HOLD.MANAGE']}><HoldCreate /></RequirePermission> },
    { path: '/holds/:code', element: <RequirePermission anyOf={['HOLD.MANAGE']}><HoldDetail /></RequirePermission> },
    { path: '*', element: <Result status="404" title="404" subTitle="Không tìm thấy trang" /> },
  ] },
])
