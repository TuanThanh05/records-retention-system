import { App, Button, Card, Col, Row, Select, Typography } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { listRuns } from '../../api/admin'
import { QueryTable } from '../../components/QueryTable'
import { StatusTag } from '../../components/StatusTag'
import { colors } from '../../styles/theme'
import { formatDateTime } from '../../utils/format'
import { JOB_VN, RUN_TYPE_VN, toneOf } from '../../utils/labels'
import { useListParams } from '../retention/useListParams'
import { useRunJob } from './useRunJob'

const jobs = { EXPIRY_SCAN: 'Chuyển hồ sơ quá hạn sang Hết hạn và gửi cảnh báo sắp hết hạn',
  DISPOSAL_EXECUTION: 'Hủy các đợt đã phê duyệt và đã đến giờ hủy', AUDIT_ANCHOR: 'Chép mã băm bản ghi nhật ký mới nhất ra tệp neo' }

// Hiển thị kết quả tác vụ theo tên và màu trạng thái chung.
export function runResult(result) {
  return <StatusTag tone={toneOf(result)}>{JOB_VN[result]}</StatusTag>
}

// Chạy tay tác vụ và lọc lịch sử thực hiện theo trang.
export function Jobs() {
  const { modal } = App.useApp()
  const run = useRunJob()
  const { params, filter, pagination } = useListParams(['jobName'])
  const query = useQuery({ queryKey: ['admin', 'jobs', params], queryFn: ({ signal }) => listRuns(params, signal) })
  // Yêu cầu xác nhận riêng trước khi thực hiện hủy.
  function start(job) {
    if (job !== 'DISPOSAL_EXECUTION') return run.mutate(job)
    modal.confirm({ title: 'Hủy ngay mọi đợt đã đến giờ hủy? Không hoàn tác được.', okText: 'Chạy ngay', cancelText: 'Đóng',
      okButtonProps: { danger: true }, onOk: () => run.mutateAsync(job).catch(() => {}) })
  }
  return <><Row gutter={[16, 16]}>{Object.entries(jobs).map(([job, description]) => <Col xs={24} md={8} key={job}>
    <Card title={JOB_VN[job]}><p>{description}</p><Button danger={job === 'DISPOSAL_EXECUTION'} disabled={run.isPending}
      loading={run.isPending && run.variables === job} onClick={() => start(job)}>Chạy ngay</Button></Card></Col>)}</Row>
    <Select style={{ margin: '24px 0 16px', minWidth: 180 }} allowClear placeholder="Tác vụ" aria-label="Tác vụ" value={params.jobName}
      options={[...Object.keys(jobs), 'BACKUP'].map((value) => ({ value, label: JOB_VN[value] }))} onChange={(jobName) => filter({ jobName })} />
    <QueryTable query={query} rows={query.data?.items ?? []} rowKey="id" pagination={pagination(query.data)} columns={[
      { title: 'Lần', dataIndex: 'id' }, { title: 'Tác vụ', dataIndex: 'jobName', render: (v) => JOB_VN[v] },
      { title: 'Kiểu chạy', dataIndex: 'runType', render: (v) => RUN_TYPE_VN[v] }, { title: 'Người chạy', dataIndex: 'triggeredBy', render: (v) => v ?? 'Hệ thống' },
      { title: 'Bắt đầu', dataIndex: 'startedAt', render: formatDateTime },
      { title: 'Thời gian chạy', dataIndex: 'finishedAt', render: (v, r) => v ? ((Date.parse(v) - Date.parse(r.startedAt)) / 1000).toFixed(1) + ' giây' : 'Đang chạy' },
      { title: 'Kết quả', dataIndex: 'result', render: runResult }, { title: 'Đã xử lý', dataIndex: 'processedCount' },
      { title: 'Lỗi', dataIndex: 'errorCount', render: (v) => <span style={{ color: v > 0 ? colors.danger : undefined }}>{v}</span> },
      { title: 'Ghi chú', dataIndex: 'note', render: (v) => <Typography.Text style={{ maxWidth: 220 }} ellipsis={{ tooltip: v }}>{v ?? '—'}</Typography.Text> },
    ]} /></>
}
