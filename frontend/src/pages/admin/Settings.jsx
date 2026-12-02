import { useState } from 'react'
import { Alert, Button, Form, Input, InputNumber, Modal } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { editSetting, listSettings } from '../../api/admin'
import { MonoText } from '../../components/MonoText'
import { QueryTable } from '../../components/QueryTable'
import { formatDateTime } from '../../utils/format'
import { showFieldErrors } from '../../utils/form'

const limits = { DAY_MONTH: 'dd/mm', TIME: 'hh:mm', STRING: '1–255 ký tự' }

// Sửa một tham số bằng kiểu nhập và giới hạn do máy chủ cung cấp.
function SettingForm({ row, close }) {
  const [form] = Form.useForm()
  const cache = useQueryClient()
  const save = useMutation({ mutationFn: (value) => editSetting(row.key, value),
    onSuccess: () => { close(); return cache.invalidateQueries({ queryKey: ['admin', 'settings'] }) },
    onError: (e) => showFieldErrors(form, e) })
  const rules = { INTEGER: { type: 'integer', min: row.min, max: row.max, message: 'Nhập số nguyên trong giới hạn ' + row.min + '–' + row.max },
    TIME: { pattern: /^([01]\d|2[0-3]):[0-5]\d$/, message: 'Nhập giờ theo dạng hh:mm' },
    DAY_MONTH: { pattern: /^\d{2}\/\d{2}$/, message: 'Nhập ngày và tháng theo dạng dd/mm' },
    STRING: { whitespace: true, max: 255, message: 'Nhập từ 1 đến 255 ký tự' } }
  // Chỉ gọi API khi giá trị sau chuẩn hóa đã thay đổi.
  function submit({ value }) {
    const next = row.type === 'STRING' ? value.trim() : value
    if (next === row.value) close()
    else save.mutate(next)
  }
  return <Modal open title={'Sửa tham số ' + row.description} okText="Lưu" cancelText="Đóng" onOk={() => form.submit()}
    onCancel={save.isPending ? undefined : close} confirmLoading={save.isPending}>
    <Form form={form} layout="vertical" initialValues={{ value: row.value }} onFinish={submit}>
      <Form.Item name="value" label="Giá trị" rules={[{ required: true, message: 'Nhập giá trị' }, rules[row.type]]}>
        {row.type === 'INTEGER' ? <InputNumber aria-valuemin={row.min} aria-valuemax={row.max} changeOnBlur={false} /> :
          row.type === 'STRING' ? <Input showCount maxLength={255} /> : <Input placeholder={row.type === 'TIME' ? '00:00' : '31/12'} />}
      </Form.Item><p>Thay đổi có hiệu lực ngay và được ghi nhật ký; Giám đốc nhận thông báo.</p>
      {save.error && <Alert type="error" title={save.error.message} />}
    </Form></Modal>
}

// Liệt kê tham số và mở hộp thoại sửa giá trị.
export function Settings() {
  const [edit, setEdit] = useState(null)
  const query = useQuery({ queryKey: ['admin', 'settings'], queryFn: ({ signal }) => listSettings(signal) })
  return <><QueryTable query={query} rows={query.data?.items ?? []} rowKey="key" columns={[
    { title: 'Tham số', dataIndex: 'description', render: (v, r) => <>{v}<br /><MonoText>{r.key}</MonoText></> },
    { title: 'Giá trị hiện tại', dataIndex: 'value', render: (v) => <strong>{v}</strong> },
    { title: 'Giới hạn', dataIndex: 'type', render: (v, r) => v === 'INTEGER' ? r.min + '–' + r.max : limits[v] },
    { title: 'Sửa lần cuối', dataIndex: 'updatedAt', render: (v, r) => <>{formatDateTime(v)}<br />{r.updatedBy ?? 'Khởi tạo'}</> },
    { title: 'Thao tác', key: 'actions', render: (_, r) => <Button size="small" onClick={() => setEdit(r)}>Sửa</Button> },
  ]} />{edit && <SettingForm row={edit} close={() => setEdit(null)} />}</>
}
