import { useRef } from 'react'
import { Result, Tabs } from 'antd'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'
import { Departments } from './Departments'
import { Users } from './Users'
import { Settings } from './Settings'
import { Jobs } from './Jobs'
import { Backups } from './Backups'

export const adminTabs = [
  { key: '/admin/departments', label: 'Phòng ban', permission: 'ADMIN.DEPARTMENTS', element: <Departments /> },
  { key: '/admin/users', label: 'Tài khoản', permission: 'ADMIN.USERS', element: <Users /> },
  { key: '/admin/settings', label: 'Tham số', permission: 'ADMIN.SETTINGS', element: <Settings /> },
  { key: '/admin/jobs', label: 'Tác vụ định kỳ', permission: 'ADMIN.JOBS', element: <Jobs /> },
  { key: '/admin/backups', label: 'Sao lưu', permission: 'ADMIN.BACKUP', element: <Backups /> },
]

// Điều hướng tới tab quản trị được cấp quyền và giữ bộ lọc riêng theo tab.
export function AdminTabs() {
  const { can } = useAuth()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const searches = useRef({})
  const path = pathname.replace(/\/$/, '')
  const items = adminTabs.filter((tab) => can(tab.permission))
  if (items.length && path === '/admin') return <Navigate replace to={items[0].key} />
  if (!items.some((tab) => tab.key === path)) return <Result status="403" title="403" subTitle="Bạn không có quyền xem trang này" />
  return <><PageHeader title="Quản trị" /><Tabs activeKey={path} items={items.map(({ key, label }) => ({ key, label }))}
    onChange={(next) => { searches.current[path] = search; navigate(next + (searches.current[next] ?? '')) }} /><Outlet /></>
}
