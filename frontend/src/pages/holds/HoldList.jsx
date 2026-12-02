import { Button, Checkbox, Select, Space, Typography } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { listHolds } from '../../api/holds'
import { PageHeader } from '../../components/PageHeader'
import { QueryTable } from '../../components/QueryTable'
import { StatusTag } from '../../components/StatusTag'
import { codeColumn } from '../../components/recordColumns'
import { formatDate, formatDateTime } from '../../utils/format'
import { HOLD_VN } from '../../utils/labels'
import { options } from '../../utils/form'
import { useListParams } from '../retention/useListParams'

const COLUMNS = [codeColumn('Mã lệnh','/holds'),
  { title: 'Lý do', dataIndex: 'reason', render: (v) => <Typography.Text style={{ maxWidth: 200 }} ellipsis={{ tooltip: v }}>{v}</Typography.Text> },
  { title: 'Căn cứ', dataIndex: 'legalBasis' }, { title: 'Hồ sơ đang phong tỏa', dataIndex: 'activeCount', render: (n,row) => n + '/' + row.recordCount },
  { title: 'Ngày đặt', dataIndex: 'placedAt', render: formatDateTime }, { title: 'Người đặt', dataIndex: 'placedBy' },
  { title: 'Dự kiến gỡ', dataIndex: 'expectedReleaseDate', render: (v,row) => <Space>{formatDate(v)}{row.overdue && <StatusTag tone="warning">Quá hạn</StatusTag>}</Space> },
  { title: 'Tệp căn cứ', dataIndex: 'hasEvidence', render: (v) => v ? 'Có' : '—' },
  { title: 'Trạng thái', dataIndex: 'status', render: (status) => <StatusTag tone={status === 'ACTIVE' ? 'accent' : 'neutral'}>{HOLD_VN[status]}</StatusTag> }]

// Tra cứu các lệnh phong tỏa và mở màn hình lập lệnh.
export function HoldList() {
  const navigate = useNavigate()
  const { params, filter, pagination } = useListParams(['status','overdue'])
  const query = useQuery({ queryKey: ['holds','list',params], queryFn: ({ signal }) => listHolds(params, signal) })
  return <><PageHeader title="Phong tỏa" actions={<Button type="primary" onClick={() => navigate('/holds/new')}>Đặt phong tỏa</Button>} />
    <Space wrap style={{ marginBottom: 24 }}>
      <Select allowClear aria-label="Trạng thái" placeholder="Trạng thái" style={{ minWidth: 160 }}
        options={options(HOLD_VN)} value={params.status} onChange={(status) => filter({ status })} />
      <Checkbox checked={params.overdue === 'true'} onChange={(e) => filter({ overdue: e.target.checked ? 'true' : undefined })}>Chỉ lệnh quá ngày dự kiến gỡ</Checkbox>
    </Space>
    <QueryTable query={query} rows={query.data?.items ?? []} columns={COLUMNS} pagination={pagination(query.data)} /></>
}
