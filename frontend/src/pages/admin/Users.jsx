import { useState } from 'react'
import { Alert, App, Button, Form, Select, Space } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createUser, editUser, listUsers, resetPassword, setUserLocked, setUserRole } from '../../api/admin'
import { useAuth } from '../../auth/AuthProvider'
import { QueryTable } from '../../components/QueryTable'
import { StatusTag } from '../../components/StatusTag'
import { TextFilter } from '../../components/TextFilter'
import { formatDateTime } from '../../utils/format'
import { options, showFieldErrors } from '../../utils/form'
import { ACCOUNT_VN, ROLE_VN, toneOf } from '../../utils/labels'
import { useListParams } from '../retention/useListParams'
import { departmentOptions, refreshAccounts, useDepartments } from './departments'
import { TempPasswordModal } from './TempPasswordModal'
import { UserForm } from './UserForm'

// Gửi thao tác quản trị tương ứng với lựa chọn trên dòng tài khoản.
function saveUser({ action, id, body }) {
  switch (action) {
    case 'create': return createUser(body)
    case 'edit': return editUser(id, body)
    case 'roles': return setUserRole(id, body.role)
    case 'reset': return resetPassword(id)
    case 'lock': return setUserLocked(id, true)
    case 'unlock': return setUserLocked(id, false)
  }
}

// Tra cứu tài khoản và thực hiện các thao tác được cấp quyền.
export function Users() {
  const { me, can } = useAuth()
  const { message, modal } = App.useApp()
  const [dialog, setDialog] = useState(null)
  const [form] = Form.useForm()
  const cache = useQueryClient()
  const { params, filter, pagination } = useListParams(['q', 'departmentCode', 'status', 'role'])
  const query = useQuery({ queryKey: ['admin', 'users', params], queryFn: ({ signal }) => listUsers(params, signal) })
  const departments = useDepartments()
  const rows = departments.data?.items ?? []
  const mutation = useMutation({ mutationFn: saveUser, gcTime: 0,
    onSuccess: (data, { action }) => {
      setDialog(null)
      if (action === 'roles' && !data.changed) message.info('Vai trò không thay đổi')
      return refreshAccounts(cache)
    },
    onError: (error, { action }) => {
      if (action === 'create' && error.code === 'DUPLICATE') form.setFields([{ name: 'email', errors: ['Email đã được dùng'] }])
      else if (dialog) showFieldErrors(form, error)
      else message.error(error.message)
    },
  })
  // Mở biểu mẫu mới với trạng thái lỗi sạch.
  function open(action, row) {
    mutation.reset()
    setDialog({ action, row })
  }
  // Xác nhận tác động trước khi đổi mật khẩu hoặc trạng thái đăng nhập.
  function confirm(action, row) {
    const titles = { reset: 'Cấp mật khẩu tạm mới cho ' + row.email + '? Mật khẩu cũ hết hiệu lực, mọi phiên bị đăng xuất.',
      lock: 'Khóa ' + row.email + '? Tài khoản bị đăng xuất ngay và không đăng nhập được.', unlock: 'Mở khóa ' + row.email + '?' }
    modal.confirm({ title: titles[action], okText: 'Xác nhận', cancelText: 'Đóng', okButtonProps: { danger: action !== 'unlock' },
      onOk: () => mutation.mutateAsync({ action, id: row.id, email: row.email }).catch(() => {}) })
  }
  const columns = [
    { title: 'Email', dataIndex: 'email' }, { title: 'Họ tên', dataIndex: 'fullName' },
    { title: 'Phòng ban', dataIndex: 'department', render: (d) => <>{d.name}<br /><small>{d.code}</small></> },
    { title: 'Vai trò', dataIndex: 'roles', render: (roles) => <Space wrap>{roles.map((r) => <StatusTag key={r} tone="neutral">{ROLE_VN[r]}</StatusTag>)}</Space> },
    { title: 'Trạng thái', dataIndex: 'status', render: (v) => <StatusTag tone={toneOf(v)}>{ACCOUNT_VN[v]}</StatusTag> },
    { title: 'Mật khẩu tạm', dataIndex: 'mustChangePassword', render: (v) => v ? <StatusTag tone="accent">Chưa đổi</StatusTag> : '—' },
    { title: 'Đăng nhập gần nhất', dataIndex: 'lastLoginAt', render: (v) => v ? formatDateTime(v) : 'Chưa đăng nhập' },
    { title: 'Ngày tạo', dataIndex: 'createdAt', render: formatDateTime },
    { title: 'Thao tác', key: 'actions', render: (_, row) => <Space wrap>
      <Button size="small" onClick={() => open('edit', row)}>Sửa</Button>
      {can('ADMIN.ROLES') && row.email !== me.email && !row.roles.includes('DIRECTOR') && <Button size="small" onClick={() => open('roles', row)}>Vai trò</Button>}
      {row.status === 'ACTIVE' && row.email !== me.email && <Button danger size="small" onClick={() => confirm('lock', row)}>Khóa</Button>}
      {row.status === 'LOCKED' && <Button size="small" onClick={() => confirm('unlock', row)}>Mở khóa</Button>}
      {row.email !== me.email && <Button size="small" onClick={() => confirm('reset', row)}>Đặt lại mật khẩu</Button>}
    </Space> },
  ]
  return <><Space wrap style={{ marginBottom: 16 }}>
    <TextFilter field="q" label="Tìm theo tên hoặc email" value={params.q ?? ''} max={100} filter={filter} />
    {[['departmentCode', 'Phòng ban', departmentOptions(rows)], ['status', 'Trạng thái', options(ACCOUNT_VN)], ['role', 'Vai trò', options(ROLE_VN)]].map(([key, label, choices]) =>
      <Select key={key} aria-label={label} placeholder={label} allowClear value={params[key]} options={choices} style={{ minWidth: 150 }} onChange={(v) => filter({ [key]: v })} />)}
    <Button type="primary" onClick={() => open('create')}>Tạo tài khoản</Button>
  </Space>{departments.error && <Alert type="error" title={departments.error.message} />}
    <QueryTable query={query} rows={query.data?.items ?? []} columns={columns} rowKey="id" pagination={pagination(query.data)} />
    {dialog && <UserForm {...dialog} departments={rows} mutation={mutation} form={form} close={() => setDialog(null)} />}
    {mutation.data?.tempPassword && <TempPasswordModal email={mutation.data.user?.email ?? mutation.variables.email}
      password={mutation.data.tempPassword} acknowledge={mutation.reset} />}</>
}
