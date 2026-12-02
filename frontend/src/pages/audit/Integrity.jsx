import { Alert, Button, Card, Form, InputNumber, Space } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listChecks, verifyChain } from '../../api/audit'
import { MonoText } from '../../components/MonoText'
import { QueryTable } from '../../components/QueryTable'
import { TerminalPanel } from '../../components/TerminalPanel'
import { colors } from '../../styles/theme'
import { showFieldErrors } from '../../utils/form'
import { formatDateTime } from '../../utils/format'
import { INTEGRITY_ISSUE_VN } from '../../utils/labels'
import { useListParams } from '../retention/useListParams'
import { resultColumn } from './AuditLogs'

const columns = [
  { title: 'Lần', dataIndex: 'id' },
  { title: 'Thời điểm', dataIndex: 'checkedAt', render: formatDateTime },
  { title: 'Người kiểm tra', dataIndex: 'checkedBy' },
  { title: 'Phạm vi', dataIndex: 'fromSeq', render: (from, row) => from + ' → ' + row.toSeq },
  { title: 'Số bản ghi', dataIndex: 'checkedCount' }, resultColumn,
  { title: 'Bản ghi lỗi đầu tiên', dataIndex: 'firstBadSeq', render: (seq, row) => seq == null ? '—' : '#' + seq + ' · ' + (INTEGRITY_ISSUE_VN[row.issue] ?? row.issue) },
  { title: 'Mã băm cuối', dataIndex: 'lastHash', render: (hash) => hash ? <MonoText prefixLength={12}>{hash}</MonoText> : '—' },
]
const sequenceRule = { type: 'integer', min: 1, message: 'Nhập số nguyên từ 1 trở lên' }

// Trình bày kết quả trên phạm vi thực tế mà máy chủ đã kiểm tra.
function IntegrityResult({ check }) {
  const { firstBad, fromSeq, toSeq } = check
  return <TerminalPanel>
    <div>$ kiem-tra-toan-ven --tu {fromSeq} --den {toSeq}</div>
    <div>Đã kiểm tra {check.checkedCount} bản ghi ({fromSeq} → {toSeq})</div>
    {check.result === 'INTACT' ? <div className="success">Kết quả: NGUYÊN VẸN</div> :
      <div className="danger">Kết quả: BỊ SỬA tại bản ghi số {firstBad?.seq} – {INTEGRITY_ISSUE_VN[firstBad?.issue] ?? firstBad?.issue}</div>}
    {firstBad?.occurredAt && <div>Thời điểm bản ghi: {formatDateTime(firstBad.occurredAt)}</div>}
    <div>Mã băm cuối: {check.lastHash ? <MonoText>{check.lastHash}</MonoText> : '—'}</div>
    <div>Người kiểm tra: {check.checkedBy} · {formatDateTime(check.checkedAt)}</div>
  </TerminalPanel>
}

// Kiểm tra toàn vẹn chuỗi băm và xem lịch sử kiểm tra phân trang.
export function Integrity() {
  const [form] = Form.useForm()
  const cache = useQueryClient()
  const { params, pagination } = useListParams([])
  const query = useQuery({ queryKey: ['audit', 'checks', params], queryFn: ({ signal }) => listChecks(params, signal) })
  const verify = useMutation({ mutationFn: verifyChain, onError: (error) => showFieldErrors(form, error),
    onSuccess: () => Promise.all([['audit', 'checks'], ['audit', 'anchors'], ['notifications']].map((queryKey) => cache.invalidateQueries({ queryKey }))),
  })
  // Chặn khoảng ngược và bỏ các đầu mút trống trước khi gửi.
  function submit({ fromSeq, toSeq }) {
    if (fromSeq != null && toSeq != null && fromSeq > toSeq) {
      form.setFields([{ name: 'toSeq', errors: ['Bản ghi "từ" không được lớn hơn "đến"'] }])
      return
    }
    verify.mutate({ ...(fromSeq != null && { fromSeq }), ...(toSeq != null && { toSeq }) })
  }
  return <Space orientation="vertical" size={24} style={{ width: '100%' }}>
    <div><Form form={form} layout="inline" onFinish={submit}>
      <Form.Item name="fromSeq" label="Từ bản ghi số" rules={[sequenceRule]}><InputNumber min={1} /></Form.Item>
      <Form.Item name="toSeq" label="Đến bản ghi số" rules={[sequenceRule]}><InputNumber min={1} /></Form.Item>
      <Button type="primary" htmlType="submit" loading={verify.isPending}>Kiểm tra</Button>
    </Form><p style={{ color: colors.textMuted }}>Bỏ trống cả hai để kiểm tra toàn bộ chuỗi</p></div>
    {verify.error && <Alert type="error" title={verify.error.message} />}
    {verify.data && <IntegrityResult check={verify.data} />}
    <Card title="Lịch sử kiểm tra"><QueryTable query={query} rows={query.data?.items ?? []} columns={columns}
      rowKey="id" pagination={pagination(query.data)} /></Card>
  </Space>
}
