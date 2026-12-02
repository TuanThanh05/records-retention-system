import { Alert, Button, Modal, Space } from 'antd'
import { MonoText } from '../../components/MonoText'

// Hiển thị mật khẩu tạm một lần đến khi người quản trị xác nhận đã lưu.
export function TempPasswordModal({ email, password, acknowledge }) {
  return <Modal open title="Mật khẩu tạm" closable={false} mask={{ closable: false }} keyboard={false}
    footer={<Button type="primary" onClick={acknowledge}>Tôi đã lưu mật khẩu</Button>}>
    <Space orientation="vertical"><strong>{email}</strong><div><MonoText full copyLabel="Sao chép">{password}</MonoText></div>
      <Alert type="warning" title="Mật khẩu chỉ hiện một lần. Giao trực tiếp cho người dùng; họ phải đổi mật khẩu ở lần đăng nhập đầu." />
    </Space></Modal>
}
