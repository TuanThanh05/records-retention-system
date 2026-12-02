import { Navigate, Outlet, useLocation } from 'react-router'
import { Result } from 'antd'
import { useAuth } from './AuthProvider'

// Kiểm tra đăng nhập, yêu cầu đổi mật khẩu và quyền trước khi hiển thị trang.
export function RequirePermission({ anyOf, children }) {
  const { me, canAny } = useAuth()
  const location = useLocation()
  if (!me) return <Navigate replace to={'/login?from=' + encodeURIComponent(location.pathname + location.search + location.hash)} />
  if (me.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate replace to="/change-password" />
  }
  if (anyOf && !canAny(...anyOf)) return <Result status="403" title="403" subTitle="Bạn không có quyền xem trang này" />
  return children ?? <Outlet />
}
