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

const detailPaths = new Set(['/disposals', '/extensions', '/holds'])

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { element: <RequirePermission><AppLayout /></RequirePermission>, children: [
    { index: true, element: <Home /> },
    { path: '/change-password', element: <RequirePermission anyOf={['ACCOUNT.CHANGE_PASSWORD']}><ChangePassword /></RequirePermission> },
    { path: '/records/new', element: <RequirePermission anyOf={['RECORD.CREATE']}><RecordCreate /></RequirePermission> },
    { path: '/records/:code', element: <RequirePermission anyOf={['RECORD.VIEW']}><RecordDetail /></RequirePermission> },
    ...menu.map(({ path, anyOf, element }) => ({
      path: detailPaths.has(path) ? path + '/:objectCode?' : path,
      element: <RequirePermission anyOf={anyOf}>{element}</RequirePermission>,
    })),
    { path: '/labels/proposals/new', element: <RequirePermission anyOf={['LABEL.PROPOSE']}><ProposalCreate /></RequirePermission> },
    { path: '/labels/proposals/:id', element: <RequirePermission anyOf={['LABEL.VIEW']}><ProposalDetail /></RequirePermission> },
    { path: '/labels/:code', element: <RequirePermission anyOf={['LABEL.VIEW']}><LabelDetail /></RequirePermission> },
    { path: '*', element: <Result status="404" title="404" subTitle="Không tìm thấy trang" /> },
  ] },
])
