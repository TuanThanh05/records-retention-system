import { useState } from 'react'
import { Alert, App, Button, Checkbox, Drawer, Form, Input, Modal, Space, Tooltip } from 'antd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { transitionRecord } from '../../api/records'
import { useAuth } from '../../auth/AuthProvider'
import { RecordForm } from './RecordForm'
import { showFieldErrors } from '../../utils/form'

// Điều khiển sửa, gửi, rút và hủy bỏ theo quyền, trạng thái và lịch sử hồ sơ.
export function RecordActions({ record, isOwner }) {
  const { can } = useAuth()
  const { modal, message } = App.useApp()
  const [panel, setPanel] = useState(null)
  const [form] = Form.useForm()
  const cache = useQueryClient()
  const inUse = record.status === 'IN_USE'
  const everSubmitted = record.history.some((item) => item.action === 'RECORD_SUBMIT')
  const hasActiveFile = record.files.some((file) => file.isActive)
  const mutation = useMutation({
    mutationFn: ({ action, body }) => transitionRecord(record.code, action, body),
    // Đồng bộ trạng thái sau khi máy chủ hoàn thành thao tác.
    onSuccess(saved) {
      cache.setQueryData(['records', 'detail', record.code], saved)
      cache.invalidateQueries({ queryKey: ['records', 'list'] })
      setPanel(null)
      message.success('Đã cập nhật hồ sơ')
    },
    // Hiển thị lỗi nghiệp vụ và đánh dấu trường sai trong biểu mẫu hủy.
    onError(error, variables) {
      if (variables.action === 'cancel') showFieldErrors(form, error)
      else message.error(error.message)
    },
  })
  // Yêu cầu xác nhận trước khi gửi hoặc rút yêu cầu lưu trữ.
  function confirmTransition(action) {
    const submit = action === 'submit'
    modal.confirm({ title: submit ? 'Gửi lưu trữ?' : 'Rút yêu cầu lưu trữ?',
      content: submit ? 'Sau khi gửi, hồ sơ bị khóa sửa cho đến khi được duyệt hoặc trả lại.' : undefined,
      okText: submit ? 'Gửi lưu trữ' : 'Rút yêu cầu', cancelText: 'Hủy',
      onOk: () => mutation.mutateAsync({ action }) })
  }
  if (!isOwner) return null
  return <Space wrap>
    {inUse && can('RECORD.UPDATE') && <Button onClick={() => setPanel('edit')}>Sửa</Button>}
    {inUse && can('RECORD.SUBMIT') && <Tooltip title={!hasActiveFile ? 'Cần ít nhất 1 file' : undefined}>
      <span><Button type="primary" disabled={!hasActiveFile} onClick={() => confirmTransition('submit')}>Gửi lưu trữ</Button></span>
    </Tooltip>}
    {record.status === 'PENDING_ARCHIVE' && can('RECORD.SUBMIT') && <Button onClick={() => confirmTransition('withdraw')}>Rút yêu cầu</Button>}
    {inUse && can('RECORD.CANCEL') && !everSubmitted && <Button danger onClick={() => { mutation.reset(); setPanel('cancel') }}>Hủy bỏ hồ sơ</Button>}
    <Drawer title="Sửa hồ sơ" size={600} open={panel === 'edit'} onClose={() => setPanel(null)}>
      {panel === 'edit' && <RecordForm record={record} onCancel={() => setPanel(null)} onDone={() => setPanel(null)} />}
    </Drawer>
    <Modal title="Hủy bỏ hồ sơ" open={panel === 'cancel'} destroyOnHidden okText="Hủy bỏ hồ sơ" cancelText="Quay lại"
      okButtonProps={{ danger: true }} confirmLoading={mutation.isPending} onOk={() => form.submit()} onCancel={() => setPanel(null)}>
      <Form layout="vertical" form={form} clearOnDestroy onFinish={({ reason, confirm }) => mutation.mutate({ action: 'cancel', body: { reason: reason.trim(), confirm } })}>
        <Form.Item name="reason" label="Lý do hủy bỏ" rules={[{ required: true, min: 10, max: 500, transform: (v) => v?.trim(), message: 'Nhập lý do từ 10 đến 500 ký tự' }]}>
          <Input.TextArea maxLength={500} showCount rows={3} />
        </Form.Item>
        <Form.Item name="confirm" valuePropName="checked" rules={[{ type: 'enum', enum: [true], required: true, message: 'Bạn cần xác nhận thao tác hủy bỏ' }]}>
          <Checkbox>Tôi hiểu thao tác này không thể hoàn tác</Checkbox>
        </Form.Item>
        {mutation.error && <Alert type="error" title={mutation.error.message} />}
      </Form>
    </Modal>
  </Space>
}
