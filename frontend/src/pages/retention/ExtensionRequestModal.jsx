import { Alert, App, DatePicker, Form, Input, Modal, Spin } from 'antd'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import dayjs from 'dayjs'
import { getRecord } from '../../api/records'
import { requestExtension } from '../../api/extensions'
import { refreshRetention } from '../../api/retention'
import { formatDate, formatPeriod } from '../../utils/format'
import { showFieldErrors } from '../../utils/form'
import { RecordSearch } from './RecordSearch'

// Tính khoảng gia hạn theo năm, tháng và ngày lịch.
function extensionPeriod(start, end) {
  const first = dayjs(start)
  const totalMonths = end.diff(first, 'month')
  return formatPeriod({ years: Math.floor(totalMonths / 12), months: totalMonths % 12, days: end.diff(first.add(totalMonths, 'month'), 'day') })
}

// Lập đề xuất gia hạn cho hồ sơ được truyền vào hoặc được chọn qua tìm kiếm.
export function ExtensionRequestModal({ recordCode, onClose }) {
  const [form] = Form.useForm()
  const code = Form.useWatch('recordCode', form) || recordCode
  const date = Form.useWatch('newExpiryDate', form)
  const detail = useQuery({ queryKey: ['records','detail',code], enabled: !!code, queryFn: ({ signal }) => getRecord(code, signal) })
  const expiry = detail.data?.expiry?.expiryDate
  const today = dayjs().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD')
  const navigate = useNavigate()
  const cache = useQueryClient()
  const { message } = App.useApp()
  const save = useMutation({
    mutationFn: (v) => requestExtension({ recordCode: v.recordCode, newExpiryDate: v.newExpiryDate.format('YYYY-MM-DD'), reason: v.reason.trim() }),
    // Mở đề xuất vừa gửi và làm mới hồ sơ hết hạn.
    onSuccess(result) {
      message.success('Đã gửi đề xuất gia hạn ' + result.code)
      onClose()
      navigate('/extensions/' + result.code)
      return refreshRetention(cache, 'extensions')
    },
    onError: (error) => showFieldErrors(form, error),
  })
  return <Modal open title="Đề xuất gia hạn" okText="Gửi đề xuất" cancelText="Hủy" confirmLoading={save.isPending}
    onCancel={onClose} onOk={() => form.submit()} okButtonProps={{ disabled: !!code && !detail.data }}>
    <Form layout="vertical" form={form} initialValues={{ recordCode }} onFinish={save.mutate}>
      <Form.Item name="recordCode" label="Hồ sơ" rules={[{ required: true, message: 'Chọn hồ sơ hết hạn' }]}>
        {recordCode ? <Input readOnly /> : <RecordSearch />}</Form.Item>
      <p>Hạn hiện tại: {detail.isFetching ? <Spin size="small" /> : formatDate(expiry)}</p>
      <Form.Item name="newExpiryDate" label="Ngày hết hạn mới" rules={[{ required: true, message: 'Chọn ngày hết hạn mới' }]}
        extra={date && expiry && date.isAfter(dayjs(expiry)) ? 'Gia hạn thêm khoảng ' + extensionPeriod(expiry, date) : undefined}>
        <DatePicker format="DD/MM/YYYY" disabledDate={(d) => d.format('YYYY-MM-DD') <= today} /></Form.Item>
      <Form.Item name="reason" label="Lý do" rules={[{ required: true, min: 10, max: 500, transform: (v) => v?.trim(), message: 'Nhập lý do từ 10 đến 500 ký tự' }]}>
        <Input.TextArea maxLength={500} showCount rows={3} /></Form.Item>
      {(save.error || detail.error) && <Alert type="error" title={(save.error || detail.error).message} />}
    </Form>
  </Modal>
}
