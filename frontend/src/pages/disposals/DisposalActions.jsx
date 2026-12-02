import { Alert, App, Button, Checkbox, Drawer, Form, Input, Modal, Space, Table } from 'antd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { actOnDisposal, editDisposal, refreshDisposals } from '../../api/disposals'
import { useAuth } from '../../auth/AuthProvider'
import { EmptyState } from '../../components/EmptyState'
import { codeColumn, recordTitleColumn } from '../../components/recordColumns'
import { showFieldErrors } from '../../utils/form'
import { FieldErrorAlert } from '../retention/FieldErrorAlert'
import { ReasonField } from './DisposalCreate'
import { EligiblePicker } from './EligiblePicker'

const titles = {
  edit: 'Sửa', submit: 'Gửi duyệt', cancel: 'Hủy bỏ đợt', exclusions: 'Đề nghị loại', 'exclusions/remove': 'Bỏ đề nghị loại',
  'approve-level-1': 'Đồng ý đợt', 'approve-level-2': 'Phê duyệt hủy', 'return-level-1': 'Trả lại', 'return-level-2': 'Trả lại',
  revoke: 'Thu hồi quyết định hủy',
}

// Hiển thị các nút thao tác theo quyền, người lập và trạng thái của đợt.
export function DisposalActions({ batch, head, open }) {
  const { me, can } = useAuth()
  const owner = can('DISPOSAL.MANAGE') && batch.createdBy === me.email && batch.status === 'DRAFT'
  const director = can('DISPOSAL.APPROVE_LEVEL_2') && batch.status === 'PENDING_LEVEL_2'
  const revoke = can('DISPOSAL.REVOKE') && batch.status === 'APPROVED' && !batch.startedAt
  const actions = owner ? ['edit', 'submit', 'cancel'] : head ? ['approve-level-1', 'return-level-1'] :
    director ? ['approve-level-2', 'return-level-2'] : revoke ? ['revoke'] : []
  return actions.map((action) => <Button key={action} danger={action === 'revoke' || action === 'cancel'}
    type={action === 'submit' || action.startsWith('approve-') ? 'primary' : 'default'}
    onClick={() => open({ action })}>{titles[action]}</Button>)
}

// Chọn hồ sơ đang có để bớt khỏi danh mục của đợt.
function RemovalPicker({ records, value = [], onChange }) {
  return <Table size="middle" rowKey="code" pagination={false} dataSource={records} locale={{ emptyText: <EmptyState /> }}
    columns={[codeColumn('Mã hồ sơ', '/records'), recordTitleColumn]} rowSelection={{ selectedRowKeys: value, onChange }} />
}

// Soạn thay đổi lý do, hồ sơ thêm và hồ sơ bớt trong ngăn sửa đợt.
function EditFields({ batch, form }) {
  const removed = Form.useWatch('removeRecordCodes', form) ?? []
  return <><ReasonField label="Lý do đề xuất hủy" max={1000} />
    <Form.Item name="removeRecordCodes" label="Chọn hồ sơ để bớt" rules={[{ type: 'array', max: 500, message: 'Chọn tối đa 500 hồ sơ' }]}>
      <RemovalPicker records={batch.records} /></Form.Item>
    {removed.length > 0 && <ReasonField name="removeReason" label="Lý do bớt hồ sơ" />}
    <Form.Item name="addRecordCodes" label="Chọn hồ sơ để thêm" rules={[{ type: 'array', max: 500, message: 'Chọn tối đa 500 hồ sơ' }]}>
      <EligiblePicker departmentCode={batch.department} exclude={batch.records.map((row) => row.code)} /></Form.Item></>
}

// Lấy đúng các trường đã thay đổi để gửi yêu cầu sửa Nháp.
function draftChanges(batch, values) {
  const body = {}
  const reason = values.reason.trim()
  if (reason !== batch.reason) body.reason = reason
  if (values.addRecordCodes?.length) body.addRecordCodes = values.addRecordCodes
  if (values.removeRecordCodes?.length) {
    body.removeRecordCodes = values.removeRecordCodes
    body.removeReason = values.removeReason.trim()
  }
  return body
}

