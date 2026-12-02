import { useState } from 'react'
import { Tooltip } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { getExpired } from '../../api/retention'
import { QueryTable } from '../../components/QueryTable'
import { codeColumn, recordTitleColumn } from '../../components/recordColumns'
import { StatusTag } from '../../components/StatusTag'
import { formatDate } from '../../utils/format'

export const labelColumn = { title: 'Nhãn', dataIndex: 'label', render: (label) => label ? label.code + ' v' + label.versionNo : '—' }
export const documentTypeColumn = { title: 'Loại tài liệu', dataIndex: ['documentType', 'name'] }
export const expiryColumn = { title: 'Ngày hết hạn', dataIndex: 'expiryDate', render: formatDate }
const columns = [codeColumn('Mã hồ sơ', '/records'), recordTitleColumn, documentTypeColumn, labelColumn, expiryColumn,
  { title: 'Quá hạn', dataIndex: 'overdueDays', render: (days) => days + ' ngày' },
  { title: 'Trong đợt hủy', dataIndex: 'inBatch', render: (active) => active ? <StatusTag tone="accent">Trong đợt</StatusTag> : '—' }]

// Giải thích vì sao hồ sơ không thể được chọn vào đợt hủy.
function unavailableReason(row) {
  if (row.inBatch) return 'Đang nằm trong đợt khác'
  if (row.canMark === false) return row.isOnHold ? 'Đang phong tỏa' : 'Đang có đề xuất gia hạn'
}

// Chọn hồ sơ đủ điều kiện của một phòng và giữ lựa chọn qua các trang.
export function EligiblePicker({ departmentCode, value = [], onChange, exclude = [] }) {
  const [page, setPage] = useState(1)
  const params = { departmentCode, eligibleOnly: true, page }
  const query = useQuery({ queryKey: ['retention', 'expired', params], queryFn: ({ signal }) => getExpired(params, signal) })
  const rows = query.data?.items.filter((row) => !exclude.includes(row.code)) ?? []
  return <QueryTable query={query} rows={rows} columns={columns} pagination={{
    current: page, pageSize: query.data?.pageSize ?? 20, total: query.data?.total ?? 0, showSizeChanger: false, onChange: setPage,
  }} rowSelection={{ selectedRowKeys: value, preserveSelectedRowKeys: true, onChange,
    getCheckboxProps: (row) => ({ disabled: !!unavailableReason(row) }),
    renderCell: (_, row, index, node) => <Tooltip title={unavailableReason(row)}><span>{node}</span></Tooltip>,
  }} />
}
