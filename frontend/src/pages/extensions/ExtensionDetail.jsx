import { useState } from 'react'
import { Alert, App, Button, Form, Input, Modal, Result, Space, Spin } from 'antd'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { getExtension, reviewExtension } from '../../api/extensions'
import { refreshRetention } from '../../api/retention'
import { useAuth } from '../../auth/AuthProvider'
import { MonoText } from '../../components/MonoText'
import { StatusTag } from '../../components/StatusTag'
import { PageHeader } from '../../components/PageHeader'
import { RecordFields } from '../../components/RecordFields'
import { formatDate, formatDateTime, formatPeriod } from '../../utils/format'
import { EXTENSION_VN, toneOf } from '../../utils/labels'
import { showFieldErrors } from '../../utils/form'

// Xác nhận duyệt hoặc từ chối đề xuất và thu nhận ý kiến của người xét duyệt.
function ExtensionReview({ row, action, onClose }) {
  const [form] = Form.useForm()
  const approve = action === 'approve'
  const { message } = App.useApp()
  const cache = useQueryClient()
  const save = useMutation({ mutationFn: ({ comment }) => reviewExtension(row.code, action, comment?.trim() ? { comment: comment.trim() } : {}),
    // Đồng bộ hạn lưu trữ và các hàng chờ sau khi xét duyệt.
    onSuccess() {
      message.success(approve ? 'Đã duyệt gia hạn' : 'Đã từ chối đề xuất gia hạn')
      onClose()
      return refreshRetention(cache, 'extensions')
    },
    // Nạp lại trạng thái đề xuất khi có xung đột hoặc người đề xuất tự duyệt.
    onError(error) {
      showFieldErrors(form, error)
      message.error(error.message)
      if (error.status === 409 || (error.status === 403 && error.code === 'SEPARATION_OF_DUTIES')) {
        onClose()
        cache.invalidateQueries({ queryKey: ['extensions','detail',row.code] })
      }
    },
  })
  return <Modal open title={approve ? 'Duyệt gia hạn' : 'Từ chối đề xuất'} okText={approve ? 'Duyệt gia hạn' : 'Từ chối'}
    cancelText="Hủy" okButtonProps={{ danger: !approve }} onCancel={onClose} confirmLoading={save.isPending} onOk={() => form.submit()}>
    {approve && <p>Hồ sơ sẽ về trạng thái Lưu trữ với hạn mới {formatDate(row.newExpiryDate)}</p>}
    <Form form={form} layout="vertical" onFinish={save.mutate}><Form.Item name="comment" label={approve ? 'Ý kiến' : 'Lý do từ chối'}
      rules={approve ? [] : [{ required: true, min: 10, max: 500, transform: (v) => v?.trim(), message: 'Nhập lý do từ 10 đến 500 ký tự' }]}>
      <Input.TextArea rows={3} showCount maxLength={500} /></Form.Item></Form>
  </Modal>
}

// Hiển thị đề xuất gia hạn và thao tác xét duyệt đúng quyền.
export function ExtensionDetail() {
  const { code } = useParams()
  const { can, me } = useAuth()
  const navigate = useNavigate()
  const [action, setAction] = useState(null)
  const query = useQuery({ queryKey: ['extensions','detail',code], queryFn: ({ signal }) => getExtension(code, signal) })
  if (query.isPending) return <Spin />
  if (query.error?.status === 404) return <Result status="404" title="Không tìm thấy đề xuất gia hạn" extra={<Button onClick={() => navigate('/extensions')}>Về danh sách</Button>} />
  if (query.error) return <Alert type="error" title={query.error.message} />
  const row = query.data
  const review = can('EXTENSION.APPROVE') && row.status === 'PENDING' && row.requestedBy.email !== me.email
  return <><PageHeader title={'Đề xuất gia hạn ' + code} description={<StatusTag tone={toneOf(row.status)}>{EXTENSION_VN[row.status]}</StatusTag>}
    actions={review && <Space><Button type="primary" onClick={() => setAction('approve')}>Duyệt gia hạn</Button>
      <Button danger onClick={() => setAction('reject')}>Từ chối</Button></Space>} />
    {row.status === 'REJECTED' && <Alert type="warning" title={'Bị từ chối: ' + row.reviewComment} />}
    <RecordFields entries={[
      ['Hồ sơ', <><MonoText to={'/records/' + row.recordCode}>{row.recordCode}</MonoText> · {row.recordTitle}</>],
      ['Phòng ban',row.department], ['Hạn cũ',formatDate(row.oldExpiryDate)], ['Hạn mới',formatDate(row.newExpiryDate)],
      ['Gia hạn thêm',formatPeriod(row.extendBy)], ['Lý do',row.reason], ['Người đề xuất',row.requestedBy.fullName],
      ['Ngày đề xuất',formatDateTime(row.requestedAt)], ['Người duyệt',row.reviewedBy?.fullName],
      ['Ngày duyệt',formatDateTime(row.reviewedAt)], ['Ý kiến duyệt',row.reviewComment],
    ]} />
    {review && action && <ExtensionReview key={code} row={row} action={action} onClose={() => setAction(null)} />}</>
}