// Hiển thị lời xác nhận, lý do hoặc ý kiến tương ứng từng thao tác.
function ActionFields({ batch, action, recordCode }) {
  const count = batch.records.filter((row) => row.exclusionRequested).length
  if (action === 'submit') return <p>Gửi đợt cho Trưởng phòng phòng {batch.department} duyệt cấp 1?</p>
  if (action === 'exclusions/remove') return <p>Bỏ đề nghị loại hồ sơ {recordCode}?</p>
  const approving = action.startsWith('approve-')
  return <>
    {action === 'approve-level-1' && count > 0 && <Alert type="warning" title={count + ' hồ sơ đề nghị loại sẽ bị loại khỏi đợt'} />}
    {action === 'approve-level-2' && <Alert type="warning" title={'Sau số ngày chờ theo tham số hệ thống, ' + batch.recordCount + ' hồ sơ sẽ bị hủy bằng mật mã và không khôi phục được'} />}
    {action === 'cancel' && <p>Hồ sơ vẫn giữ dấu Đủ điều kiện hủy và đưa được vào đợt khác</p>}
    {approving ? <Form.Item name="comment" label="Ý kiến" rules={[{ max: 500, message: 'Ý kiến tối đa 500 ký tự' }]}>
      <Input.TextArea rows={3} showCount maxLength={500} /></Form.Item> : <ReasonField label="Lý do" />}
    {(action === 'approve-level-2' || action === 'revoke') && <Form.Item name="confirm" valuePropName="checked"
      rules={[{ type: 'enum', enum: [true], required: true, message: 'Vui lòng xác nhận' }]}>
      <Checkbox>{action === 'revoke' ? 'Tôi xác nhận thu hồi; đợt về Nháp và phải duyệt lại từ cấp 1' : 'Tôi hiểu hồ sơ sẽ bị hủy vĩnh viễn'}</Checkbox></Form.Item>}
  </>
}

// Tạo nội dung gửi cho thao tác duyệt, trả lại, đề nghị loại hoặc thu hồi.
function actionBody(action, recordCode, values) {
  if (action === 'submit') return undefined
  if (action === 'exclusions/remove') return { recordCode }
  if (action === 'exclusions') return { recordCode, reason: values.reason.trim() }
  if (action.startsWith('approve-')) return values.comment?.trim() ? { comment: values.comment.trim() } : {}
  if (action === 'revoke') return { reason: values.reason.trim(), confirm: true }
  return { reason: values.reason.trim() }
}

// Gửi thao tác đã xác nhận và nạp lại đợt nếu quyền hoặc trạng thái đã đổi.
export function DisposalDialog({ batch, dialog: { action, recordCode }, close }) {
  const [form] = Form.useForm()
  const confirmed = Form.useWatch('confirm', form)
  const cache = useQueryClient()
  const { message } = App.useApp()
  const edit = action === 'edit'
  const mutation = useMutation({ mutationFn: (body) => edit ? editDisposal(batch.code, body) : actOnDisposal(batch.code, action, body),
    // Cập nhật chi tiết ngay khi máy chủ chấp nhận thao tác.
    async onSuccess(saved) {
      await refreshDisposals(cache, saved)
      close()
    },
    // Giữ lỗi nhập liệu trong biểu mẫu và đóng thao tác đã mất hiệu lực.
    async onError(error) {
      if (error.status === 409 || error.status === 403) {
        message.error(error.message)
        close()
        await cache.invalidateQueries({ queryKey: ['disposals', 'detail', batch.code] })
      } else showFieldErrors(form, error)
    },
  })
  // Bỏ qua yêu cầu sửa nếu nội dung đợt không thay đổi.
  function submit(values) {
    const body = edit ? draftChanges(batch, values) : actionBody(action, recordCode, values)
    if (edit && !Object.keys(body).length) { close(); return }
    mutation.mutate(body)
  }
  const content = <Form form={form} layout="vertical" disabled={mutation.isPending}
    initialValues={edit ? { reason: batch.reason } : undefined} onFinish={submit}>
    {edit ? <EditFields batch={batch} form={form} /> : <ActionFields batch={batch} action={action} recordCode={recordCode} />}
    <FieldErrorAlert error={mutation.error} />
  </Form>
  const cancel = mutation.isPending ? undefined : close
  if (edit) return <Drawer open size={960} title="Sửa đợt hủy" onClose={cancel} extra={<Space>
    <Button onClick={cancel}>Đóng</Button><Button type="primary" loading={mutation.isPending} onClick={() => form.submit()}>Lưu thay đổi</Button>
  </Space>}>{content}</Drawer>
  return <Modal open title={titles[action]} cancelText="Đóng" okText={titles[action]} onCancel={cancel}
    confirmLoading={mutation.isPending} okButtonProps={{ disabled: (action === 'approve-level-2' || action === 'revoke') && !confirmed,
      danger: action === 'cancel' || action === 'revoke' }} onOk={() => form.submit()}>{content}</Modal>
}
