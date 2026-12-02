import { App, Button, DatePicker, Form, Input, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router'
import dayjs from 'dayjs'
import { createHold } from '../../api/holds'
import { refreshRetention } from '../../api/retention'
import { PageHeader } from '../../components/PageHeader'
import { showFieldErrors } from '../../utils/form'
import { FieldErrorAlert } from '../retention/FieldErrorAlert'
import { RecordSearch } from '../retention/RecordSearch'

// Lập lệnh phong tỏa sau khi người dùng xác nhận danh sách hồ sơ và căn cứ.
export function HoldCreate() {
  const [search] = useSearchParams()
  const initialCodes = [...new Set((search.get('records') || '').split(',').filter(Boolean))]
  const [form] = Form.useForm()
  const { modal, message } = App.useApp()
  const cache = useQueryClient()
  const navigate = useNavigate()
  const today = dayjs().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD')
  const save = useMutation({
    mutationFn: ({ recordCodes, reason, legalBasis, expectedReleaseDate, evidence }) => {
      const body = { recordCodes, reason: reason.trim(), legalBasis: legalBasis.trim() }
      if (expectedReleaseDate) body.expectedReleaseDate = expectedReleaseDate.format('YYYY-MM-DD')
      return createHold(body, evidence?.[0]?.originFileObj)
    },
    // Mở lệnh vừa đặt và cập nhật trạng thái phong tỏa tại các màn hình.
    onSuccess(result) {
      message.success('Đã đặt phong tỏa ' + result.code)
      navigate('/holds/' + result.code)
      return refreshRetention(cache, 'holds')
    },
    onError: (error) => showFieldErrors(form, error),
  })
  // Xác nhận tác động với các hồ sơ đang nằm trong đợt hủy.
  function confirmHold(values) {
    modal.confirm({ title: 'Đặt phong tỏa ' + values.recordCodes.length + ' hồ sơ?',
      content: 'Hồ sơ đang trong đợt hủy chưa hoàn tất sẽ bị rút khỏi đợt.',
      okText: 'Đặt phong tỏa', cancelText: 'Hủy', onOk: () => save.mutate(values) })
  }
  return <><PageHeader title="Đặt phong tỏa" />
    <Form layout="vertical" form={form} initialValues={{ recordCodes: initialCodes }} onFinish={confirmHold} style={{ maxWidth: 720 }}>
      <Form.Item name="recordCodes" label="Hồ sơ" rules={[{ required: true, type: 'array', min: 1, max: 200, message: 'Chọn từ 1 đến 200 hồ sơ' }]}>
        <RecordSearch multiple /></Form.Item>
      <FieldErrorAlert error={save.error} />
      <Form.Item name="reason" label="Lý do" rules={[{ required: true, min: 10, max: 1000, transform: (v) => v?.trim(), message: 'Nhập lý do từ 10 đến 1.000 ký tự' }]}>
        <Input.TextArea rows={3} maxLength={1000} showCount /></Form.Item>
      <Form.Item name="legalBasis" label="Căn cứ pháp lý" rules={[{ required: true, whitespace: true, message: 'Nhập căn cứ pháp lý' }]}>
        <Input maxLength={255} /></Form.Item>
      <Form.Item name="expectedReleaseDate" label="Ngày dự kiến gỡ">
        <DatePicker format="DD/MM/YYYY" disabledDate={(date) => date.format('YYYY-MM-DD') < today} /></Form.Item>
      <Form.Item name="evidence" label="Tệp căn cứ" valuePropName="fileList" getValueFromEvent={(event) => event.fileList}>
        <Upload accept=".pdf,.jpg,.jpeg,.png" beforeUpload={() => false} maxCount={1}>
          <Button icon={<UploadOutlined />}>Chọn tệp căn cứ</Button></Upload></Form.Item>
      <Button type="primary" htmlType="submit" loading={save.isPending}>Đặt phong tỏa</Button>
    </Form></>
}
