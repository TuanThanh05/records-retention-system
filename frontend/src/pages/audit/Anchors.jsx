import { Alert, App, Button, Card, Space } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { downloadAnchors, listAnchors, verifyAnchors } from '../../api/audit'
import { EmptyState } from '../../components/EmptyState'
import { MonoText } from '../../components/MonoText'
import { QueryTable } from '../../components/QueryTable'
import { TerminalPanel } from '../../components/TerminalPanel'
import { colors } from '../../styles/theme'
import { formatDateTime } from '../../utils/format'
import { ANCHOR_SOURCE_VN, INTEGRITY_ISSUE_VN } from '../../utils/labels'

// Ẩn các ô phía sau thông báo lỗi của một dòng neo không đọc được.
function anchorCell(row) {
  return row.invalid ? { colSpan: 0 } : {}
}

const columns = [
  { title: 'Dòng', dataIndex: 'line' },
  { title: 'Bản ghi số', dataIndex: 'seq', onCell: (row) => row.invalid ? { colSpan: 4 } : {},
    render: (seq, row) => row.invalid ? <span style={{ color: colors.danger }}>Dòng không đọc được</span> : seq === 0 ? '0 (khởi tạo)' : seq },
  { title: 'Mã băm', dataIndex: 'hash', onCell: anchorCell, render: (hash) => hash && <MonoText prefixLength={16}>{hash}</MonoText> },
  { title: 'Thời điểm neo', dataIndex: 'at', onCell: anchorCell, render: formatDateTime },
  { title: 'Nguồn', dataIndex: 'source', onCell: anchorCell, render: (source) => ANCHOR_SOURCE_VN[source] ?? source ?? '—' },
]

// Hiển thị số điểm neo khớp và vị trí sai lệch đầu tiên trong tệp.
function AnchorResult({ check }) {
  const mismatch = check.firstMismatch
  return <TerminalPanel>
    <div>$ doi-chieu-diem-neo</div>
    <div>Đã đối chiếu {check.total} điểm neo, khớp {check.matched}</div>
    <div>Bản ghi mới nhất của chuỗi: #{check.headSeq}</div>
    {check.result === 'INTACT' ? <div className="success">Kết quả: NGUYÊN VẸN</div> :
      <div className="danger">Kết quả: BỊ SỬA tại dòng {mismatch?.line} của tệp neo – {INTEGRITY_ISSUE_VN[mismatch?.issue] ?? mismatch?.issue}</div>}
    {mismatch && <>
      {mismatch.seq != null && <div>Bản ghi số: {mismatch.seq}</div>}
      {mismatch.at != null && <div>Thời điểm neo: {formatDateTime(mismatch.at)}</div>}
      {mismatch.expected != null && <div>Mã băm trong tệp neo: {mismatch.expected}</div>}
      <div>Mã băm hiện tại: {mismatch.actual ?? 'không còn bản ghi'}</div>
    </>}
  </TerminalPanel>
}

// Liệt kê, đối chiếu và tải các điểm neo nhật ký.
export function Anchors() {
  const { message } = App.useApp()
  const cache = useQueryClient()
  const query = useQuery({ queryKey: ['audit', 'anchors'], queryFn: ({ signal }) => listAnchors(signal) })
  // Báo riêng trường hợp tệp neo chưa được tạo.
  function reportMissing(error) {
    if (error.status === 404) message.info(error.message)
  }
  const verify = useMutation({ mutationFn: verifyAnchors, onError: reportMissing,
    onSuccess: () => cache.invalidateQueries({ queryKey: ['notifications'] }) })
  const download = useMutation({ mutationFn: downloadAnchors, onError: reportMissing })
  const total = query.data?.total
  return <Space orientation="vertical" size={24} style={{ width: '100%' }}>
    <div style={{ color: colors.textMuted }}>Điểm neo là mã băm của một bản ghi nhật ký được chép ra tệp bên ngoài CSDL. Đối chiếu để phát hiện chuỗi bị viết lại toàn bộ.</div>
    <Space wrap><Button type="primary" loading={verify.isPending} onClick={() => verify.mutate()}>Đối chiếu điểm neo</Button>
      <Button loading={download.isPending} onClick={() => download.mutate()}>Tải tệp neo</Button></Space>
    {[verify.error, download.error].map((error, index) => error && error.status !== 404 && <Alert key={index} type="error" title={error.message} />)}
    {verify.data && <AnchorResult check={verify.data} />}
    <Card title={'Điểm neo' + (total == null ? '' : ' (' + total + ')') + (total > 50 ? ' · hiện 50 điểm mới nhất' : '')}>
      {total === 0 && !query.error ? <EmptyState description="Chưa có điểm neo nào. Điểm neo được tạo theo lịch, khi chạy tay tác vụ Neo nhật ký, hoặc sau một lần kiểm tra toàn vẹn tới bản ghi mới nhất." /> :
        <QueryTable query={query} rows={query.data?.items ?? []} rowKey="line" columns={columns} />}
    </Card>
  </Space>
}
