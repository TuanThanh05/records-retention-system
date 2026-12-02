import { useState } from 'react'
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

// Lập đợt Nháp từ các hồ sơ đã chọn trong cùng phòng ban.
export function DisposalCreate() {
  const [form] = Form.useForm()
  const [department, setDepartment] = useState('')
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
  // Kiểm tra mã phòng trước khi truy vấn hồ sơ.
  async function loadDepartment() {
    try { await form.validateFields(['departmentCode']) } catch { return }
    setDepartment(form.getFieldValue('departmentCode'))
  }
  return <><PageHeader title="Lập đợt hủy" /><FieldErrorAlert error={save.error} />
    <Form form={form} layout="vertical" initialValues={{ recordCodes: [] }} disabled={save.isPending}
      onValuesChange={(changes) => { if ('departmentCode' in changes) { setDepartment(''); form.setFieldValue('recordCodes', []) } }}
      onFinish={({ departmentCode, reason, recordCodes }) => save.mutate({ departmentCode, reason: reason.trim(), recordCodes })}>
      <Form.Item name="departmentCode" label="Mã phòng ban" normalize={(value) => value.toUpperCase()}
        rules={[{ required: true, pattern: /^[A-Z0-9]{1,10}$/, message: 'Nhập từ 1 đến 10 chữ cái hoặc chữ số' }]}><Input maxLength={10} /></Form.Item>
      <Button onClick={loadDepartment}>Tải hồ sơ</Button>
      <ReasonField label="Lý do đề xuất hủy" max={1000} />
      <Form.Item name="recordCodes" label="Hồ sơ" rules={[{ type: 'array', required: true, min: 1, max: 500, message: 'Chọn từ 1 đến 500 hồ sơ' }]}>
        {department ? <EligiblePicker key={department} departmentCode={department} /> : <SelectionPlaceholder />}
      </Form.Item>
      <p>Đã chọn {codes.length} hồ sơ</p><Button type="primary" htmlType="submit" loading={save.isPending}>Lưu nháp</Button>
    </Form></>
}

// Nhắc tải hồ sơ trước khi chọn danh mục.
function SelectionPlaceholder() {
  return <span>Nhập mã phòng ban và bấm Tải hồ sơ</span>
}
