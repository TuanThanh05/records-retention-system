import { Alert, Card, Col, DatePicker, Row, Space, Spin, Statistic, Table } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { getSummary } from '../../api/reports'
import { useAuth } from '../../auth/AuthProvider'
import { EmptyState } from '../../components/EmptyState'
import { MonoText } from '../../components/MonoText'
import { PageHeader } from '../../components/PageHeader'
import { colors } from '../../styles/theme'
import { formatDate } from '../../utils/format'
import { dateRange } from '../../utils/form'
import { RECORD_VN, BATCH_VN } from '../../utils/labels'
import { useListParams } from '../retention/useListParams'

const count = { title: 'Số hồ sơ', dataIndex: 'count' }
const yearColumn = { title: 'Năm', dataIndex: 'year' }

// Hiển thị bảng chỉ tiêu hoặc thông báo rỗng trong một thẻ.
function ReportTable({ title, rows, columns, rowKey }) {
  return <Card title={title}>{rows.length ? <Table size="middle" pagination={false} scroll={{ x: 'max-content' }}
    columns={columns} dataSource={rows} rowKey={rowKey} /> : <EmptyState />}</Card>
}

// Trình bày các chỉ tiêu số theo hàng thích ứng với chiều rộng trang.
function Metrics({ entries, cards = false }) {
  return <Row gutter={[16, 16]}>{entries.map(([label, value]) => <Col flex="1 1 150px" key={label}>
    {cards ? <Card><Statistic title={label} value={value} /></Card> : <Statistic title={label} value={value} />}</Col>)}</Row>
}

// Dựng bảng chéo từ các cặp năm và mã phòng có hồ sơ đã hủy.
function DisposedMatrix({ items }) {
  const departments = [...new Set(items.map((r) => r.department))].sort()
  const years = new Map()
  for (const { year, department, count } of items) {
    if (!years.has(year)) years.set(year, new Map())
    years.get(year).set(department, count)
  }
  const rows = [...years].map(([year, counts]) => ({ year, counts }))
  const columns = [yearColumn, ...departments.map((code) => ({ title: code, key: code, render: (_, r) => r.counts.get(code) ?? 0 }))]
  return <ReportTable title="Đã hủy theo năm và phòng ban" rows={rows} columns={columns} rowKey="year" />
}

// Hiển thị các chỉ tiêu chỉ có trong báo cáo toàn doanh nghiệp.
function EnterpriseReports({ report }) {
  const ext = report.extensions
  const columns = [{ title: 'Phòng', dataIndex: 'name', render: (v, r) => <>{v}<br /><MonoText>{r.code}</MonoText></> },
    { title: 'Tổng', dataIndex: 'total' }, ...['IN_USE', 'ARCHIVED', 'EXPIRED', 'PENDING_DISPOSAL', 'DISPOSED'].map((code) =>
      ({ title: RECORD_VN[code], dataIndex: ['byStatus', code] })),
    { title: 'Phong tỏa', dataIndex: 'onHold' }, { title: 'Hết hạn trong 30 ngày', dataIndex: 'expiringIn30Days' }]
  return <><ReportTable title="Theo phòng ban" columns={columns} rows={report.byDepartment} rowKey="code" />
    <ReportTable title="Đợt hủy theo trạng thái" rows={Object.entries(report.batchesByStatus).map(([status, count]) => ({ status, count }))} rowKey="status"
      columns={[{ title: 'Trạng thái', dataIndex: 'status', render: (v) => BATCH_VN[v] }, { title: 'Số đợt', dataIndex: 'count' }]} />
    <Card title={'Gia hạn ' + formatDate(ext.period.from) + ' – ' + formatDate(ext.period.to)}>
      <Metrics entries={[[ 'Đã duyệt', ext.approved ], ['Đã từ chối', ext.rejected], ['Đang chờ duyệt (hiện tại)', ext.pendingNow]]} /></Card>
    <DisposedMatrix items={report.disposedByYearAndDepartment} /></>
}

// Tra cứu thống kê theo phạm vi và kỳ tính gia hạn.
export function Reports() {
  const { scopeOf } = useAuth()
  const { params: { from, to }, filter } = useListParams(['from', 'to'])
  const params = { from, to }
  const query = useQuery({ queryKey: ['reports', params], queryFn: ({ signal }) => getSummary(params, signal) })
  const data = query.data
  const all = data?.scope === 'ALL'
  const range = dateRange(from, to) ?? (all ? dateRange(data.extensions.period.from, data.extensions.period.to) : null)
  return <><PageHeader title="Thống kê" description={data && ((all ? 'Toàn doanh nghiệp' : 'Phòng ' + data.department) + ' · số liệu tại ' + formatDate(data.asOf))} />
    <Space orientation="vertical" size={24} style={{ width: '100%' }}>
      {(all || (query.error && scopeOf('REPORT.VIEW') === 'ALL')) && <Space wrap>Kỳ tính gia hạn
        <DatePicker.RangePicker value={range} format="DD/MM/YYYY" allowEmpty={[true, true]}
          onChange={(v) => filter({ from: v?.[0]?.format('YYYY-MM-DD'), to: v?.[1]?.format('YYYY-MM-DD') })} /></Space>}
      {query.isPending && <Spin />}{query.error && <Alert type="error" title={query.error.details?.[0]?.message ?? query.error.message} />}
      {data && <><Metrics cards entries={[[ 'Tổng hồ sơ', data.total ], ['Đang phong tỏa', data.onHold], ['Hết hạn trong 30 ngày', data.expiringIn30Days],
        ['Hết hạn trong 90 ngày', data.expiringIn90Days], ['Chưa xác định hạn', data.undetermined]]} />
        <ReportTable title="Theo trạng thái" rows={data.total ? Object.entries(data.byStatus).map(([status, count]) => ({ status, count })) : []} rowKey="status"
          columns={[{ title: 'Trạng thái', dataIndex: 'status', render: (v) => RECORD_VN[v] }, count,
            { title: 'Tỷ lệ', dataIndex: 'count', key: 'percentage', render: (v) => {
              const percent = v / data.total * 100
              return <div style={{ minWidth: 100 }}>{percent.toFixed(1)}%<div style={{ height: 6, background: colors.surface }}>
                <div style={{ width: percent + '%', height: '100%', background: colors.accent }} /></div></div>
            } }]} />
        <ReportTable title="Theo nhóm hồ sơ" rows={data.byGroup} rowKey="code" columns={[
          { title: 'Mã', dataIndex: 'code', render: (v) => <MonoText>{v}</MonoText> }, { title: 'Tên', dataIndex: 'name' }, count]} />
        <ReportTable title="Đã hủy theo năm" rows={data.disposedByYear} rowKey="year" columns={[yearColumn, count]} />
        {all && <EnterpriseReports report={data} />}</>}
    </Space></>
}
