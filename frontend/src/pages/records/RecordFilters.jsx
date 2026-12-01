import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Checkbox, DatePicker, Form, Input, Select, Space } from 'antd'
import dayjs from 'dayjs'
import { listDocumentTypes, listGroups } from '../../api/catalog'
import { colors } from '../../styles/theme'
import { RECORD_VN, VALIDITY_VN } from '../../utils/labels'

const ADVANCED = ['groupCode', 'documentTypeCode', 'validity', 'onHold', 'documentDateFrom', 'documentDateTo', 'expiryDateFrom', 'expiryDateTo', 'mine']

// Chuyển bảng tên tiếng Việt thành các lựa chọn.
function options(labels) {
  return Object.entries(labels).map(([value, label]) => ({ value, label }))
}

// Khôi phục khoảng ngày trên URL vào bộ chọn ngày.
function dateRange(from, to) {
  return from || to ? [from ? dayjs(from) : null, to ? dayjs(to) : null] : undefined
}

// Hiển thị bộ lọc và chuyển lựa chọn sang tham số tra cứu.
export function RecordFilters({ params, error, apply }) {
  const [form] = Form.useForm()
  const [expanded, setExpanded] = useState(ADVANCED.some((key) => params[key]))
  useEffect(() => {
    if (error?.status !== 422 || !Array.isArray(error.details)) return
    const fields = { documentDateFrom: 'documentRange', documentDateTo: 'documentRange',
      expiryDateFrom: 'expiryRange', expiryDateTo: 'expiryRange' }
    form.setFields(error.details.filter((detail) => detail.field).map(({ field, message }) => ({
      name: fields[field] ?? field, errors: [message],
    })))
  }, [error, form])
  const groupCode = Form.useWatch('groupCode', { form, preserve: true })
  const groups = useQuery({ queryKey: ['catalog', 'groups'], queryFn: listGroups, enabled: expanded })
  const types = useQuery({ queryKey: ['catalog', 'types', { groupCode }], enabled: expanded,
    queryFn: ({ signal }) => listDocumentTypes({ groupCode }, signal) })
  const initial = {
    ...params, status: params.status?.split(','), mine: params.mine === 'true',
    documentRange: dateRange(params.documentDateFrom, params.documentDateTo),
    expiryRange: dateRange(params.expiryDateFrom, params.expiryDateTo),
    sortBy: params.sortBy || 'createdAt', sortDir: params.sortDir || 'desc',
  }
  // Áp dụng bộ lọc, định dạng khoảng ngày và đưa danh sách về trang đầu.
  function submitFilters() {
    const values = form.getFieldsValue(true)
    apply({
      q: values.q?.trim(), status: values.status?.join(','), groupCode: values.groupCode,
      documentTypeCode: values.documentTypeCode, validity: values.validity, onHold: values.onHold,
      documentDateFrom: values.documentRange?.[0]?.format('YYYY-MM-DD'),
      documentDateTo: values.documentRange?.[1]?.format('YYYY-MM-DD'),
      expiryDateFrom: values.expiryRange?.[0]?.format('YYYY-MM-DD'),
      expiryDateTo: values.expiryRange?.[1]?.format('YYYY-MM-DD'),
      mine: values.mine ? 'true' : undefined, sortBy: values.sortBy, sortDir: values.sortDir,
    })
  }
  return <Form layout="vertical" form={form} initialValues={initial} onFinish={submitFilters}
    style={{ padding: 16, background: colors.surface, marginBottom: 24 }}
    onValuesChange={(changed) => { if ('groupCode' in changed) form.setFieldValue('documentTypeCode', undefined) }}>
    <Space wrap align="end">
      <Form.Item label="Mã hoặc tiêu đề" name="q"><Input allowClear maxLength={100} /></Form.Item>
      <Form.Item label="Trạng thái" name="status"><Select mode="multiple" allowClear style={{ minWidth: 200 }} options={options(RECORD_VN)} /></Form.Item>
      <Form.Item><Button onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>{expanded ? 'Thu gọn' : 'Lọc thêm'}</Button></Form.Item>
    </Space>
    <div hidden={!expanded}>
      {(groups.error || types.error) && <Alert type="error" title={(groups.error || types.error).message} />}
      <Space wrap align="end">
        <Form.Item label="Nhóm" name="groupCode"><Select allowClear style={{ minWidth: 160 }} loading={groups.isFetching}
          options={groups.data?.map(({ code, name }) => ({ value: code, label: name }))} /></Form.Item>
        <Form.Item label="Loại tài liệu" name="documentTypeCode"><Select allowClear style={{ minWidth: 180 }} loading={types.isFetching}
          options={types.data?.map(({ code, name }) => ({ value: code, label: name }))} /></Form.Item>
        <Form.Item label="Hiệu lực" name="validity"><Select allowClear style={{ minWidth: 140 }} options={options(VALIDITY_VN)} /></Form.Item>
        <Form.Item label="Phong tỏa" name="onHold"><Select allowClear style={{ minWidth: 160 }} options={options({ true: 'Đang phong tỏa', false: 'Không phong tỏa' })} /></Form.Item>
        <Form.Item label="Ngày tài liệu" name="documentRange"><DatePicker.RangePicker allowEmpty={[true, true]} format="DD/MM/YYYY" /></Form.Item>
        <Form.Item label="Ngày hết hạn" name="expiryRange"><DatePicker.RangePicker allowEmpty={[true, true]} format="DD/MM/YYYY" /></Form.Item>
        <Form.Item name="mine" valuePropName="checked"><Checkbox>Chỉ hồ sơ do tôi tạo</Checkbox></Form.Item>
      </Space>
    </div>
    <Space wrap align="end">
      <Form.Item label="Sắp xếp theo" name="sortBy"><Select options={options({ createdAt: 'Ngày tạo', expiryDate: 'Ngày hết hạn', code: 'Mã' })} /></Form.Item>
      <Form.Item label="Thứ tự" name="sortDir"><Select options={options({ desc: 'Giảm dần', asc: 'Tăng dần' })} /></Form.Item>
      <Form.Item><Button htmlType="submit">Áp dụng</Button></Form.Item>
    </Space>
  </Form>
}
