import { useState } from 'react'
import { Alert, App, Button, Checkbox, DatePicker, Input, Select, Space, Tooltip, Typography } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listDocumentTypes, listGroups } from '../../api/catalog'
import { listLabels } from '../../api/labels'
import { getExpired, setEligibility, refreshRetention } from '../../api/retention'
import { PageHeader } from '../../components/PageHeader'
import { MonoText } from '../../components/MonoText'
import { QueryTable } from '../../components/QueryTable'
import { StatusTag } from '../../components/StatusTag'
import { codeColumn, recordTitleColumn } from '../../components/recordColumns'
import { useAuth } from '../../auth/AuthProvider'
import { formatDate } from '../../utils/format'
import { dateRange } from '../../utils/form'
import { colors } from '../../styles/theme'
import { FieldErrorAlert } from './FieldErrorAlert'
import { useListParams } from './useListParams'

const COLUMNS = [codeColumn('Mã hồ sơ','/records'), recordTitleColumn, { title: 'Phòng ban', dataIndex: 'department' },
  { title: 'Loại tài liệu', dataIndex: ['documentType','name'] }, { title: 'Nhãn', dataIndex: 'label', render: (v) => v ? v.code + ' v' + v.versionNo : '—' },
  { title: 'Ngày hết hạn', dataIndex: 'expiryDate', render: formatDate }, { title: 'Quá hạn', dataIndex: 'overdueDays', render: (n) => n + ' ngày' },
  { title: 'Gia hạn chờ duyệt', dataIndex: 'pendingExtension', render: (v) => v ? <MonoText to={'/extensions/' + v}>{v}</MonoText> : '—' },
  { title: 'Lần loại trước', dataIndex: 'lastExclusionReason', render: (v) => v ?
    <Typography.Text ellipsis={{ tooltip: v }} style={{ maxWidth: 180, color: colors.textMuted }}>{v}</Typography.Text> : '—' },
  { title: 'Đủ điều kiện hủy', dataIndex: 'isDisposalEligible', render: (v) => v ? <StatusTag tone="success">Đủ điều kiện</StatusTag> : '—' },
  { title: 'Trong đợt hủy', dataIndex: 'inBatch', render: (v) => v ? <StatusTag tone="accent">Trong đợt</StatusTag> : '—' }]

// Chọn các hồ sơ đủ điều kiện thao tác và cập nhật dấu hủy theo lô.
function EligibilityTable({ params, pagination }) {
  const { can } = useAuth()
  const [selected, setSelected] = useState([])
  const cache = useQueryClient()
  const { message } = App.useApp()
  const query = useQuery({ queryKey: ['retention','expired',params], queryFn: ({ signal }) => getExpired(params, signal) })
  const save = useMutation({ mutationFn: (eligible) => setEligibility(selected, eligible),
    // Báo số hồ sơ đã đổi và làm mới danh sách sau khi cập nhật.
    onSuccess({ updated, unchanged }) {
      message.success('Đã cập nhật ' + updated.length + ' hồ sơ' + (unchanged.length ? ', ' + unchanged.length + ' hồ sơ không đổi' : ''))
      setSelected([])
      return refreshRetention(cache)
    },
  })
  const overLimit = selected.length > 100
  const selection = { selectedRowKeys: selected, onChange: setSelected, preserveSelectedRowKeys: true,
    getCheckboxProps: (row) => ({ disabled: !row.canMark || save.isPending }),
    renderCell: (_, row, index, node) => row.canMark ? node :
      <Tooltip title={row.isOnHold ? 'Đang phong tỏa' : 'Đang có đề xuất gia hạn'}><span>{node}</span></Tooltip> }
  return <><FieldErrorAlert error={save.error} />
    {!!selected.length && <Space wrap><span>Đã chọn {selected.length} hồ sơ</span>
      <Button type="primary" disabled={overLimit || save.isPending} onClick={() => save.mutate(true)}>Đánh dấu đủ điều kiện hủy</Button>
      <Button disabled={overLimit || save.isPending} onClick={() => save.mutate(false)}>Bỏ dấu</Button>
      {overLimit && 'Tối đa 100 hồ sơ mỗi lần'}</Space>}
    <QueryTable query={query} rows={query.data?.items ?? []} columns={COLUMNS} pagination={pagination(query.data)}
      rowSelection={can('RECORD.MARK_ELIGIBLE') ? selection : undefined} /></>
}

// Lọc và rà soát hồ sơ hết hạn ở mọi phòng ban.
export function Expired() {
  const { params, filter, pagination, filterKey } = useListParams(['departmentCode','groupCode','documentTypeCode','labelCode','expiryDateFrom','expiryDateTo','eligibleOnly'])
  const groups = useQuery({ queryKey: ['catalog','groups'], queryFn: listGroups })
  const typeParams = { groupCode: params.groupCode }
  const types = useQuery({ queryKey: ['catalog','types',typeParams], queryFn: ({ signal }) => listDocumentTypes(typeParams, signal) })
  const labels = useQuery({ queryKey: ['labels','list'], queryFn: listLabels })
  const error = groups.error || types.error || labels.error
  return <><PageHeader title="Rà soát hết hạn" description="Hồ sơ Hết hạn của mọi phòng ban" />
    <Space wrap style={{ background: colors.surface, padding: 16, marginBottom: 24 }}>
      <Input aria-label="Mã phòng ban" placeholder="Mã phòng ban" maxLength={20} value={params.departmentCode ?? ''} onChange={(e) => filter({ departmentCode: e.target.value.toUpperCase() })} />
      {[['groupCode','Nhóm',groups],['documentTypeCode','Loại tài liệu',types],['labelCode','Nhãn',labels]].map(([key,title,query]) =>
        <Select key={key} allowClear aria-label={title} placeholder={title} style={{ minWidth: 160 }} loading={query.isFetching} value={params[key]}
          options={query.data?.map(({ code, name }) => ({ value: code, label: name }))}
          onChange={(value) => filter(key === 'groupCode' ? { groupCode: value, documentTypeCode: undefined } : { [key]: value })} />)}
      <DatePicker.RangePicker allowEmpty={[true,true]} format="DD/MM/YYYY" value={dateRange(params.expiryDateFrom,params.expiryDateTo) ?? null}
        onChange={(range) => filter({ expiryDateFrom: range?.[0]?.format('YYYY-MM-DD'), expiryDateTo: range?.[1]?.format('YYYY-MM-DD') })} />
      <Checkbox checked={params.eligibleOnly === 'true'} onChange={(e) => filter({ eligibleOnly: e.target.checked ? 'true' : undefined })}>Chỉ hồ sơ đủ điều kiện hủy</Checkbox>
    </Space>
    {error && <Alert type="error" title={error.message} />}
    <EligibilityTable key={filterKey} params={params} pagination={pagination} /></>
}
