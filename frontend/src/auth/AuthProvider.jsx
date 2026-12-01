import { createContext, useContext, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, App, Button, Spin } from 'antd'
import { getMe, logout as endSession } from '../api/auth'
import { PASSWORD_REQUIRED, SESSION_EXPIRED } from '../api/client'

const AuthContext = createContext(null)

// Đóng phiên cho các trang đang mở và dọn toàn bộ dữ liệu riêng.
function clearSession(cache) {
  cache.setQueryData(['me'], null)
  cache.clear()
  cache.setQueryData(['me'], null)
}

// Đọc tài khoản và các phép kiểm tra quyền dùng chung.
export function useAuth() {
  return useContext(AuthContext)
}

// Theo dõi phiên, xóa dữ liệu riêng khi đăng xuất và cung cấp quyền cho các trang.
export function AuthProvider({ router, children }) {
  const cache = useQueryClient()
  const { message } = App.useApp()
  const session = useQuery({ queryKey: ['me'], queryFn: getMe })
  const me = session.data
  const signOut = useMutation({
    mutationFn: endSession,
    // Xóa dữ liệu tài khoản trước khi quay về trang đăng nhập.
    onSuccess() {
      clearSession(cache)
      router.navigate('/login', { replace: true })
    },
    onError: (error) => message.error(error.message),
  })

  useEffect(() => {
    // Giữ địa chỉ đang xem để quay lại sau khi đăng nhập.
    function expireSession() {
      if (!cache.getQueryData(['me'])) return
      const { pathname, search, hash } = window.location
      clearSession(cache)
      router.navigate('/login?from=' + encodeURIComponent(pathname + search + hash), { replace: true })
      message.warning('Phiên đăng nhập đã hết hạn')
    }
    // Chặn các trang nghiệp vụ ngay khi máy chủ yêu cầu đổi mật khẩu.
    function requirePassword() {
      cache.setQueryData(['me'], (user) => user && ({ ...user, mustChangePassword: true }))
      router.navigate('/change-password', { replace: true })
    }
    // Kiểm tra cookie khi tương tác kể cả trên các trang chờ chưa gọi API.
    function checkSession() {
      if (!cache.getQueryData(['me'])) return
      cache.fetchQuery({ queryKey: ['me'], queryFn: getMe, staleTime: 10000 }).catch((error) => {
        if (error.status === 401) expireSession()
      })
    }
    window.addEventListener(SESSION_EXPIRED, expireSession)
    window.addEventListener(PASSWORD_REQUIRED, requirePassword)
    window.addEventListener('click', checkSession, true)
    return () => {
      window.removeEventListener(SESSION_EXPIRED, expireSession)
      window.removeEventListener(PASSWORD_REQUIRED, requirePassword)
      window.removeEventListener('click', checkSession, true)
    }
  }, [cache, router, message])

  // Trả về phạm vi được cấp cho một mã quyền.
  function scopeOf(code) {
    return me?.permissions.find((permission) => permission.code === code)?.scope
  }
  // Kiểm tra một quyền của tài khoản.
  function can(code) {
    return me?.permissions.some((permission) => permission.code === code) ?? false
  }
  // Kiểm tra xem tài khoản có ít nhất một quyền trong nhóm.
  function canAny(...codes) {
    return codes.some(can)
  }
  // Nạp lại thông tin tài khoản sau khi xác thực thành công.
  async function refreshMe() {
    await cache.cancelQueries({ queryKey: ['me'] })
    return cache.fetchQuery({ queryKey: ['me'], queryFn: getMe, staleTime: 0 })
  }

  if (session.isPending) return <Spin fullscreen />
  if (session.error && session.error.status !== 401 && !me) {
    return <Alert type="error" title={session.error.message}
      action={<Button onClick={() => session.refetch()}>Thử lại</Button>} />
  }
  return <AuthContext.Provider value={{ me, can, canAny, scopeOf, refreshMe, logout: signOut.mutate }}>
    {children}
  </AuthContext.Provider>
}
