import { useEffect, useState } from 'react'
import { DatePicker, Input, Select, Space } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { listLogs } from '../../api/audit'
import { MonoText } from '../../components/MonoText'
import { QueryTable } from '../../components/QueryTable'
import { StatusTag } from '../../components/StatusTag'
import { TerminalPanel } from '../../components/TerminalPanel'
import { colors } from '../../styles/theme'
import { dateRange, options } from '../../utils/form'
import { formatDateTime } from '../../utils/format'
import { AUDIT_ACTION_VN, AUDIT_VN, toneOf } from '../../utils/labels'
import { useListParams } from '../retention/useListParams'

const actions = options(AUDIT_ACTION_VN).sort((a, b) => a.label.localeCompare(b.label, 'vi'))
const results = options({ SUCCESS: AUDIT_VN.SUCCESS, FAILURE: AUDIT_VN.FAILURE })
export const resultColumn = { title: 'Kết quả', dataIndex: 'result', render: (value) =>
  <StatusTag tone={toneOf(value)}>{AUDIT_VN[value]}</StatusTag> }
const columns = [
  { title: 'Số', dataIndex: 'seq', render: (seq) => <MonoText>{seq}</MonoText> },
  { title: 'Thời điểm', dataIndex: 'occurredAt', render: formatDateTime },
  { title: 'Người dùng', dataIndex: 'user', render: (user) => user ? <>{user.fullName}<br /><small>{user.email}</small></> : 'Hệ thống' },
  { title: 'Vai trò', dataIndex: 'roles' },
  { title: 'IP', dataIndex: 'ip', render: (ip) => ip ? <MonoText>{ip}</MonoText> : '—' },
  { title: 'Thao tác', dataIndex: 'action', render: (action) => <>{AUDIT_ACTION_VN[action] ?? action}<br /><MonoText>{action}</MonoText></> },
  { title: 'Đối tượng', dataIndex: 'objectType', render: (type, row) => <>{type ?? '—'}{row.objectCode && <><br /><MonoText>{row.objectCode}</MonoText></>}</> },
  resultColumn,
]

// Hiển thị mã băm đầy đủ và nội dung chi tiết của một bản ghi.
function logDetails(row) {
  return <TerminalPanel>{'prev_hash: ' + row.prevHash + '\nhash: ' + row.hash + '\ndetails: ' + JSON.stringify(row.details ?? {}, null, 2)}</TerminalPanel>
}

// Giữ nội dung đang gõ cho đến khi xác nhận bộ lọc hoặc xóa ô.
function LogTextFilter({ field, label, max, value, filter }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => { setDraft(value) }, [value])

  // Chỉ cập nhật URL khi nội dung khác với bộ lọc đang áp dụng.
  function apply(next) {
    if (next !== value) filter({ [field]: next })
  }

  return <Input aria-label={label} placeholder={label} maxLength={max} value={draft} allowClear
    onChange={(event) => setDraft(field === 'userEmail' ? event.target.value.toLowerCase() : event.target.value)}
    onPressEnter={() => apply(draft)} onBlur={() => apply(draft)} onClear={() => apply('')} />
}

// Tra cứu nhật ký theo bộ lọc và số trang trên URL.
export function AuditLogs() {
  const { params, filter, pagination } = useListParams(['from', 'to', 'userEmail', 'actions', 'objectCode', 'result', 'ip'])
  const query = useQuery({ queryKey: ['audit', 'logs', params], queryFn: ({ signal }) => listLogs(params, signal) })
  return <><Space wrap>
    <DatePicker.RangePicker showTime allowEmpty={[true, true]} format="HH:mm DD/MM/YYYY" value={dateRange(params.from, params.to) ?? null}
      onChange={(times) => filter({ from: times?.[0]?.format(), to: times?.[1]?.format() })} />
    <Select mode="multiple" aria-label="Thao tác" placeholder="Thao tác" options={actions} maxCount={50}
      showSearch={{ optionFilterProp: 'label' }} style={{ minWidth: 200 }} value={params.actions?.split(',') ?? []}
      onChange={(values) => filter({ actions: values.join(',') })} />
    {[['userEmail', 'Email người dùng', 255], ['objectCode', 'Mã đối tượng', 50], ['ip', 'IP', 45]].map(([key, label, max]) =>
      <LogTextFilter key={key} field={key} label={label} max={max} value={params[key] ?? ''} filter={filter} />)}
    <Select allowClear aria-label="Kết quả" placeholder="Kết quả" style={{ minWidth: 140 }} options={results}
      value={params.result} onChange={(result) => filter({ result })} />
  </Space>
    {query.data && <p style={{ color: colors.textMuted }}>Đang xem từ {formatDateTime(query.data.from)} đến {formatDateTime(query.data.to)}</p>}
    <QueryTable query={query} rows={query.data?.items ?? []} rowKey="seq" columns={columns}
      pagination={pagination(query.data)} expandable={{ expandedRowRender: logDetails }} /></>
}
