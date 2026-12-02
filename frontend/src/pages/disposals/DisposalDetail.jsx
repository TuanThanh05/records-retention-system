import { useEffect, useState } from 'react'
import { Alert, Button, Card, Dropdown, Result, Space, Spin, Steps, Timeline, Typography } from 'antd'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { disposalPath, getDisposal } from '../../api/disposals'
import { downloadFile } from '../../api/download'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'
import { RecordFields } from '../../components/RecordFields'
import { MonoText } from '../../components/MonoText'
import { QueryTable } from '../../components/QueryTable'
import { StatusTag } from '../../components/StatusTag'
import { codeColumn, recordTitleColumn } from '../../components/recordColumns'
import { Tooltip } from 'antd'
import { BATCH_ITEM_VN, BATCH_VN, DISPOSAL_ACTION_VN, toneOf } from '../../utils/labels'
import { fileError } from '../../utils/fileError'
import { formatDate, formatDateTime, formatDuration } from '../../utils/format'
import { colors } from '../../styles/theme'
import { documentTypeColumn, expiryColumn, labelColumn } from './EligiblePicker'
import { DisposalActions, DisposalDialog } from './DisposalActions'

const steps = ['DRAFT', 'PENDING_LEVEL_1', 'PENDING_LEVEL_2', 'APPROVED', 'COMPLETED']
const itemColumn = { title: 'Trong đợt', dataIndex: 'itemStatus', render: (status) => <StatusTag tone={toneOf(status)}>{BATCH_ITEM_VN[status]}</StatusTag> }
const removedColumns = [codeColumn('Mã hồ sơ', '/records'), recordTitleColumn, itemColumn, { title: 'Lý do', dataIndex: 'reason' }]
const recordColumns = [removedColumns[0], recordTitleColumn, documentTypeColumn, labelColumn,
  { title: 'Ngày tài liệu', dataIndex: 'documentDate', render: formatDate }, expiryColumn, itemColumn,
  { title: 'Đề nghị loại', dataIndex: 'exclusionRequested', render: (requested, row) => requested ?
    <Tooltip title={row.reason}><span><StatusTag tone="warning">Đề nghị loại</StatusTag></span></Tooltip> : '—' },
  { title: 'Kết quả hủy', dataIndex: 'disposedAt', render: (at, row) => at ? formatDateTime(at) : row.attemptCount > 0 ?
    <span style={{ color: colors.danger }}>Lỗi {row.attemptCount} lần: {row.lastError}</span> : '—' }]

// Cập nhật thời gian còn lại mỗi phút trong khi chờ hệ thống hủy.
function DisposalCountdown({ scheduledAt }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(timer)
  }, [])
  const minutes = Math.ceil((Date.parse(scheduledAt) - now) / 60000)
  return <Alert type="info" title={'Hệ thống sẽ hủy lúc ' + formatDateTime(scheduledAt) + ' · còn ' + formatDuration(minutes)} />
}

// Ghép thông tin người duyệt, thời điểm và ý kiến theo từng cấp.
function approvalText(level) {
  return level && [level.approver + ' lúc ' + formatDateTime(level.approvedAt), level.comment].filter(Boolean).join(' · ')
}

