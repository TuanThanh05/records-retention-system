import { Alert, App, Button, Form, Input } from 'antd'
import { useNavigate } from 'react-router'
import { changePassword } from '../../api/auth'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'
import { useAuthForm } from './useAuthForm'

// Căn giữa biểu mẫu đổi mật khẩu và kiểm tra các ràng buộc của tài khoản.
export function ChangePassword() {
  const { me, refreshMe } = useAuth()
  const { message } = App.useApp()
  const navigate = useNavigate()
  const { form, mutation } = useAuthForm(submitPassword)
  // Cập nhật mật khẩu và làm mới phiên trước khi vào ứng dụng.
  async function submitPassword(values) {
    await changePassword(values)
    await refreshMe()
    message.success('Đã đổi mật khẩu')
    navigate('/', { replace: true })
  }
  // Kiểm tra mật khẩu mới với email và mật khẩu hiện tại.
  async function validatePassword(_, value) {
    if (!value) return
    if (value === form.getFieldValue('currentPassword')) throw new Error('Mật khẩu mới phải khác mật khẩu hiện tại')
    if (value.toLowerCase().includes(me.email.split('@')[0].toLowerCase())) {
      throw new Error('Mật khẩu mới không được chứa phần trước @ của email')
    }
  }
  // Kiểm tra xác nhận có khớp mật khẩu mới.
  async function validateConfirmation(_, value) {
    if (value && value !== form.getFieldValue('newPassword')) throw new Error('Xác nhận chưa trùng mật khẩu mới')
  }
  return <div className="password-screen"><section className="password-form">
    <PageHeader title="Đổi mật khẩu" description={me.mustChangePassword ? 'Bạn cần đổi mật khẩu để tiếp tục.' : undefined} />
    <Form layout="vertical" form={form} onFinish={mutation.mutate}>
      <Form.Item name="currentPassword" label="Mật khẩu hiện tại" rules={[{ required: true, message: 'Nhập mật khẩu hiện tại' }]}>
        <Input.Password autoComplete="current-password" />
      </Form.Item>
      <Form.Item name="newPassword" label="Mật khẩu mới" dependencies={['currentPassword']} rules={[
        { required: true, message: 'Nhập mật khẩu mới' }, { min: 12, max: 64, message: 'Mật khẩu mới phải dài từ 12 đến 64 ký tự' },
        { validator: validatePassword },
      ]}><Input.Password autoComplete="new-password" /></Form.Item>
      <Form.Item name="confirmPassword" label="Xác nhận mật khẩu mới" dependencies={['newPassword']} rules={[
        { required: true, message: 'Nhập lại mật khẩu mới' }, { validator: validateConfirmation },
      ]}><Input.Password autoComplete="new-password" /></Form.Item>
      <Button type="primary" htmlType="submit" loading={mutation.isPending}>Đổi mật khẩu</Button>
    </Form>
    {mutation.error && <Alert className="form-error" type="error" title={mutation.error.message} />}
  </section></div>
}
