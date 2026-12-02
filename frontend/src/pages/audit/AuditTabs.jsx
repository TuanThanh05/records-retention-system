import { useRef } from 'react'
import { Tabs } from 'antd'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'

const tabs = [
  { key: '/audit', label: 'Nhật ký', permission: 'AUDIT.VIEW' },
  { key: '/audit/integrity', label: 'Kiểm tra toàn vẹn', permission: 'AUDIT.VERIFY' },
  { key: '/audit/anchors', label: 'Điểm neo', permission: 'AUDIT.VERIFY' },
]

// Điều hướng giữa các tab được cấp quyền và giữ bộ lọc riêng của từng tab.
export function AuditTabs() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const { can } = useAuth()
  const searches = useRef({})
  const active = pathname.replace(/\/$/, '')
  const items = tabs.filter((tab) => can(tab.permission))
  if (!items.some((tab) => tab.key === active)) return <Outlet />
  return <><PageHeader title="Nhật ký" /><Tabs activeKey={active} items={items} onChange={(path) => {
    searches.current[active] = search
    navigate(path + (searches.current[path] ?? ''))
  }} /><Outlet /></>
}
