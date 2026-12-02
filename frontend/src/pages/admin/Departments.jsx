import { useState } from 'react'
import { Alert, App, Button, Form, Input, Modal, Select, Space } from 'antd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createDepartment, editDepartment, setDepartmentActive } from '../../api/admin'
import { QueryTable } from '../../components/QueryTable'
import { MonoText } from '../../components/MonoText'
import { StatusTag } from '../../components/StatusTag'
import { colors } from '../../styles/theme'
import { formatDateTime } from '../../utils/format'
import { showFieldErrors } from '../../utils/form'
import { DEPARTMENT_VN, toneOf } from '../../utils/labels'
import { departmentOptions, refreshAccounts, useDepartments } from './departments'

// Tạo hoặc sửa phòng ban và chỉ gửi những thay đổi cần lưu.
function DepartmentForm({ row, rows, close }) {
  const [form] = Form.useForm()
  const cache = useQueryClient()
  const save = useMutation({ mutationFn: (body) => row.code ? editDepartment(row.code, body) : createDepartment(body),
    onSuccess: () => { close(); return refreshAccounts(cache) },
    onError: (error, body) => {
      showFieldErrors(form, error)
      if (!row.code && body.code === 'BGD' && error.status === 409) form.setFields([{ name: 'code', errors: [error.message] }])
      else if (error.code === 'DUPLICATE') form.setFields([{ name: 'code', errors: ['Mã phòng ban đã tồn tại'] }])
    } })
  // Bỏ trường không thay đổi và biểu diễn thao tác bỏ phòng cha bằng null.
  function submit({ code, name, parentCode }) {
    name = name.trim()
    if (!row.code) return save.mutate({ code, name, ...(parentCode && { parentCode }) })
    const body = {}
    if (name !== row.name) body.name = name
    if ((parentCode ?? null) !== row.parentCode) body.parentCode = parentCode ?? null
    if (Object.keys(body).length) save.mutate(body)
    else close()
  }
  return <Modal open title={row.code ? 'Sửa phòng ban' : 'Thêm phòng ban'} okText="Lưu" cancelText="Đóng"
    confirmLoading={save.isPending} onOk={() => form.submit()} onCancel={save.isPending ? undefined : close}>
    <Form layout="vertical" form={form} initialValues={row} onFinish={submit}>
      <Form.Item label="Mã" name="code" normalize={(v) => v.toUpperCase()} rules={[{ required: true, pattern: /^[A-Z0-9]{1,10}$/, message: 'Nhập 1–10 chữ cái hoặc chữ số' }]}>
        <Input readOnly={!!row.code} maxLength={10} /></Form.Item>
      <Form.Item label="Tên" name="name" rules={[{ required: true, whitespace: true, max: 150, message: 'Nhập tên phòng từ 1 đến 150 ký tự' }]}>
        <Input maxLength={150} showCount /></Form.Item>
      <Form.Item label="Phòng cha" name="parentCode"><Select showSearch={{ optionFilterProp: 'label' }} allowClear
        options={departmentOptions(rows.filter((d) => d.status === 'ACTIVE' && d.code !== row.code))} /></Form.Item>
      {save.error && save.error.code !== 'DUPLICATE' && !(save.error.status === 409 && save.variables?.code === 'BGD') && <Alert type="error" title={save.error.message} />}
    </Form></Modal>
}

// Quản lý danh sách phòng ban và trạng thái hoạt động.
export function Departments() {
  const [edit, setEdit] = useState(null)
  const query = useDepartments()
  const cache = useQueryClient()
  const { modal, message } = App.useApp()
  const change = useMutation({ mutationFn: (row) => setDepartmentActive(row.code, row.status !== 'ACTIVE'),
    onSuccess: () => refreshAccounts(cache), onError: (e) => { message.error(e.message) } })
  // Xác nhận ngừng hoặc mở lại phòng đã chọn.
  function confirm(row) {
    const active = row.status === 'ACTIVE'
    modal.confirm({ title: active ? 'Ngừng phòng ' + row.name + '? Không tạo được tài khoản mới vào phòng này.' : 'Mở lại phòng ' + row.name + '?',
      okText: active ? 'Ngừng hoạt động' : 'Mở lại', cancelText: 'Đóng', okButtonProps: { danger: active }, onOk: () => change.mutateAsync(row).catch(() => {}) })
  }
  const rows = query.data?.items ?? []
  return <><Button type="primary" onClick={() => setEdit({})}>Thêm phòng ban</Button>
    <p style={{ color: colors.textMuted }}>Trưởng phòng là tài khoản của phòng có vai trò Trưởng phòng; gán ở tab Tài khoản.</p>
    <QueryTable query={query} rows={rows} columns={[
      { title: 'Mã', dataIndex: 'code', render: (v) => <MonoText>{v}</MonoText> }, { title: 'Tên', dataIndex: 'name', render: (name, row) => <Space>{name}{row.board && <StatusTag tone="accent">Tự tạo</StatusTag>}</Space> },
      { title: 'Phòng cha', dataIndex: 'parentCode', render: (v) => v ?? '—' },
      { title: 'Trưởng phòng', dataIndex: 'head', render: (v) => v ? <>{v.fullName}<br /><small>{v.email}</small></> : <span style={{ color: colors.textMuted }}>Chưa có</span> },
      { title: 'Tài khoản hoạt động', dataIndex: 'activeUsers' },
      { title: 'Trạng thái', dataIndex: 'status', render: (v) => <StatusTag tone={toneOf(v)}>{DEPARTMENT_VN[v]}</StatusTag> },
      { title: 'Ngày tạo', dataIndex: 'createdAt', render: formatDateTime },
      { title: 'Thao tác', key: 'actions', render: (_, row) => <Space><Button size="small" onClick={() => setEdit(row)}>Sửa</Button>
        {(!row.board || row.status !== 'ACTIVE') && <Button size="small" danger={row.status === 'ACTIVE'} onClick={() => confirm(row)}>{row.status === 'ACTIVE' ? 'Ngừng hoạt động' : 'Mở lại'}</Button>}</Space> },
    ]} />
    <p style={{ color: colors.textMuted }}>Ban Giám đốc (BGD) do hệ thống tạo khi tạo tài khoản Giám đốc; chỉ Giám đốc thuộc phòng này.</p>
    {edit && <DepartmentForm row={edit} rows={rows} close={() => setEdit(null)} />}</>
}
