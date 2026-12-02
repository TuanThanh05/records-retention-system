import { useState } from 'react'
import { Button, Tabs } from 'antd'
import { useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { getAlerts } from '../../api/retention'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'
import { QueryTable } from '../../components/QueryTable'
import { codeColumn, recordTitleColumn } from '../../components/recordColumns'
import { StatusTag } from '../../components/StatusTag'
import { formatDate } from '../../utils/format'
import { VALIDITY_VN } from '../../utils/labels'
import { ExtensionRequestModal } from './ExtensionRequestModal'
import { MarkEndedModal } from './MarkEndedModal'

const TABS = { upcoming: 'Sắp hết hạn', expired: 'Đã hết hạn', undetermined: 'Chưa xác định' }

// Theo dõi ba nhóm cảnh báo của phòng và xử lý hồ sơ ngay tại bảng.
export function Alerts() {
  const { me, can } = useAuth()
  const [search, setSearch] = useSearchParams()
  const tab = Object.hasOwn(TABS, search.get('tab')) ? search.get('tab') : 'upcoming'
  const [selected, setSelected] = useState(null)
  const query = useQuery({ queryKey: ['retention','alerts'], queryFn: getAlerts })
  const columns = [codeColumn('Mã hồ sơ','/records'), recordTitleColumn, { title: 'Loại tài liệu', dataIndex: ['documentType','name'] },
    { title: 'Nhãn', dataIndex: 'label' }, { title: 'Ngày hết hạn', dataIndex: 'expiryDate', render: formatDate }]
  if (tab === 'upcoming') columns.push(
    { title: 'Còn lại', dataIndex: 'daysLeft', render: (n) => n <= 7 ? <StatusTag tone="warning">{n} ngày</StatusTag> : n + ' ngày' },
    { title: 'Cảnh báo trước', dataIndex: 'warningDays', render: (n) => n + ' ngày' })
  if (tab === 'expired') {
    columns.push({ title: 'Quá hạn', dataIndex: 'overdueDays', render: (n) => n + ' ngày' })
    if (can('EXTENSION.REQUEST')) columns.push({ title: 'Thao tác', key: 'action',
      render: (_, row) => <Button onClick={() => setSelected({ code: row.code, action: 'extend' })}>Đề xuất gia hạn</Button> })
  }
  if (tab === 'undetermined') {
    columns.push({ title: 'Hiệu lực', dataIndex: 'validity', render: (v) => VALIDITY_VN[v] })
    if (can('RECORD.MARK_ENDED')) columns.push({ title: 'Thao tác', key: 'action',
      render: (_, row) => row.validity === 'VALID' && <Button onClick={() => setSelected({ code: row.code, action: 'end' })}>Đánh dấu hết hiệu lực</Button> })
  }
  return <><PageHeader title="Cảnh báo hạn" description={'Hồ sơ của phòng ' + (me.department?.name ?? '—') + ' · hôm nay ' + formatDate(query.data?.today)} />
    <Tabs activeKey={tab} onChange={(key) => setSearch({ tab: key })} items={Object.entries(TABS).map(([key,label]) => ({
      key, label: label + ' (' + (query.data?.[key]?.length ?? 0) + ')',
    }))} />
    <QueryTable query={query} rows={query.data?.[tab] ?? []} columns={columns} />
    {selected?.action === 'end' && <MarkEndedModal code={selected.code} onClose={() => setSelected(null)} />}
    {selected?.action === 'extend' && <ExtensionRequestModal recordCode={selected.code} onClose={() => setSelected(null)} />}
  </>
}
