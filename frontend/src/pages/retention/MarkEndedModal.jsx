import { Alert, App, DatePicker, Form, Input, Modal, Spin } from 'antd'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { getRecord, transitionRecord } from '../../api/records'
import { refreshRetention } from '../../api/retention'
import { showFieldErrors } from '../../utils/form'

// Xác nhận ngày và nội dung sự kiện trước khi đánh dấu hết hiệu lực một lần.
export function MarkEndedModal({ code, onClose }) {
  const [form] = Form.useForm()
  const { message } = App.useApp()
  const cache = useQueryClient()
  const key = ['records','detail',code]
  const record = useQuery({ queryKey: key, queryFn: ({ signal }) => getRecord(code, signal), refetchOnMount: 'always' })
  const row = record.data
  const event = row?.label?.startTrigger === 'EVENT_END'
  const today = dayjs().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD')
  const mutation = useMutation({
    mutationFn: ({ eventEndDate, eventNote }) => {
      const body = {}
      if (eventEndDate) body.eventEndDate = eventEndDate.format('YYYY-MM-DD')
      if (!row.eventNote && eventNote?.trim()) body.eventNote = eventNote.trim()
      return transitionRecord(code, 'mark-ended', body)
    },
    // Cập nhật hồ sơ và các màn hình theo dõi hạn.
    onSuccess(saved) {
      cache.setQueryData(key, saved)
      message.success('Đã đánh dấu hết hiệu lực')
      onClose()
      return refreshRetention(cache)
    },
    onError: (error) => showFieldErrors(form, error),
  })
  // Chặn ngày ngoài khoảng từ ngày tài liệu đến hôm nay.
  function outsideRange(date) {
    const value = date.format('YYYY-MM-DD')
    return value < row.documentDate || value > today
  }
  return <Modal open title="Đánh dấu hết hiệu lực" okText="Xác nhận" cancelText="Hủy" onCancel={onClose}
    confirmLoading={mutation.isPending} okButtonProps={{ disabled: !row || record.isFetching || !!record.error }} onOk={() => form.submit()}>
    {record.isFetching && <Spin />}
    {(record.error || mutation.error) && <Alert type="error" title={(record.error || mutation.error).message} />}
    {row && !record.isFetching && !record.error && <Form layout="vertical" form={form} onFinish={mutation.mutate} initialValues={{ eventEndDate: row.eventEndDate ? dayjs(row.eventEndDate) : null, eventNote: row.eventNote }}>
      <Form.Item name="eventEndDate" label="Ngày kết thúc sự kiện" extra={event ? 'Hạn lưu trữ được tính từ ngày này' : 'Ngày hết hạn giữ nguyên'}
        rules={[{ required: event, message: 'Chọn ngày kết thúc sự kiện' }]}>
        <DatePicker format="DD/MM/YYYY" disabledDate={outsideRange} /></Form.Item>
      <Form.Item name="eventNote" label="Nội dung sự kiện" extra={row.eventNote && 'Giữ nguyên nội dung đã khai báo'}>
        <Input.TextArea maxLength={255} readOnly={!!row.eventNote} /></Form.Item>
      <Alert type="warning" title="Đánh dấu hết hiệu lực chỉ làm một lần, không sửa lại được." />
    </Form>}
  </Modal>
}
