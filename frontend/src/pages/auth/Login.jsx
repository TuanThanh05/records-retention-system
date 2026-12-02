import { Alert, Button, Card, Form, Input } from 'antd'
import { Navigate, useSearchParams } from 'react-router'
import { useRef } from 'react'
import { login } from '../../api/auth'
import { useAuth } from '../../auth/AuthProvider'
import { useAuthForm } from './useAuthForm'

// Chọn đường dẫn nội bộ để trở về sau khi đăng nhập.
function returnPath(from) {
  if (!from?.startsWith('/') || from.startsWith('//') || from.includes('\\')) return '/'
  const url = new URL(from, window.location.origin)
  return url.origin === window.location.origin ? url.pathname + url.search + url.hash : '/'
}

// Hiển thị biểu mẫu đăng nhập và mở đúng trang sau khi xác thực.
export function Login() {
  const { me, refreshMe } = useAuth()
  const [params] = useSearchParams()
  const submitted = useRef(false)
  const { form, mutation } = useAuthForm(submitLogin)
  // Tạo phiên rồi đọc lại quyền và trạng thái mật khẩu.
  async function submitLogin(values) {
    await login(values)
    submitted.current = true
    await refreshMe()
  }
  if (me) {
    const destination = submitted.current ? returnPath(params.get('from')) : '/'
    return <Navigate replace to={me.mustChangePassword ? '/change-password' : destination} />
  }
  return <main className="login-screen">
    <section className="login-intro"><h1>Quản lý lưu trữ và hủy dữ liệu</h1><p>Tra cứu hồ sơ và theo dõi thời hạn lưu trữ của doanh nghiệp.</p></section>
    <Card className="login-card"><h2>Đăng nhập</h2>
      <Form form={form} layout="vertical" onFinish={mutation.mutate} requiredMark={false}>
        <Form.Item name="email" label="Email" rules={[{ required: true, message: 'Nhập email' }, { type: 'email', message: 'Email không hợp lệ' }]}>
          <Input type="email" autoComplete="username" />
        </Form.Item>
        <Form.Item name="password" label="Mật khẩu" rules={[{ required: true, message: 'Nhập mật khẩu' }]}>
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        <Button block type="primary" htmlType="submit" loading={mutation.isPending}>Đăng nhập</Button>
      </Form>
      {mutation.error && <Alert className="form-error" type="error" title={mutation.error.message} />}
    </Card>
  </main>
}
