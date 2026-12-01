import { Alert, Button, Card, Descriptions, Result, Space, Spin, Timeline } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { getRecord } from '../../api/records'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'
import { EmptyState } from '../../components/EmptyState'
import { StatusTag } from '../../components/StatusTag'
import { MonoText } from '../../components/MonoText'
import { formatDate, formatDateTime, retentionText } from '../../utils/format'
import { RECORD_VN, VALIDITY_VN, HISTORY_ACTION_VN, toneOf } from '../../utils/labels'
import { colors } from '../../styles/theme'
import { renderExpiry } from './recordValues'
import { RecordApproval } from './RecordApproval'
import { RecordActions } from './RecordActions'
import { RecordFiles } from './RecordFiles'

// Hiển thị các cặp nhãn và giá trị theo hai cột.
function RecordFields({ entries }) {
  return <Descriptions column={{ xs: 1, sm: 2 }} items={entries.map(([label, value]) => ({
    key: label, label, children: value ?? '—',
  }))} />
}

// Hiển thị thông tin, thời hạn, tệp và lịch sử của hồ sơ trong phạm vi được xem.
export function RecordDetail() {
  const { code } = useParams()
  const navigate = useNavigate()
  const { can, me } = useAuth()
  const query = useQuery({ queryKey: ['records', 'detail', code], queryFn: ({ signal }) => getRecord(code, signal) })
  if (query.isPending) return <Spin />
  if (query.error?.status === 404) return <Result status="404" title="Không tìm thấy hồ sơ hoặc bạn không có quyền xem"
    extra={<Button onClick={() => navigate('/records')}>Về danh sách</Button>} />
  if (query.error) return <Alert type="error" title={query.error.message} />
  const record = query.data
  const isOwner = record.createdBy.email === me.email
  const label = record.label
  const history = [...record.history].sort((a, b) => a.seq - b.seq)
  return <>
    <PageHeader title={record.title} actions={<Space key={code} wrap>
      <RecordActions record={record} isOwner={isOwner} /><RecordApproval record={record} />
    </Space>}
      description={<span style={{ display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}><MonoText>{code}</MonoText>
        <StatusTag tone={toneOf(record.status)}>{RECORD_VN[record.status]}</StatusTag>
        <StatusTag>{VALIDITY_VN[record.validity]}</StatusTag>
        {record.isOnHold && <StatusTag tone="accent">Đang phong tỏa</StatusTag>}
        {record.isDisposalEligible && <StatusTag>Đủ điều kiện hủy</StatusTag>}
      </span>} />
    <div style={{ display: 'grid', gap: 24 }}>
      <Card title="Thông tin"><RecordFields entries={[
        ['Loại tài liệu', record.documentType.name], ['Nhóm', record.group.name], ['Phòng ban', record.department.name],
        ['Người tạo', record.createdBy.fullName + ' (' + record.createdBy.email + ')'], ['Ngày tạo', formatDateTime(record.createdAt)],
        ['Ngày tài liệu', formatDate(record.documentDate)], ['Ngày kết thúc sự kiện', formatDate(record.eventEndDate)],
        ['Nội dung sự kiện', record.eventNote], ['Mô tả', record.description],
      ]} />
        {record.status === 'IN_USE' && record.lastRejectionReason && <Alert type="warning" title={'Lần duyệt trước bị từ chối: ' + record.lastRejectionReason} />}
        {record.status === 'CANCELLED' && <Alert title={'Lý do hủy bỏ: ' + record.cancelReason} description={formatDateTime(record.cancelledAt)} />}
      </Card>
      <Card title="Thời hạn lưu trữ"><RecordFields entries={[
        ['Nhãn', label && label.code + ' – ' + label.name + ', phiên bản ' + label.versionNo],
        ['Thời hạn', retentionText(label)], ['Mốc tính', formatDate(record.expiry?.startDate)], ['Ngày hết hạn', renderExpiry(record.expiry)],
      ]} />{label?.applied === false && <small>(theo nhãn hiện hành, chưa gắn chính thức)</small>}</Card>
      <RecordFiles key={code} record={record} canEditFiles={record.status === 'IN_USE' && isOwner && can('RECORD.UPDATE')} canDownload={can('RECORD.DOWNLOAD')} />
      <Card title="Lịch sử xử lý">{history.length ? <Timeline items={history.map((item) => ({
        key: item.seq, color: item.result === 'FAILURE' ? colors.danger : colors.accent,
        content: <><strong>{HISTORY_ACTION_VN[item.action] ?? item.action}</strong><div>{formatDateTime(item.at)} · {item.by}</div>{item.reason && <div>{item.reason}</div>}</>,
      }))} /> : <EmptyState description="Chưa có lịch sử xử lý" />}</Card>
    </div>
  </>
}
