import { useState } from 'react'
import { Button, DatePicker, Input, Select, Space } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { listExtensions } from '../../api/extensions'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'
import { MonoText } from '../../components/MonoText'
import { QueryTable } from '../../components/QueryTable'
import { StatusTag } from '../../components/StatusTag'
import { codeColumn, waiting } from '../../components/recordColumns'
import { EXTENSION_VN, toneOf } from '../../utils/labels'
import { formatDate, formatDateTime, formatPeriod } from '../../utils/format'
import { dateRange, options } from '../../utils/form'
import { useListParams } from '../retention/useListParams'
import { ExtensionRequestModal } from '../retention/ExtensionRequestModal'

// Tra cứu đề xuất gia hạn theo phạm vi quyền và mở biểu mẫu lập đề xuất.
export function ExtensionList() {
  const { can, scopeOf } = useAuth()
  const all = scopeOf('EXTENSION.VIEW') === 'ALL'
  const [open, setOpen] = useState(false)
  const { params, filter, pagination } = useListParams(['status','recordCode','from','to',...(all ? ['departmentCode'] : [])])
  const query = useQuery({ queryKey: ['extensions','list',params], queryFn: ({ signal }) => listExtensions(params, signal) })
  const columns = [codeColumn('Mã đề xuất','/extensions'), { title: 'Hồ sơ', dataIndex: 'recordCode', render: (v, row) =>
    <><MonoText to={'/records/' + v}>{v}</MonoText><div>{row.recordTitle}</div></> },
    ...(all ? [{ title: 'Phòng ban', dataIndex: 'department' }] : []),
    { title: 'Hạn cũ → hạn mới', dataIndex: 'oldExpiryDate', render: (old,row) => formatDate(old) + ' → ' + formatDate(row.newExpiryDate) },
    { title: 'Gia hạn thêm', dataIndex: 'extendBy', render: formatPeriod }, { title: 'Người đề xuất', dataIndex: ['requestedBy','fullName'] },
    { title: 'Ngày đề xuất', dataIndex: 'requestedAt', render: formatDateTime },
    { title: 'Trạng thái', dataIndex: 'status', render: (v) => <StatusTag tone={toneOf(v)}>{EXTENSION_VN[v]}</StatusTag> }, waiting]
  return <><PageHeader title="Gia hạn" actions={can('EXTENSION.REQUEST') && <Button type="primary" onClick={() => setOpen(true)}>Lập đề xuất</Button>} />
    <Space wrap style={{ marginBottom: 24 }}>
      <Select allowClear aria-label="Trạng thái" placeholder="Trạng thái" style={{ minWidth: 140 }} options={options(EXTENSION_VN)}
        value={params.status} onChange={(status) => filter({ status })} />
      <Input aria-label="Mã hồ sơ" placeholder="Mã hồ sơ" value={params.recordCode ?? ''} maxLength={30} onChange={(e) => filter({ recordCode: e.target.value.toUpperCase() })} />
      <DatePicker.RangePicker format="DD/MM/YYYY" allowEmpty={[true,true]} value={dateRange(params.from, params.to) ?? null}
        onChange={(range) => filter({ from: range?.[0]?.format('YYYY-MM-DD'), to: range?.[1]?.format('YYYY-MM-DD') })} />
      {all && <Input aria-label="Mã phòng ban" placeholder="Mã phòng ban" maxLength={10} value={params.departmentCode ?? ''}
        onChange={(e) => filter({ departmentCode: e.target.value.toUpperCase() })} />}
    </Space>
    <QueryTable query={query} rows={query.data?.items ?? []} columns={columns} pagination={pagination(query.data)} />
    {open && <ExtensionRequestModal onClose={() => setOpen(false)} />}</>
}
