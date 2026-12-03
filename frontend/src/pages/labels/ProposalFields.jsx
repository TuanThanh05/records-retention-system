import { Alert, Form, Input, InputNumber, Radio, Select, Switch } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { listDocumentTypes } from '../../api/catalog'
import { useAuth } from '../../auth/AuthProvider'
import { LABEL_VN } from '../../utils/labels'
import { FIELD_NAMES } from './proposalValues'

const required = { required: true, message: 'Vui lòng nhập hoặc chọn giá trị' }

// Nhập luật lưu trữ và các loại tài liệu thuộc nhóm của nhãn.
export function RuleFields({ form, groupCode, labelCode }) {
  const retention = Form.useWatch('retentionType', form)
  const trigger = Form.useWatch('startTrigger', form)
  const unit = Form.useWatch('retentionUnit', form)
  const { me } = useAuth()
  // Chế độ demo (Quản trị bật): cho chọn thêm đơn vị giây; đề xuất cũ đang theo giây vẫn hiện để sửa về năm
  const showUnit = me?.demoMode || unit === 'SECOND'
  const bySeconds = unit === 'SECOND'
  const params = { groupCode, status: 'ACTIVE' }
  const types = useQuery({ queryKey: ['catalog', 'types', params], enabled: !!groupCode,
    queryFn: ({ signal }) => listDocumentTypes(params, signal) })
  const options = types.data?.map((item) => ({
    value: item.code, label: item.name + ' (' + item.code + ')' +
      (item.label && item.label.code !== labelCode ? ' – đang có nhãn ' + item.label.code : ''),
  }))
  return <>
    <Form.Item name="labelName" label="Tên nhãn" rules={[{ ...required, whitespace: true }]}><Input maxLength={150} /></Form.Item>
    <Form.Item name="retentionType" label="Kiểu thời hạn" rules={[required]}>
      <Radio.Group onChange={(e) => {
        if (e.target.value === 'FIXED' && form.getFieldValue('warningDays') == null) form.setFieldValue('warningDays', 30)
      }} options={['FIXED','PERMANENT'].map((value) => ({ value, label: LABEL_VN[value] }))} />
    </Form.Item>
    {retention === 'FIXED' && <>
      {showUnit && <Form.Item name="retentionUnit" label={FIELD_NAMES.retentionUnit}
        extra={bySeconds ? 'Chế độ demo: hồ sơ hết hạn sau T giây kể từ lúc được duyệt lưu trữ' : undefined}>
        <Radio.Group onChange={(e) => { if (e.target.value === 'SECOND') form.setFieldValue('startTrigger', 'ARCHIVED_DATE') }}
          options={[{ value: 'YEAR', label: 'Năm' }, { value: 'SECOND', label: 'Giây (chế độ demo)', disabled: !me?.demoMode }]} />
      </Form.Item>}
      {bySeconds
        ? <Form.Item name="retentionSeconds" label={FIELD_NAMES.retentionSeconds} rules={[{ ...required, type: 'integer', min: 1, max: 86400, message: 'Nhập số giây từ 1 đến 86.400' }]}>
          <InputNumber min={1} max={86400} precision={0} /></Form.Item>
        : <Form.Item name="retentionYears" label={FIELD_NAMES.retentionYears} rules={[{ ...required, type: 'integer', min: 1, max: 100, message: 'Nhập số năm từ 1 đến 100' }]}>
          <InputNumber min={1} max={100} precision={0} /></Form.Item>}
      <Form.Item name="startTrigger" label="Mốc tính" rules={[required]}>
        <Select disabled={bySeconds} options={['ARCHIVED_DATE','FISCAL_YEAR_END','EVENT_END'].map((value) => ({ value, label: LABEL_VN[value] }))} /></Form.Item>
      {!bySeconds && trigger === 'EVENT_END' && <Form.Item name="eventName" label="Tên sự kiện" rules={[{ ...required, whitespace: true }]}>
        <Input maxLength={100} /></Form.Item>}
      <Form.Item name="warningDays" label={FIELD_NAMES.warningDays} rules={[{ ...required, type: 'integer', min: 1, max: 365, message: 'Nhập số ngày từ 1 đến 365' }]}>
        <InputNumber min={1} max={365} precision={0} /></Form.Item>
    </>}
    <Form.Item name="containsPersonalData" label="Có dữ liệu cá nhân" valuePropName="checked" extra="Bật thì khi hủy, tiêu đề hồ sơ sẽ được che">
      <Switch /></Form.Item>
    {types.error && <Alert type="error" title={types.error.message} />}
    <Form.Item name="documentTypeCodes" label={FIELD_NAMES.documentTypeCodes} rules={[{ ...required, type: 'array', min: 1, max: 200, message: 'Chọn từ 1 đến 200 loại tài liệu' }]}>
      <Select mode="multiple" loading={types.isFetching} showSearch={{ optionFilterProp: 'label' }} options={options} /></Form.Item>
  </>
}

// Nhập căn cứ pháp lý và lý do của đề xuất nhãn.
export function ReasonFields({ legalRequired }) {
  return <>
    <Form.Item name="legalBasis" label="Căn cứ pháp lý" rules={[{ required: legalRequired, whitespace: true, message: 'Nhập căn cứ pháp lý' }]}>
      <Input.TextArea rows={3} maxLength={1000} showCount /></Form.Item>
    <Form.Item name="proposalReason" label="Lý do đề xuất" rules={[{ required: true, min: 10, max: 1000,
      transform: (v) => v?.trim(), message: 'Nhập lý do từ 10 đến 1.000 ký tự' }]}>
      <Input.TextArea rows={3} maxLength={1000} showCount /></Form.Item>
  </>
}

// Hiển thị lỗi lưu cùng các loại tài liệu xung đột với đề xuất khác.
export function ProposalError({ error }) {
  if (!error) return null
  const conflicts = error.status === 409 && Array.isArray(error.details) ? error.details.filter((d) => d.documentType && d.label) : []
  return <Alert type="error" title={error.message} description={conflicts.length ? conflicts.map((d) =>
    <div key={d.documentType}>Loại {d.documentType} đang trong đề xuất của nhãn {d.label}</div>) : undefined} />
}
