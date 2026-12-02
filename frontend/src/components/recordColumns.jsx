import { Space, Tooltip } from 'antd'
import { LockOutlined } from '@ant-design/icons'
import { MonoText } from './MonoText'
import { StatusTag } from './StatusTag'
import { colors } from '../styles/theme'

// Tạo cột mã nghiệp vụ liên kết tới trang chi tiết tương ứng.
export function codeColumn(title, path, dataIndex = 'code') {
  return { title, dataIndex, render: (code) => <MonoText to={path + '/' + encodeURIComponent(code)}>{code}</MonoText> }
}

export const waiting = { title: 'Chờ', dataIndex: 'waitingDays', render: (days) => days == null ? '—' :
  <StatusTag tone={days >= 3 ? 'warning' : 'neutral'}>{days === 0 ? 'Hôm nay' : days + ' ngày'}</StatusTag> }
export const recordTitleColumn = { title: 'Tiêu đề', dataIndex: 'title', render: (title, row) => <Space>{title}{row.isOnHold &&
      <Tooltip title="Đang phong tỏa"><LockOutlined style={{ color: colors.accent }} /></Tooltip>}</Space> }

export const departmentColumn = { title: 'Phòng ban', dataIndex: 'department', render: (department) =>
  <>{department.name}<br /><small><MonoText>{department.code}</MonoText></small></> }
