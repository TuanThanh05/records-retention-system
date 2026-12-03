import { useState } from 'react'
import { Alert, App, Button, Descriptions, Form, Input, Radio, Select, Space, Steps } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router'
import { listGroups, refreshCatalog } from '../../api/catalog'
import { listLabels, getLabel, saveProposal } from '../../api/labels'
import { PageHeader } from '../../components/PageHeader'
import { showFieldErrors } from '../../utils/form'
import { PROPOSAL_VN } from '../../utils/labels'
import { displayValue } from './ChangeTable'
import { ProposalError, RuleFields, ReasonFields } from './ProposalFields'
import { FIELD_NAMES, proposalBody, versionValues } from './proposalValues'

const TYPES = ['CREATE','UPDATE','DEACTIVATE']
const DEFAULT_RULES = { retentionType: 'FIXED', retentionUnit: 'YEAR', warningDays: 30, containsPersonalData: false, documentTypeCodes: [] }
const identityFields = ['proposalType','labelCode','groupCode']
const reasonFields = ['legalBasis','proposalReason']

// Lập đề xuất qua ba bước, dùng phiên bản hiệu lực làm dữ liệu ban đầu khi sửa hoặc ngừng.
export function ProposalCreate() {
  const [search] = useSearchParams()
  const initialType = TYPES.includes(search.get('type')) ? search.get('type') : 'CREATE'
  const [step, setStep] = useState(0)
  const [base, setBase] = useState(null)
  const [form] = Form.useForm()
  const values = Form.useWatch((store) => store, { form, preserve: true }) ?? {}
  const type = values.proposalType ?? initialType
  const create = type === 'CREATE'
  const deactivate = type === 'DEACTIVATE'
  const code = values.labelCode
  const cache = useQueryClient()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const groups = useQuery({ queryKey: ['catalog','groups'], queryFn: listGroups, enabled: create })
  const labels = useQuery({ queryKey: ['labels','list'], queryFn: listLabels, enabled: !create })
  const available = labels.data?.filter((l) => l.active && !l.openProposal) ?? []
  const validLabel = !create && available.some((l) => l.code === code)
  const detail = useQuery({ queryKey: ['labels','detail',code], queryFn: ({ signal }) => getLabel(code, signal), enabled: validLabel })
  const active = validLabel && detail.data?.versions.find((v) => v.status === 'ACTIVE')
  const save = useMutation({ mutationFn: (body) => saveProposal(null, body),
    // Mở đề xuất vừa lưu và làm mới các danh sách liên quan.
    async onSuccess(result) {
      message.success('Đã lưu nháp đề xuất')
      await refreshCatalog(cache)
      navigate('/labels/proposals/' + result.id)
    },
    // Đưa người nhập về bước có trường lỗi đầu tiên.
    onError(error) {
      showFieldErrors(form, error)
      const first = Array.isArray(error.details) && error.details.find((item) => item.field)?.field
      if (error.status === 422 && first) setStep(identityFields.includes(first) ? 0 : reasonFields.includes(first) ? 2 : 1)
    },
  })
  // Kiểm tra các ô trong bước hiện tại trước khi chuyển bước hoặc lưu nháp.
  async function next() {
    const fields = step === 0 ? identityFields : step === 2 ? reasonFields :
      Object.keys(FIELD_NAMES).filter((name) => !identityFields.includes(name) && !reasonFields.includes(name))
    try { await form.validateFields(fields) } catch { return }
    if (step === 0) {
      if (!create && !active) return
      const source = JSON.stringify([type, code, create ? values.groupCode : active.id])
      if (source !== base) {
        const seed = create ? DEFAULT_RULES : versionValues(active)
        const updated = {}
        for (const name of Object.keys(FIELD_NAMES)) {
          if (!identityFields.includes(name)) updated[name] = seed[name]
        }
        form.setFieldsValue(updated)
        setBase(source)
      }
      setStep(deactivate ? 2 : 1)
    } else if (step === 1) setStep(2)
    else save.mutate(proposalBody(form.getFieldsValue(true)))
  }
  const queryError = create ? groups.error : labels.error || detail.error
  const summary = proposalBody(values)
  return <><PageHeader title="Lập đề xuất" />
    <Steps current={step} style={{ marginBottom: 24 }} items={['Loại đề xuất','Luật lưu trữ','Căn cứ và lý do'].map((title) => ({ title }))} />
    <Form form={form} layout="vertical" initialValues={{ ...DEFAULT_RULES, proposalType: initialType,
      labelCode: initialType === 'CREATE' ? undefined : search.get('label') }} style={{ maxWidth: 760 }}>
      <section hidden={step !== 0}>
        <Form.Item name="proposalType" label="Loại đề xuất"><Radio.Group onChange={() => form.setFieldsValue({ labelCode: undefined, groupCode: undefined })}
          options={TYPES.map((value, i) => ({ value, label: ['Tạo nhãn mới','Sửa nhãn','Ngừng áp dụng nhãn'][i] }))} /></Form.Item>
        {create ? <>
          <Form.Item name="labelCode" label="Mã nhãn" normalize={(v) => v.toUpperCase()} extra="ví dụ KT-10N" rules={[{ required: true, pattern: /^[A-Z0-9-]{1,20}$/, message: 'Nhập từ 1 đến 20 chữ in hoa, số hoặc dấu -' }]}>
            <Input maxLength={20} /></Form.Item>
          <Form.Item name="groupCode" label="Nhóm hồ sơ" rules={[{ required: true, message: 'Chọn nhóm hồ sơ' }]}>
            <Select loading={groups.isFetching} options={groups.data?.filter((g) => g.status === 'ACTIVE').map((g) => ({ value: g.code, label: g.name }))} /></Form.Item>
        </> : <Form.Item name="labelCode" label="Nhãn" rules={[{ required: true, type: 'enum', enum: available.map((l) => l.code), message: 'Chọn nhãn hiệu lực chưa có đề xuất mở' }]}>
          <Select loading={labels.isFetching} options={available.map((l) => ({ value: l.code, label: l.name + ' (' + l.code + ')' }))} /></Form.Item>}
        {queryError && <Alert type="error" title={queryError.message} />}
      </section>
      {!deactivate && <section hidden={step !== 1}><RuleFields form={form} groupCode={create ? values.groupCode : active?.groupCode} labelCode={code} /></section>}
      <section hidden={step !== 2}><ReasonFields legalRequired={!deactivate} />
        <Descriptions title="Tóm tắt đề xuất" column={{ xs: 1, sm: 2 }} items={Object.entries(summary).filter(([name, value]) => name !== 'retentionSeconds' || value != null).map(([name, value]) => ({
          key: name, label: FIELD_NAMES[name], children: name === 'proposalType' ? PROPOSAL_VN[value] : displayValue(value),
        }))} /></section>
      <ProposalError error={save.error} />
      <Space style={{ marginTop: 24 }}>
        {step > 0 && <Button disabled={save.isPending} onClick={() => setStep(deactivate ? 0 : step - 1)}>Quay lại</Button>}
        <Button type="primary" disabled={step === 0 && !create && !active} loading={save.isPending || (step === 0 && validLabel && detail.isFetching)} onClick={next}>
          {step === 2 ? 'Lưu nháp' : 'Tiếp'}</Button>
      </Space>
    </Form>
  </>
}
