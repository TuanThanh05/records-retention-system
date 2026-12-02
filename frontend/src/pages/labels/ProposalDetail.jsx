import { Alert, Button, Card, Descriptions, Result, Spin } from 'antd'
import { useNavigate, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { getProposal } from '../../api/labels'
import { PageHeader } from '../../components/PageHeader'
import { MonoText } from '../../components/MonoText'
import { StatusTag } from '../../components/StatusTag'
import { PROPOSAL_VN, toneOf } from '../../utils/labels'
import { formatDateTime, retentionText } from '../../utils/format'
import { ChangeTable, displayValue } from './ChangeTable'
import { ProposalWarnings, ProposalActions } from './ProposalActions'
import { proposalStatus } from './LabelList'

// Hiển thị nội dung, cảnh báo, so sánh và thao tác của một đề xuất nhãn.
export function ProposalDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const query = useQuery({ queryKey: ['labels','proposal',id], queryFn: ({ signal }) => getProposal(id, signal) })
  if (query.isPending) return <Spin />
  if (query.error?.status === 404) return <Result status="404" title="Không tìm thấy đề xuất"
    extra={<Button onClick={() => navigate('/labels?tab=proposals')}>Về danh sách</Button>} />
  if (query.error) return <Alert type="error" title={query.error.message} />
  const p = query.data
  const entries = [
    ['Phòng ban', <MonoText>{p.department}</MonoText>], ['Nhóm', p.groupCode], ['Kiểu thời hạn', displayValue(p.retentionType)], ['Thời hạn', retentionText(p)],
    ['Cảnh báo trước', p.warningDays == null ? '—' : p.warningDays + ' ngày'], ['Dữ liệu cá nhân', displayValue(p.containsPersonalData)],
    ['Loại tài liệu áp dụng', p.documentTypes.join(', ') || '—'], ['Căn cứ pháp lý', p.legalBasis], ['Lý do đề xuất', p.proposalReason],
    ['Người lập', p.createdBy], ['Ngày lập', formatDateTime(p.createdAt)], ['Ngày gửi', formatDateTime(p.submittedAt)],
    ['Người duyệt', p.reviewedBy], ['Ngày duyệt', formatDateTime(p.reviewedAt)], ['Ý kiến duyệt', p.reviewComment], ['Hiệu lực từ', formatDateTime(p.effectiveAt)],
  ]
  return <><PageHeader title={p.labelName} description={<><MonoText>{p.labelCode + ' v' + p.versionNo}</MonoText>{' '}
    {proposalStatus(p.status)} <StatusTag tone={toneOf(p.proposalType)}>{PROPOSAL_VN[p.proposalType]}</StatusTag></>}
    actions={<ProposalActions key={p.id} proposal={p} />} />
    <div style={{ display: 'grid', gap: 24 }}>
      {p.status === 'REJECTED' && <Alert type="warning" title={'Bị từ chối: ' + p.reviewComment} description="Sửa đề xuất để chuyển về Nháp rồi gửi lại" />}
      <ProposalWarnings warnings={p.warnings} />
      <Card title="Nội dung đề xuất"><Descriptions column={{ xs: 1, sm: 2 }}
        items={entries.map(([label, value]) => ({ key: label, label, children: value ?? '—' }))} /></Card>
      {p.comparison && <Card title={'So sánh với phiên bản ' + p.comparison.againstVersionNo}><ChangeTable changes={p.comparison.changes} /></Card>}
    </div>
  </>
}
