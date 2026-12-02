import { Button, DatePicker, Input, Select, Space, Typography } from 'antd'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { listDisposals } from '../../api/disposals'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'
import { QueryTable } from '../../components/QueryTable'
import { codeColumn } from '../../components/recordColumns'
import { StatusTag } from '../../components/StatusTag'
import { colors } from '../../styles/theme'
import { BATCH_VN, toneOf } from '../../utils/labels'
import { formatDateTime } from '../../utils/format'
import { options, dateRange } from '../../utils/form'
import { useListParams } from '../retention/useListParams'

// Hiển thị lý do đầy đủ khi trỏ vào nội dung rút gọn.
function shortReason(value, muted) {
  return value ? <Typography.Text style={{ maxWidth: 200, color: muted ? colors.textMuted : undefined }}
    ellipsis={{ tooltip: value }}>{value}</Typography.Text> : '—'
}

const columns = [codeColumn('Mã đợt', '/disposals'), { title: 'Phòng ban', dataIndex: 'department' },
  { title: 'Lý do', dataIndex: 'reason', render: (value) => shortReason(value, false) },
  { title: 'Số hồ sơ', dataIndex: 'recordCount' }, { title: 'Người lập', dataIndex: 'createdBy' },
  { title: 'Ngày lập', dataIndex: 'createdAt', render: formatDateTime }, { title: 'Ngày gửi', dataIndex: 'submittedAt', render: formatDateTime },
  { title: 'Giờ hủy dự kiến', dataIndex: 'scheduledAt', render: formatDateTime },
  { title: 'Trạng thái', dataIndex: 'status', render: (status) => <StatusTag tone={toneOf(status)}>{BATCH_VN[status]}</StatusTag> },
  { title: 'Lần trả lại gần nhất', dataIndex: 'lastReturnReason', render: (value) => shortReason(value, true) }]

// Tra cứu và lọc các đợt hủy trong phạm vi được xem.
export function DisposalList() {
  const { can, scopeOf } = useAuth()
  const all = scopeOf('DISPOSAL.VIEW') === 'ALL'
  const { params, filter, pagination } = useListParams(all ? ['departmentCode', 'status', 'from', 'to'] : ['status', 'from', 'to'])
  const query = useQuery({ queryKey: ['disposals', 'list', params], queryFn: ({ signal }) => listDisposals(params, signal) })
  return <><PageHeader title="Đợt hủy" actions={can('DISPOSAL.MANAGE') && <Link to="/disposals/new"><Button type="primary">Lập đợt hủy</Button></Link>} />
    <Space wrap style={{ marginBottom: 24 }}>
      <Select aria-label="Trạng thái" placeholder="Trạng thái" style={{ minWidth: 180 }} allowClear options={options(BATCH_VN)} value={params.status} onChange={(status) => filter({ status })} />
      <DatePicker.RangePicker format="DD/MM/YYYY" allowEmpty={[true, true]} value={dateRange(params.from, params.to) ?? null}
        onChange={(dates) => filter({ from: dates?.[0]?.format('YYYY-MM-DD'), to: dates?.[1]?.format('YYYY-MM-DD') })} />
      {all && <Input aria-label="Mã phòng ban" placeholder="Mã phòng ban" maxLength={10} value={params.departmentCode ?? ''}
        onChange={(event) => filter({ departmentCode: event.target.value.toUpperCase() })} />}
    </Space><QueryTable query={query} rows={query.data?.items ?? []} columns={columns} pagination={pagination(query.data)} /></>
}
