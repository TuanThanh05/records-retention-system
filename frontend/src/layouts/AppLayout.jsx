import { Button, Dropdown, Layout, Menu, Space } from 'antd'
import { DownOutlined, LogoutOutlined, KeyOutlined } from '@ant-design/icons'
import { Link, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/AuthProvider'
import { menu } from '../app/menu'
import { NotificationBell } from '../components/NotificationBell'
import { colors } from '../styles/theme'
import { ROLE_VN } from '../utils/labels'

// Hiển thị đầu trang, tài khoản và thanh điều hướng theo quyền hiện hành.
export function AppLayout() {
  const { me, can, canAny, logout } = useAuth()
  const { pathname } = useLocation()
  const entries = menu.filter((item) => canAny(...item.anyOf))
  const roles = me.roles.map((role) => ROLE_VN[role.code] ?? role.name).join(', ')
  const accountMenu = [
    { key: 'info', disabled: true, label: <div>
      <span style={{ color: colors.text, fontWeight: 500 }}>{me.fullName}</span><br />
      <span style={{ color: colors.textMuted, fontSize: 12 }}>{[me.department?.name, roles].filter(Boolean).join(' · ')}</span>
    </div> },
    { type: 'divider' },
    ...(can('ACCOUNT.CHANGE_PASSWORD') ? [{ key: 'password', icon: <KeyOutlined />, label: <Link to="/change-password">Đổi mật khẩu</Link> }] : []),
    { key: 'logout', icon: <LogoutOutlined />, label: 'Đăng xuất', onClick: () => logout() },
  ]
  return <Layout className="shell">
    <Layout.Header className="topbar"><strong>Lưu trữ</strong>
      {me.mustChangePassword ? <Button onClick={() => logout()}>Đăng xuất</Button> :
        <Space>{can('NOTIFICATION.VIEW') && <NotificationBell />}
          <Dropdown menu={{ items: accountMenu }} trigger={['click']}>
            <Button type="text">{me.fullName}<DownOutlined /></Button>
          </Dropdown>
        </Space>}
    </Layout.Header>
    <Layout>
      {!me.mustChangePassword && <Layout.Sider className="sidebar" width={232} breakpoint="md" collapsedWidth={0}>
        <nav aria-label="Điều hướng chính"><Menu mode="inline" selectedKeys={['/' + pathname.split('/')[1]]}
          items={entries.map(({ path, icon, label }) => ({ key: path, icon, label: <Link to={path}>{label}</Link> }))} /></nav>
      </Layout.Sider>}
      <Layout.Content className="content"><Outlet /></Layout.Content>
    </Layout>
  </Layout>
}
