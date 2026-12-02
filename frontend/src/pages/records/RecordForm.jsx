import { useEffect, useState } from 'react'
import { Alert, App, Button, DatePicker, Form, Input, Select, Space, Spin } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { listDocumentTypes } from '../../api/catalog'
import { previewExpiry, saveRecord } from '../../api/records'
import { colors } from '../../styles/theme'
import { EmptyState } from '../../components/EmptyState'
import { useAuth } from '../../auth/AuthProvider'
import { renderExpiry } from './recordValues'
import { showFieldErrors } from '../../utils/form'
import { retentionText } from '../../utils/format'

// Gom các loại tài liệu dùng được theo tên nhóm để tìm kiếm.
function groupedTypes(types) {
  const groups = new Map()
  for (const type of types) {
    const name = type.group.name
    if (!groups.has(name)) groups.set(name, [])
    groups.get(name).push({ value: type.code, label: type.name + ' (' + type.code + ')' })
  }
  return Array.from(groups, ([label, options]) => ({ label, options }))
}

// Chờ người nhập ngừng đổi loại và ngày trước khi yêu cầu tính hạn.
function useExpiryPreview(documentTypeCode, documentDate, eventEndDate, enabled) {
  const [ready, setReady] = useState('')
  const key = documentTypeCode && documentDate ? JSON.stringify({ documentTypeCode, documentDate, eventEndDate }) : ''
  useEffect(() => {
    const timer = setTimeout(() => setReady(key), 400)
    return () => clearTimeout(timer)
  }, [key])
  return useQuery({ queryKey: ['expiry-preview', key], enabled: enabled && !!key && ready === key,
    queryFn: ({ signal }) => previewExpiry(JSON.parse(key), signal) })
}

