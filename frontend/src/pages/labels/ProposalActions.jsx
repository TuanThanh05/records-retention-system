import { useState } from 'react'
import { Alert, App, Button, Checkbox, Drawer, Form, Input, Modal, Space } from 'antd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveProposal, transitionProposal } from '../../api/labels'
import { refreshCatalog } from '../../api/catalog'
import { useAuth } from '../../auth/AuthProvider'
import { showFieldErrors } from '../../utils/form'
import { RuleFields, ReasonFields, ProposalError } from './ProposalFields'
import { proposalPatch, versionValues } from './proposalValues'

const SUCCESS = { edit: 'Đã lưu thay đổi đề xuất', submit: 'Đã gửi duyệt đề xuất', withdraw: 'Đã rút đề xuất về nháp',
  approve: 'Đã phê duyệt đề xuất', reject: 'Đã từ chối đề xuất' }

// Hiển thị cảnh báo rút ngắn và số hồ sơ đang dùng phiên bản hiện hành.
export function ProposalWarnings({ warnings = [] }) {
  return warnings.map((warning) => <Alert type="error" key={warning.code} title={warning.message}
    description={<>{warning.old} → {warning.new}{warning.affectedRecords != null &&
      <div>Đang có {warning.affectedRecords} hồ sơ gắn phiên bản hiện hành</div>}</>} />)
}

// Cho phép người lập và người duyệt xử lý đề xuất theo trạng thái hiện tại.
export function ProposalActions({ proposal }) {
  const { can, me } = useAuth()
  const { message, modal } = App.useApp()
  const cache = useQueryClient()
  const [panel, setPanel] = useState(null)
  const [acknowledged, setAcknowledged] = useState(false)
  const [editForm] = Form.useForm()
  const [rejectForm] = Form.useForm()
  const owner = can('LABEL.PROPOSE') && proposal.createdBy === me.email
  const pending = proposal.status === 'PENDING'
  const editable = owner && ['DRAFT','REJECTED'].includes(proposal.status)
  const reviewer = can('LABEL.APPROVE') && pending && proposal.createdBy !== me.email
  const deactivate = proposal.proposalType === 'DEACTIVATE'
  const mutation = useMutation({
    mutationFn: ({ action, body }) => action === 'edit' ? saveProposal(proposal.id, body) : transitionProposal(proposal.id, action, body),
    // Làm mới cả nội dung so sánh và cảnh báo sau thao tác thành công.
    async onSuccess(result, { action }) {
      setPanel(null)
      message.success(SUCCESS[action])
      if (action === 'approve' && result.typesWithoutLabel?.length) {
        modal.warning({ title: 'Loại tài liệu không còn nhãn', content: 'Các loại tài liệu sau không còn nhãn và sẽ không tạo hồ sơ mới được cho đến khi được gắn nhãn khác: ' + result.typesWithoutLabel.join(', ') })
      }
      await refreshCatalog(cache, action !== 'edit')
    },
    // Báo lỗi theo trường và đọc lại đề xuất khi quyền hoặc trạng thái thay đổi.
    onError(error, { action }) {
      message.error(error.message)
      if (action === 'edit' || action === 'reject') showFieldErrors(action === 'edit' ? editForm : rejectForm, error)
      if (error.status === 409 || (error.status === 403 && ['SEPARATION_OF_DUTIES','NOT_PROPOSAL_OWNER'].includes(error.code))) {
        cache.invalidateQueries({ queryKey: ['labels','proposal',proposal.id] })
      }
    },
  })
  // Gửi các thay đổi từ Drawer, giữ nguyên các trường không được sửa.
  function applyEdit(values) {
    const body = proposalPatch(proposal, values)
    if (!Object.keys(body).length) return setPanel(null)
    mutation.mutate({ action: 'edit', body })
  }
  // Xác nhận gửi hoặc rút đề xuất trước khi chuyển trạng thái.
  function confirmTransition(action) {
    modal.confirm({ title: action === 'submit' ? 'Gửi đề xuất cho Giám đốc phê duyệt?' : 'Rút đề xuất về nháp?',
      okText: 'Xác nhận', cancelText: 'Hủy', onOk: () => mutation.mutate({ action }) })
  }
  // Mở biểu mẫu thao tác mới và bỏ lỗi của lần xử lý trước.
  function openPanel(action) {
    mutation.reset()
    setAcknowledged(false)
    setPanel(action)
  }
  const busy = mutation.isPending
  return <Space wrap>
    {editable && <Button disabled={busy} onClick={() => openPanel('edit')}>Sửa</Button>}
    {owner && proposal.status === 'DRAFT' && <Button type="primary" disabled={busy} onClick={() => confirmTransition('submit')}>Gửi duyệt</Button>}
    {owner && pending && <Button disabled={busy} onClick={() => confirmTransition('withdraw')}>Rút về nháp</Button>}
    {reviewer && <><Button type="primary" disabled={busy} onClick={() => openPanel('approve')}>Phê duyệt</Button>
      <Button danger disabled={busy} onClick={() => openPanel('reject')}>Từ chối</Button></>}
    {editable && panel === 'edit' && <Drawer open size={640} title="Sửa đề xuất" onClose={() => { if (!busy) setPanel(null) }}>
      <Form form={editForm} clearOnDestroy layout="vertical" initialValues={versionValues(proposal)} onFinish={applyEdit}>
        {!deactivate && <RuleFields form={editForm} groupCode={proposal.groupCode} labelCode={proposal.labelCode} />}
        <ReasonFields legalRequired={!deactivate || !!proposal.legalBasis} />
        <ProposalError error={mutation.error} />
        <Button htmlType="submit" type="primary" loading={busy}>Lưu thay đổi</Button>
      </Form></Drawer>}
    {reviewer && panel === 'approve' && <Modal open title={'Phê duyệt đề xuất ' + proposal.labelCode + ' v' + proposal.versionNo + '?'}
      okText="Phê duyệt" cancelText="Hủy" confirmLoading={busy} onCancel={() => { if (!busy) setPanel(null) }}
      okButtonProps={{ disabled: !!proposal.warnings?.length && !acknowledged }} onOk={() => mutation.mutate({ action: 'approve' })}>
      <p>Phiên bản đang hiệu lực (nếu có) sẽ chuyển sang Đã thay thế.</p>
      <ProposalWarnings warnings={proposal.warnings} />
      {!!proposal.warnings?.length && <Checkbox checked={acknowledged} onChange={(e) => setAcknowledged(e.target.checked)}>Tôi đã xem cảnh báo rút ngắn thời hạn</Checkbox>}
    </Modal>}
    {reviewer && panel === 'reject' && <Modal open title="Từ chối đề xuất" okText="Từ chối" cancelText="Hủy" okButtonProps={{ danger: true }}
      confirmLoading={busy} onOk={() => rejectForm.submit()} onCancel={() => { if (!busy) setPanel(null) }}>
      <Form form={rejectForm} clearOnDestroy layout="vertical" onFinish={({ comment }) => mutation.mutate({ action: 'reject', body: { comment: comment.trim() } })}>
        <Form.Item name="comment" label="Lý do từ chối" rules={[{ required: true, min: 10, max: 500, transform: (v) => v?.trim(), message: 'Nhập lý do từ 10 đến 500 ký tự' }]}>
          <Input.TextArea rows={3} maxLength={500} showCount /></Form.Item>
      </Form></Modal>}
  </Space>
}
