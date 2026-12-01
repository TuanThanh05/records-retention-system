import { Alert, Button, Card, Spin, Table } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { getApprovals } from '../../api/records'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'
import { MonoText } from '../../components/MonoText'
import { StatusTag } from '../../components/StatusTag'
import { EmptyState } from '../../components/EmptyState'
import { formatDate, formatDateTime, formatDuration } from '../../utils/format'
import { PROPOSAL_VN } from '../../utils/labels'

// Tạo cột mã nghiệp vụ liên kết tới trang chi tiết tương ứng.
function codeColumn(title, path, dataIndex = 'code') {
  return { title, dataIndex, render: (code) => <MonoText to={path + '/' + encodeURIComponent(code)}>{code}</MonoText> }
}

const waiting = { title: 'Chờ', dataIndex: 'waitingDays', render: (days) =>
  <StatusTag tone={days >= 3 ? 'warning' : 'neutral'}>{days === 0 ? 'Hôm nay' : days + ' ngày'}</StatusTag> }
const submitted = { title: 'Ngày gửi', dataIndex: 'submittedAt', render: formatDateTime }
const department = { title: 'Phòng ban', dataIndex: 'department' }
const count = { title: 'Số hồ sơ', dataIndex: 'recordCount' }
const batch = codeColumn('Mã đợt', '/disposals')

const QUEUES = [
  { field: 'items', title: 'Yêu cầu lưu trữ', permission: 'RECORD.APPROVE_ARCHIVE', columns: [
    codeColumn('Mã hồ sơ', '/records'), { title: 'Tiêu đề', dataIndex: 'title' },
    { title: 'Loại tài liệu', dataIndex: ['documentType', 'name'] }, department,
    { title: 'Người gửi', dataIndex: ['createdBy', 'fullName'] }, submitted, waiting,
  ] },
  { field: 'extensions', title: 'Đề xuất gia hạn', permission: 'EXTENSION.APPROVE', columns: [
    codeColumn('Mã đề xuất', '/extensions'), codeColumn('Hồ sơ', '/records', 'recordCode'),
    { title: 'Hạn cũ → hạn mới', dataIndex: 'oldExpiryDate', render: (old, row) => formatDate(old) + ' → ' + formatDate(row.newExpiryDate) },
    { title: 'Người đề xuất', dataIndex: ['requestedBy', 'fullName'] },
    { title: 'Ngày đề xuất', dataIndex: 'requestedAt', render: formatDateTime }, waiting,
  ] },
  { field: 'disposals', title: 'Đợt hủy chờ duyệt cấp 1', permission: 'DISPOSAL.APPROVE_LEVEL_1', columns: [
    batch, { title: 'Lý do', dataIndex: 'reason' }, count, { title: 'Người lập', dataIndex: 'createdBy' }, submitted, waiting,
  ] },
  { field: 'labelProposals', title: 'Đề xuất nhãn chờ duyệt', permission: 'LABEL.APPROVE', rowKey: 'id', columns: [
    { title: 'Nhãn', dataIndex: 'labelCode', render: (code, row) =>
      <MonoText to={'/labels/proposals/' + encodeURIComponent(row.id)}>{code + ' v' + row.versionNo}</MonoText> },
    { title: 'Loại đề xuất', dataIndex: 'proposalType', render: (type) => PROPOSAL_VN[type] ?? type }, submitted, waiting,
  ] },
  { field: 'disposalsLevel2', title: 'Đợt hủy chờ duyệt cấp 2', permission: 'DISPOSAL.APPROVE_LEVEL_2', columns: [
    batch, department, count, { title: 'Ngày duyệt cấp 1', dataIndex: 'level1ApprovedAt', render: formatDateTime }, waiting,
  ] },
  { field: 'disposalsScheduled', title: 'Đợt đã duyệt, đang chờ hủy', permission: 'DISPOSAL.REVOKE',
    note: 'Thu hồi quyết định hủy ở trang chi tiết đợt', columns: [
      batch, department, count, { title: 'Giờ hủy', dataIndex: 'scheduledAt', render: formatDateTime },
      { title: 'Còn lại', dataIndex: 'minutesLeft', render: formatDuration },
    ] },
]

// Hiển thị các nhóm việc chờ mà máy chủ trả về theo quyền của tài khoản.
export function ApprovalQueue() {
  const { can } = useAuth()
  const queue = useQuery({ queryKey: ['approvals'], queryFn: getApprovals, refetchInterval: 60000 })
  return <>
    <PageHeader title="Hàng chờ duyệt" description="Việc đang chờ bạn xử lý, chờ lâu nhất ở trên"
      actions={<Button icon={<ReloadOutlined />} loading={queue.isFetching} onClick={() => queue.refetch()}>Làm mới</Button>} />
    {queue.isPending && <Spin />}
    {queue.error && <Alert type="error" title={queue.error.message} />}
    <div style={{ display: 'grid', gap: 24 }}>
      {QUEUES.map(({ field, title, permission, columns, rowKey, note }) => {
        const rows = queue.data?.[field]
        if (!can(permission) || !Array.isArray(rows)) return null
        return <Card key={field} title={title + ' (' + rows.length + ')'}>
          {rows.length ? <Table size="middle" rowKey={rowKey ?? 'code'} columns={columns} dataSource={rows}
            pagination={false} scroll={{ x: 'max-content' }} /> : <EmptyState description="Không có mục nào chờ xử lý" />}
          {note && <p>{note}</p>}
        </Card>
      })}
    </div>
  </>
}
