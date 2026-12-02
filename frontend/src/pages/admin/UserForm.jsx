import { Alert, Button, Radio, Drawer, Form, Input, Modal, Select } from 'antd'
import { colors } from '../../styles/theme'
import { ROLE_VN } from '../../utils/labels'
import { options } from '../../utils/form'
import { departmentOptions } from './departments'

// Tạo, sửa tài khoản và chọn một vai trò với quy tắc phòng ban tương ứng.
export function UserForm({ action, row, departments, mutation, form, close }) {
  const create = action === 'create'
  const rolesOnly = action === 'roles'
  const selectedRole = Form.useWatch('role', form)
  const director = (create ? selectedRole : row.roles[0]) === 'DIRECTOR'
  const choices = options(ROLE_VN).filter((item) => create || item.value !== 'DIRECTOR')
  // Bỏ các trường chưa sửa và giữ vai trò ngoài yêu cầu cập nhật thông tin.
  function submit(values) {
    let body
    if (rolesOnly) body = { role: values.role }
    else if (create) {
      body = { email: values.email, fullName: values.fullName.trim(), role: values.role }
      if (values.role !== 'DIRECTOR') body.departmentCode = values.departmentCode
    } else {
      body = {}
      if (values.fullName.trim() !== row.fullName) body.fullName = values.fullName.trim()
      if (!director && values.departmentCode !== row.department.code) body.departmentCode = values.departmentCode
      if (!Object.keys(body).length) { close(); return }
    }
    mutation.mutate({ action, id: row?.id, body })
  }
  const fields = <Form layout="vertical" form={form} onFinish={submit} clearOnDestroy
    initialValues={create ? { role: 'EMPLOYEE' } : { email: row.email, fullName: row.fullName, departmentCode: row.department.code, role: row.roles[0] }}>
    {!rolesOnly && <>
      <Form.Item name="email" label="Email" normalize={(v) => v.toLowerCase()} rules={[{ type: 'email', required: true, message: 'Nhập email hợp lệ' }]}><Input readOnly={!create} /></Form.Item>
      <Form.Item name="fullName" label="Họ tên" rules={[{ required: true, max: 100, whitespace: true, message: 'Nhập họ tên từ 1 đến 100 ký tự' }]}><Input maxLength={100} /></Form.Item>
    </>}
    {(create || rolesOnly) && <Form.Item name="role" label="Vai trò" rules={[{ required: true, message: 'Chọn vai trò' }]}>
      <Radio.Group options={choices} /></Form.Item>}
    {!rolesOnly && (director ? (create ?
      <p style={{ color: colors.textMuted }}>Giám đốc thuộc Ban Giám đốc, hệ thống tự xếp; không cần chọn phòng.</p> :
      <Form.Item label="Phòng ban"><Input readOnly value="Ban Giám đốc" /></Form.Item>) :
      <Form.Item name="departmentCode" label="Phòng ban" preserve={false} rules={[{ required: true, message: 'Chọn phòng ban' }]}>
        <Select showSearch={{ optionFilterProp: 'label' }} options={departmentOptions(departments.filter((d) => d.status === 'ACTIVE' && !d.board))} />
      </Form.Item>)}
    {rolesOnly && <><p>Tài khoản sẽ bị đăng xuất mọi phiên</p><p>Vai trò Giám đốc chỉ gán khi tạo tài khoản.</p></>}
    {mutation.error && !(create && mutation.error.code === 'DUPLICATE') && <Alert type="error" title={mutation.error.message} />}
  </Form>
  const cancel = mutation.isPending ? undefined : close
  if (rolesOnly) return <Modal open title={'Vai trò của ' + row.email} onCancel={cancel} onOk={() => form.submit()} okText="Lưu" cancelText="Đóng" confirmLoading={mutation.isPending}>{fields}</Modal>
  return <Drawer open title={create ? 'Tạo tài khoản' : 'Sửa tài khoản'} size={480} onClose={cancel}
    extra={<Button type="primary" loading={mutation.isPending} onClick={() => form.submit()}>Lưu</Button>}>{fields}</Drawer>
}
