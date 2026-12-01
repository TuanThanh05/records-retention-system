import { useState } from 'react'
import { Alert, App, Button, Form, Input, Modal, Space } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getApprovals, transitionRecord } from '../../api/records'
import { useAuth } from '../../auth/AuthProvider'
import { renderExpiry } from './recordValues'
import { showFieldErrors } from '../../utils/form'

// Duyệt hoặc từ chối hồ sơ đang nằm trong hàng chờ của tài khoản.
export function RecordApproval({ record }) {
  const { can } = useAuth()
  const { message, modal } = App.useApp()
  const cache = useQueryClient()
  const [form] = Form.useForm()
  const [rejectOpen, setRejectOpen] = useState(false)
  const eligible = record.status === 'PENDING_ARCHIVE' && can('RECORD.APPROVE_ARCHIVE')
  const queue = useQuery({ queryKey: ['approvals'], queryFn: getApprovals, enabled: eligible })
  const detailKey = ['records', 'detail', record.code]
  const decision = useMutation({
    mutationFn: ({ action, reason }) => action === 'approve'
      ? transitionRecord(record.code, 'approve')
      : transitionRecord(record.code, 'reject', { reason }),
    // Áp dụng chi tiết mới và đồng bộ hàng chờ, danh sách hồ sơ và thông báo.
    async onSuccess(saved, { action }) {
      setRejectOpen(false)
      await cache.cancelQueries({ queryKey: detailKey, exact: true })
      cache.setQueryData(detailKey, saved)
      for (const key of [['approvals'], ['records', 'list'], ['notifications']]) {
        cache.invalidateQueries({ queryKey: key })
      }
      message.success(action === 'approve' ? 'Đã duyệt lưu trữ' : 'Đã từ chối, hồ sơ trả về người tạo')
    },
    // Hiện lỗi trường nhập hoặc nạp lại quyền duyệt khi hồ sơ đã thay đổi.
    onError(error, { action }) {
      message.error(error.message)
      if (action === 'reject' && error.status === 422) showFieldErrors(form, error)
      if (error.status === 409 || (error.status === 403 && ['NOT_APPROVER', 'SEPARATION_OF_DUTIES'].includes(error.code))) {
        setRejectOpen(false)
        cache.invalidateQueries({ queryKey: detailKey })
        cache.invalidateQueries({ queryKey: ['approvals'] })
      }
    },
  })
  // Xác nhận nhãn và hạn dự kiến trước khi duyệt lưu trữ.
  function confirmApproval() {
    const label = record.label
    modal.confirm({ title: 'Duyệt lưu trữ?', okText: 'Duyệt lưu trữ', cancelText: 'Hủy',
      content: <>
        <p>{label ? `Hồ sơ sẽ được gắn nhãn ${label.code} – ${label.name} (phiên bản ${label.versionNo}) và tính hạn lưu trữ chính thức.` :
          'Loại tài liệu chưa có nhãn hiệu lực'}</p>
        <p>Hạn dự kiến hiện tại: {renderExpiry(record.expiry)}</p>
      </>,
      onOk: () => decision.mutate({ action: 'approve' }),
    })
  }
  if (!eligible) return null
  if (queue.error) return <Alert type="error" title={queue.error.message} />
  if (!queue.data?.items?.some((item) => item.code === record.code)) return null
  return <Space wrap>
    <Button type="primary" disabled={decision.isPending} onClick={confirmApproval}>Duyệt lưu trữ</Button>
    <Button danger disabled={decision.isPending} onClick={() => setRejectOpen(true)}>Từ chối</Button>
    <Modal title="Từ chối lưu trữ" open={rejectOpen} destroyOnHidden okText="Từ chối" cancelText="Hủy"
      okButtonProps={{ danger: true }} confirmLoading={decision.isPending} onOk={() => form.submit()}
      onCancel={() => { if (!decision.isPending) setRejectOpen(false) }}>
      <Form form={form} clearOnDestroy layout="vertical" onFinish={({ reason }) => decision.mutate({ action: 'reject', reason: reason.trim() })}>
        <Form.Item name="reason" label="Lý do từ chối" rules={[{ required: true, type: 'string', min: 10, max: 500,
          transform: (text) => text?.trim(), message: 'Nhập lý do từ 10 đến 500 ký tự' }]}>
          <Input.TextArea rows={4} maxLength={500} showCount />
        </Form.Item>
      </Form>
    </Modal>
  </Space>
}
