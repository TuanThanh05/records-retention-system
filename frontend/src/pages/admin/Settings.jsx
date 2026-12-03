import { useState } from 'react'
import { Alert, App, Button, Card, Form, Input, InputNumber, Modal, Space, Switch } from 'antd'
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

// Tham số của chế độ demo: tách khỏi bảng chung, số giây chờ chỉ hiện khi đang bật
const DEMO_KEYS = ['DEMO_MODE', 'DISPOSAL_WAIT_SECONDS']

// Bật / tắt chế độ demo: bật thì nhãn được tính thời hạn theo giây và đợt hủy chờ theo giây.
function DemoMode({ items, onEdit }) {
  const cache = useQueryClient()
  const { modal, message } = App.useApp()
  const mode = items.find((s) => s.key === 'DEMO_MODE')
  const wait = items.find((s) => s.key === 'DISPOSAL_WAIT_SECONDS')
  const toggle = useMutation({ mutationFn: (on) => editSetting('DEMO_MODE', on ? 1 : 0),
    onSuccess: () => Promise.all([cache.invalidateQueries({ queryKey: ['admin', 'settings'] }), cache.invalidateQueries({ queryKey: ['me'] })]),
    onError: (e) => message.error(e.details?.[0]?.message ?? e.message) })
  if (!mode) return null
  const on = mode.value === 1
  function change(next) {
    modal.confirm({ title: next ? 'Bật chế độ demo?' : 'Tắt chế độ demo?', okText: next ? 'Bật' : 'Tắt', cancelText: 'Đóng',
      content: next ? 'Trưởng phòng sẽ chọn được thời hạn nhãn theo giây; đợt hủy được phê duyệt sẽ chờ theo số giây bên dưới thay vì theo ngày. Chỉ dùng khi demo.'
        : 'Thời hạn nhãn chỉ còn theo năm, thời gian chờ hủy theo ngày. Hồ sơ đã gắn nhãn theo giây vẫn giữ thời điểm hết hạn cũ.',
      onOk: () => toggle.mutateAsync(next) })
  }
  return <Card size="small" title="Chế độ demo" style={{ marginBottom: 16 }}
    extra={<Switch checked={on} loading={toggle.isPending} onChange={change} checkedChildren="Bật" unCheckedChildren="Tắt" />}>
    {on ? <Space orientation="vertical" style={{ width: '100%' }}>
      <Alert type="warning" title="Đang bật chế độ demo: thời hạn và thời gian chờ hủy có thể tính theo giây" />
      {wait && <Space>
        <span>{wait.description}: <strong>{wait.value} giây</strong> (giới hạn {wait.min}–{wait.max})</span>
        <Button size="small" onClick={() => onEdit(wait)}>Sửa</Button>
      </Space>}
    </Space> : <span>Đang tắt: thời hạn nhãn chỉ theo năm, thời gian chờ hủy theo ngày.</span>}
  </Card>
}

// Liệt kê tham số và mở hộp thoại sửa giá trị.
export function Settings() {
  const [edit, setEdit] = useState(null)
  const query = useQuery({ queryKey: ['admin', 'settings'], queryFn: ({ signal }) => listSettings(signal) })
  const items = query.data?.items ?? []
  return <><DemoMode items={items} onEdit={setEdit} />
    <QueryTable query={query} rows={items.filter((s) => !DEMO_KEYS.includes(s.key))} rowKey="key" columns={[
    { title: 'Tham số', dataIndex: 'description', render: (v, r) => <>{v}<br /><MonoText>{r.key}</MonoText></> },
    { title: 'Giá trị hiện tại', dataIndex: 'value', render: (v) => <strong>{v}</strong> },
    { title: 'Giới hạn', dataIndex: 'type', render: (v, r) => v === 'INTEGER' ? r.min + '–' + r.max : limits[v] },
    { title: 'Sửa lần cuối', dataIndex: 'updatedAt', render: (v, r) => <>{formatDateTime(v)}<br />{r.updatedBy ?? 'Khởi tạo'}</> },
    { title: 'Thao tác', key: 'actions', render: (_, r) => <Button size="small" onClick={() => setEdit(r)}>Sửa</Button> },
  ]} />{edit && <SettingForm row={edit} close={() => setEdit(null)} />}</>
}
