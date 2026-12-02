import { useAuth } from '../../auth/AuthProvider'
import { App, Button, Form, Input } from 'antd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { createDisposal, disposalPath, refreshDisposals } from '../../api/disposals'
import { PageHeader } from '../../components/PageHeader'
import { FieldErrorAlert } from '../retention/FieldErrorAlert'
import { showFieldErrors } from '../../utils/form'
import { EligiblePicker } from './EligiblePicker'

// Thu thập lý do theo giới hạn độ dài của từng thao tác.
export function ReasonField({ name = 'reason', label, max = 500 }) {
  return <Form.Item name={name} label={label} normalize={(value) => value.trimStart()}
    rules={[{ required: true, min: 10, max, transform: (value) => value?.trim(), message: 'Nhập từ 10 đến ' + max + ' ký tự' }]}>
    <Input.TextArea showCount maxLength={max} rows={3} /></Form.Item>
}

// Lập đợt Nháp từ các hồ sơ đã chọn của phòng đang đăng nhập.
export function DisposalCreate() {
  const [form] = Form.useForm()
  const { me } = useAuth()
  const codes = Form.useWatch('recordCodes', form) ?? []
  const cache = useQueryClient()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const save = useMutation({ mutationFn: createDisposal,
    // Hiển thị đợt vừa lập sau khi đồng bộ dữ liệu.
    async onSuccess(batch) {
      await refreshDisposals(cache, batch)
      message.success('Đã lập đợt ' + batch.code)
      navigate(disposalPath(batch.code))
    },
    onError: (error) => showFieldErrors(form, error),
  })
  return <><PageHeader title="Lập đợt hủy" description={'Phòng ' + me.department.name} /><FieldErrorAlert error={save.error} />
    <Form form={form} layout="vertical" initialValues={{ recordCodes: [] }} disabled={save.isPending}
      onFinish={({ reason, recordCodes }) => save.mutate({ reason: reason.trim(), recordCodes })}>
      <ReasonField label="Lý do đề xuất hủy" max={1000} />
      <Form.Item name="recordCodes" label="Hồ sơ" rules={[{ type: 'array', required: true, min: 1, max: 500, message: 'Chọn từ 1 đến 500 hồ sơ' }]}>
        <EligiblePicker />
      </Form.Item>
      <p>Đã chọn {codes.length} hồ sơ</p><Button type="primary" htmlType="submit" loading={save.isPending}>Lưu nháp</Button>
    </Form></>
}
