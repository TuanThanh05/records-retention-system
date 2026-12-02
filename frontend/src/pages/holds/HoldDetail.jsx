import { useState } from 'react'
import { Alert, App, Button, Form, Input, Modal, Result, Space, Spin } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { getHold, releaseHold } from '../../api/holds'
import { downloadFile } from '../../api/download'
import { refreshRetention } from '../../api/retention'
import { MonoText } from '../../components/MonoText'
import { RecordFields } from '../../components/RecordFields'
import { PageHeader } from '../../components/PageHeader'
import { QueryTable } from '../../components/QueryTable'
import { StatusTag } from '../../components/StatusTag'
import { codeColumn } from '../../components/recordColumns'
import { HOLD_VN, RECORD_VN, toneOf } from '../../utils/labels'
import { formatDate, formatDateTime } from '../../utils/format'
import { showFieldErrors } from '../../utils/form'
import { fileError } from '../../utils/fileError'

const COLUMNS = [codeColumn('Mã hồ sơ','/records'), { title: 'Tiêu đề', dataIndex: 'title' }, { title: 'Phòng ban', dataIndex: 'department' },
  { title: 'Trạng thái hồ sơ', dataIndex: 'status', render: (v) => <StatusTag tone={toneOf(v)}>{RECORD_VN[v]}</StatusTag> },
  { title: 'Phong tỏa', dataIndex: 'holdStatus', render: (v) => <StatusTag tone={v === 'ACTIVE' ? 'accent' : 'neutral'}>{HOLD_VN[v]}</StatusTag> },
  { title: 'Người gỡ', dataIndex: 'releasedBy', render: (v) => v ?? '—' }, { title: 'Ngày gỡ', dataIndex: 'releasedAt', render: formatDateTime },
  { title: 'Lý do gỡ', dataIndex: 'releaseReason', render: (v) => v ?? '—' }]

// Xem hồ sơ trong lệnh, tải căn cứ và gỡ một phần hoặc toàn bộ lệnh phong tỏa.
function HoldContent({ row, query }) {
  const [selected, setSelected] = useState([])
  const [release, setRelease] = useState(null)
  const [form] = Form.useForm()
  const { message } = App.useApp()
  const cache = useQueryClient()
  const download = useMutation({ mutationFn: () => downloadFile('/holds/' + encodeURIComponent(row.code) + '/evidence') })
  const save = useMutation({ mutationFn: ({ reason }) => releaseHold(row.code, release.all ? { reason: reason.trim() } :
    { reason: reason.trim(), recordCodes: release.codes }),
    // Cập nhật lệnh sau khi gỡ và làm mới trạng thái các hồ sơ.
    onSuccess(saved) {
      cache.setQueryData(['holds','detail',row.code], saved)
      setRelease(null)
      setSelected([])
      message.success('Đã gỡ phong tỏa')
      return refreshRetention(cache, 'holds')
    },
    onError: (error) => showFieldErrors(form, error),
  })
  const liveCodes = row.records.filter((r) => r.holdStatus === 'ACTIVE' && selected.includes(r.code)).map((r) => r.code)
  return <><PageHeader title={'Lệnh phong tỏa ' + row.code}
    description={<><StatusTag tone={row.status === 'ACTIVE' ? 'accent' : 'neutral'}>{HOLD_VN[row.status]}</StatusTag>{row.overdue && <StatusTag tone="warning">Quá hạn</StatusTag>}</>}
    actions={<Space wrap>
      {!!liveCodes.length && <Button danger onClick={() => { save.reset(); setRelease({ codes: liveCodes }) }}>Gỡ hồ sơ đã chọn</Button>}
      {row.activeCount > 0 && <Button danger onClick={() => { save.reset(); setRelease({ all: true }) }}>Gỡ cả lệnh</Button>}
    </Space>} />
    <RecordFields entries={[['Lý do',row.reason],['Căn cứ',row.legalBasis],['Người đặt',row.placedBy.fullName],
      ['Ngày đặt',formatDateTime(row.placedAt)],['Ngày dự kiến gỡ',formatDate(row.expectedReleaseDate)],['Tệp căn cứ',row.evidence &&
        <Space wrap>{row.evidence.originalName}<MonoText>{row.evidence.sha256}</MonoText>
          <Button loading={download.isPending} onClick={() => download.mutate()}>Tải tệp căn cứ</Button></Space>]]} />
    {download.error && <Alert type="error" title={fileError(download.error)} />}
    <QueryTable query={query} rows={row.records} columns={COLUMNS} rowSelection={{ selectedRowKeys: liveCodes, onChange: setSelected,
      getCheckboxProps: (r) => ({ disabled: r.holdStatus !== 'ACTIVE' }) }} />
    <Modal open={!!release} destroyOnHidden title={release?.all ? 'Gỡ cả lệnh' : 'Gỡ hồ sơ đã chọn'} cancelText="Hủy" okText="Gỡ phong tỏa"
      okButtonProps={{ danger: true }} onCancel={() => setRelease(null)} onOk={() => form.submit()} confirmLoading={save.isPending}>
      <Form form={form} layout="vertical" clearOnDestroy onFinish={save.mutate}>
        <Form.Item name="reason" label="Lý do gỡ" rules={[{ required: true, min: 10, max: 500, transform: (v) => v?.trim(), message: 'Nhập lý do từ 10 đến 500 ký tự' }]}>
          <Input.TextArea rows={3} showCount maxLength={500} /></Form.Item>
        {save.error && <Alert type="error" title={save.error.message} />}
      </Form>
    </Modal></>
}

// Tải lệnh phong tỏa theo mã và hiển thị trạng thái không tìm thấy.
export function HoldDetail() {
  const { code } = useParams()
  const query = useQuery({ queryKey: ['holds','detail',code], queryFn: ({ signal }) => getHold(code, signal) })
  if (query.isPending) return <Spin />
  if (query.error?.status === 404) return <Result status="404" title="Không tìm thấy lệnh phong tỏa" />
  if (query.error) return <Alert type="error" title={query.error.message} />
  return <HoldContent key={code} row={query.data} query={query} />
}
