import { Alert, App, Button, Dropdown, Space, Table, Tooltip } from 'antd'
import { LockOutlined } from '@ant-design/icons'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router'
import { exportRecords, listRecords } from '../../api/records'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'
import { MonoText } from '../../components/MonoText'
import { StatusTag } from '../../components/StatusTag'
import { EmptyState } from '../../components/EmptyState'
import { colors } from '../../styles/theme'
import { formatDate } from '../../utils/format'
import { RECORD_VN, VALIDITY_VN, toneOf } from '../../utils/labels'
import { RecordFilters } from './RecordFilters'
import { renderExpiry } from './recordValues'

const FILTER_KEYS = ['q', 'status', 'groupCode', 'documentTypeCode', 'validity', 'onHold', 'mine',
  'documentDateFrom', 'documentDateTo', 'expiryDateFrom', 'expiryDateTo', 'sortBy', 'sortDir', 'page']

// Tra cứu, phân trang và xuất danh sách hồ sơ theo phạm vi quyền.
export function RecordList() {
  const { can, scopeOf, me } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useSearchParams()
  const params = Object.fromEntries([...search].filter(([key, value]) => FILTER_KEYS.includes(key) && value))
  const invalidRange = ['documentDate', 'expiryDate'].some((prefix) => {
    const from = params[prefix + 'From']
    const to = params[prefix + 'To']
    return from && to && from > to
  })
  const records = useQuery({ enabled: !invalidRange, queryKey: ['records', 'list', params], queryFn: ({ signal }) => listRecords(params, signal) })
  const { message } = App.useApp()
  const exporting = useMutation({ mutationFn: (format) => exportRecords(params, format), onError: (error) => message.error(error.message) })
  const all = scopeOf('RECORD.VIEW') === 'ALL'
  const columns = [
    { title: 'Mã hồ sơ', dataIndex: 'code', render: (code) => <MonoText to={'/records/' + code}>{code}</MonoText> },
    { title: 'Tiêu đề', dataIndex: 'title', render: (title, row) => <Space>{title}{row.isOnHold &&
      <Tooltip title="Đang phong tỏa"><LockOutlined style={{ color: colors.accent }} /></Tooltip>}</Space> },
    { title: 'Loại tài liệu', dataIndex: ['documentType', 'name'] },
    { title: 'Nhóm', dataIndex: ['group', 'name'] },
    { title: 'Trạng thái', dataIndex: 'status', render: (status) => <StatusTag tone={toneOf(status)}>{RECORD_VN[status]}</StatusTag> },
    { title: 'Hiệu lực', dataIndex: 'validity', render: (v) => <span style={{ color: colors.textMuted }}>{VALIDITY_VN[v]}</span> },
    { title: 'Ngày tài liệu', dataIndex: 'documentDate', render: formatDate },
    { title: 'Ngày hết hạn', dataIndex: 'expiry', render: renderExpiry },
    ...(all ? [{ title: 'Phòng ban', dataIndex: 'department' }] : []),
    { title: 'Người tạo', dataIndex: 'createdBy' },
  ]
  return <>
    <PageHeader title="Hồ sơ" description={all ? 'Hồ sơ toàn doanh nghiệp' : 'Hồ sơ của phòng ' + me.department.name} actions={<Space wrap>
      {can('RECORD.EXPORT') && <Dropdown menu={{ items: [{ key: 'xlsx', label: 'Excel' }, { key: 'pdf', label: 'PDF' }],
        onClick: ({ key }) => exporting.mutate(key) }}><Button loading={exporting.isPending} disabled={invalidRange}>Xuất danh sách</Button></Dropdown>}
      {can('RECORD.CREATE') && <Button type="primary" onClick={() => navigate('/records/new')}>Tạo hồ sơ</Button>}
    </Space>} />
    <RecordFilters key={search.toString()} params={params} error={records.error} apply={(filters) => setSearch(Object.fromEntries(Object.entries(filters).filter(([, value]) => value)))} />
    {invalidRange && <Alert type="error" title="Ngày bắt đầu không được sau ngày kết thúc" />}
    {records.error && <Alert type="error" title={records.error.message} />}
    <Table size="middle" rowKey="code" scroll={{ x: 1050 }} columns={columns} dataSource={records.data?.items}
      loading={records.isFetching} locale={{ emptyText: <EmptyState description="Không có hồ sơ phù hợp" /> }}
      pagination={{ current: Number(params.page || 1), pageSize: records.data?.pageSize ?? 20, total: records.data?.total,
        showSizeChanger: false, onChange: (page) => setSearch({ ...params, page: String(page) }) }} />
  </>
}