// Nhập thông tin hồ sơ mới hoặc chỉnh sửa các trường của hồ sơ hiện tại.
export function RecordForm({ record, onDone, onCancel }) {
  const [form] = Form.useForm()
  const cache = useQueryClient()
  const { message } = App.useApp()
  const { can } = useAuth()
  const types = useQuery({ queryKey: ['catalog', 'types', { usable: 'true' }], queryFn: ({ signal }) => listDocumentTypes({ usable: 'true' }, signal) })
  const currentType = Form.useWatch('documentTypeCode', form)
  const docDate = Form.useWatch('documentDate', form)
  const eventDate = Form.useWatch('eventEndDate', form)
  const type = types.data?.find((item) => item.code === currentType) ??
    (record && currentType === record.documentType.code ? { ...record.documentType, group: record.group, label: record.label } : null)
  const label = type?.label
  const event = label?.startTrigger === 'EVENT_END'
  const dateText = docDate?.format('YYYY-MM-DD')
  const eventText = event ? eventDate?.format('YYYY-MM-DD') : undefined
  const today = dayjs().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD')
  const preview = useExpiryPreview(currentType, dateText, eventText,
    can('RECORD.CREATE') && !!type && dateText <= today && (!eventText || (eventText >= dateText && eventText <= today)))
  const initial = record ? {
    title: record.title, documentTypeCode: record.documentType.code, description: record.description,
    documentDate: dayjs(record.documentDate), eventEndDate: record.eventEndDate ? dayjs(record.eventEndDate) : null,
  } : {}
  const mutation = useMutation({
    mutationFn: (values) => saveRecord(record?.code, values),
    onError: (error) => showFieldErrors(form, error),
    // Cập nhật hồ sơ đang xem và làm mới các danh sách liên quan.
    onSuccess(saved) {
      cache.setQueryData(['records', 'detail', saved.code], saved)
      cache.invalidateQueries({ queryKey: ['records', 'list'] })
      message.success(record ? 'Đã cập nhật hồ sơ' : 'Đã tạo hồ sơ ' + saved.code)
      onDone(saved)
    },
  })
  // Chuẩn hóa ngày và chỉ gửi các trường thực sự đổi khi sửa.
  function submit(values) {
    const data = { title: values.title.trim(), documentTypeCode: values.documentTypeCode,
      documentDate: values.documentDate.format('YYYY-MM-DD'), description: values.description || null,
      eventEndDate: event ? values.eventEndDate?.format('YYYY-MM-DD') ?? null : null }
    if (record) {
      const original = { ...record, documentTypeCode: record.documentType.code }
      for (const key of Object.keys(data)) {
        if (data[key] === original[key]) delete data[key]
      }
      if (!Object.keys(data).length) return onCancel()
    }
    mutation.mutate(data)
  }
  // Kiểm tra lại ngày kết thúc khi người dùng đổi ngày tài liệu.
  async function validateEvent(_, value) {
    if (!value) return
    const date = value.format('YYYY-MM-DD')
    if (date < form.getFieldValue('documentDate')?.format('YYYY-MM-DD') || date > today) {
      throw new Error('Ngày kết thúc phải từ ngày tài liệu đến hôm nay')
    }
  }
  const choices = groupedTypes(types.data ?? [])
  if (record && types.data && !types.data.some((item) => item.code === record.documentType.code)) {
    choices.push({ label: record.group.name, options: [{ value: record.documentType.code, label: record.documentType.name + ' (' + record.documentType.code + ')', disabled: true }] })
  }
  return <Form form={form} layout="vertical" initialValues={initial} onFinish={submit} style={{ maxWidth: 720 }}
    onKeyDown={(e) => {
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') e.preventDefault()
    }}>
    {types.error && <Alert type="error" title={types.error.message} />}
    {types.data?.length === 0 && <EmptyState description="Phòng chưa có loại tài liệu nào được gắn nhãn – liên hệ Trưởng phòng" />}
    <Form.Item name="documentTypeCode" label="Loại tài liệu" rules={[{ required: true, message: 'Chọn loại tài liệu' }]}>
      <Select loading={types.isFetching} showSearch={{ optionFilterProp: 'label' }} options={choices} />
    </Form.Item>
    {type && <section style={{ padding: 16, background: colors.surface, marginBottom: 24 }}>
      <div>Nhóm: {type.group.name}</div>
      <div>Nhãn: {label ? label.code + ' – ' + label.name + ', phiên bản ' + label.versionNo : '—'}</div>
      <div>Thời hạn: {retentionText(label)}</div>
      <div>Hạn dự kiến: {preview.isFetching ? <Spin size="small" /> : renderExpiry(preview.data)}</div>
      {preview.error && <Alert type="error" title={preview.error.message} />}
      <small>Hạn chính thức được tính lại khi duyệt lưu trữ</small>
    </section>}
    <Form.Item label="Tiêu đề" name="title" rules={[{ required: true, whitespace: true, message: 'Nhập tiêu đề hồ sơ' }, { max: 255, message: 'Tiêu đề tối đa 255 ký tự' }]}>
      <Input maxLength={255} />
    </Form.Item>
    <Form.Item label="Ngày tài liệu" name="documentDate" rules={[{ required: true, message: 'Chọn ngày tài liệu' }]}>
      <DatePicker format="DD/MM/YYYY" disabledDate={(date) => date.format('YYYY-MM-DD') > today} />
    </Form.Item>
    {event && <Form.Item label="Ngày kết thúc sự kiện" name="eventEndDate" preserve={false} dependencies={['documentDate']}
      extra="Để trống nếu sự kiện chưa xảy ra" rules={[{ validator: validateEvent }]}>
      <DatePicker format="DD/MM/YYYY" disabledDate={(date) => date.format('YYYY-MM-DD') > today || date.format('YYYY-MM-DD') < dateText} />
    </Form.Item>}
    <Form.Item label="Mô tả" name="description"><Input.TextArea maxLength={2000} showCount rows={4} /></Form.Item>
    {mutation.error && <Alert type="error" title={mutation.error.message} />}
    <Space><Button type="primary" htmlType="submit" loading={mutation.isPending}>{record ? 'Lưu thay đổi' : 'Tạo hồ sơ'}</Button>
      <Button disabled={mutation.isPending} onClick={onCancel}>Hủy</Button></Space>
  </Form>
}