// Hiển thị tiến trình, hồ sơ, biên bản và các thao tác phù hợp với đợt hiện tại.
function DisposalContent({ batch, query }) {
  const { can, me } = useAuth()
  const [dialog, setDialog] = useState(null)
  const { code, status, certificate } = batch
  const head = status === 'PENDING_LEVEL_1' && can('DISPOSAL.APPROVE_LEVEL_1') && me.email !== batch.createdBy
    && me.department?.code === batch.department
  const download = useMutation({ mutationFn: (format) => format ? downloadFile(disposalPath(code) + '/export', { format }) :
    downloadFile(disposalPath(code) + '/certificate') })
  const columns = head ? [...recordColumns, { title: 'Thao tác', key: 'actions', render: (_, row) => row.itemStatus === 'INCLUDED' &&
    <Button onClick={() => setDialog({ action: row.exclusionRequested ? 'exclusions/remove' : 'exclusions', recordCode: row.code })}>
      {row.exclusionRequested ? 'Bỏ đề nghị loại' : 'Đề nghị loại'}</Button> }] : recordColumns
  return <><PageHeader title={'Đợt hủy ' + code}
    description={<><StatusTag tone={toneOf(status)}>{BATCH_VN[status]}</StatusTag> {batch.departmentName}</>}
    actions={<Space wrap><DisposalActions batch={batch} head={head} open={setDialog} />
      {can('DISPOSAL.EXPORT') && <Dropdown trigger={['click']} menu={{ items: [{ key: 'xlsx', label: 'Excel' }, { key: 'pdf', label: 'PDF' }],
        onClick: ({ key }) => download.mutate(key) }}><Button loading={download.isPending}>Xuất danh mục</Button></Dropdown>}</Space>} />
    <Space orientation="vertical" size={24} style={{ width: '100%' }}>
      {download.error && <Alert type="error" title={fileError(download.error)} />}
      {status === 'CANCELLED' ? <Alert type="warning" title={'Đợt đã hủy bỏ: ' + batch.cancelReason} /> :
        <Steps current={steps.indexOf(status)} items={steps.map((key) => ({ title: BATCH_VN[key] }))} />}
      {status === 'DRAFT' && batch.lastReturnReason && <Alert type="warning" title={'Đợt bị trả lại: ' + batch.lastReturnReason} />}
      {status === 'APPROVED' && (batch.startedAt ? <Alert type="info" title={'Hệ thống đang thực hiện hủy từ ' + formatDateTime(batch.startedAt)} /> :
        <DisposalCountdown scheduledAt={batch.scheduledAt} />)}
      {status === 'COMPLETED' && certificate && <Card title="Biên bản hủy" extra={can('CERTIFICATE.DOWNLOAD') &&
        <Button loading={download.isPending} onClick={() => download.mutate()}>Tải biên bản</Button>}>
        <RecordFields entries={[[ 'Số biên bản', certificate.no ], ['Ngày lập', formatDateTime(certificate.issuedAt)], ['Mã băm', <MonoText>{certificate.sha256}</MonoText>]]} /></Card>}
      <Card title="Thông tin"><RecordFields entries={[['Phòng ban', batch.departmentName], ['Lý do', batch.reason], ['Người lập', batch.createdBy],
        ['Ngày lập', formatDateTime(batch.createdAt)], ['Ngày gửi', formatDateTime(batch.submittedAt)], ['Duyệt cấp 1', approvalText(batch.level1)],
        ['Duyệt cấp 2', approvalText(batch.level2)], ['Giờ hủy dự kiến', formatDateTime(batch.scheduledAt)],
        ['Bắt đầu hủy', formatDateTime(batch.startedAt)], ['Hoàn tất', formatDateTime(batch.completedAt)]]} /></Card>
      <Card title="Hồ sơ trong đợt"><QueryTable query={query} rows={batch.records} columns={columns} /></Card>
      {batch.removed.length > 0 && <Card title="Hồ sơ đã loại hoặc rút"><QueryTable query={query} rows={batch.removed} columns={removedColumns} /></Card>}
      <Card title="Lịch sử"><Timeline items={batch.history.map((entry) => ({ key: entry.seq, color: entry.result === 'FAILURE' ? colors.danger : colors.accent,
        content: <>{formatDateTime(entry.at)} · {DISPOSAL_ACTION_VN[entry.action] ?? entry.action} · {entry.by}
          {entry.details?.reason && <div><Typography.Text>{entry.details.reason}</Typography.Text></div>}</> }))} /></Card>
    </Space>
    {dialog && <DisposalDialog key={dialog.action} batch={batch} dialog={dialog} close={() => setDialog(null)} />}
  </>
}

// Tải chi tiết theo mã và cho phép quay lại danh sách khi không tìm thấy đợt.
export function DisposalDetail() {
  const { code } = useParams()
  const query = useQuery({ queryKey: ['disposals', 'detail', code], queryFn: ({ signal }) => getDisposal(code, signal) })
  if (query.isPending) return <Spin />
  if (query.error?.status === 404) return <Result status="404" title="Không tìm thấy đợt hủy" extra={<Link to="/disposals"><Button>Về danh sách</Button></Link>} />
  if (query.error) return <Alert type="error" title={query.error.message} />
  return <DisposalContent key={code} batch={query.data} query={query} />
}
