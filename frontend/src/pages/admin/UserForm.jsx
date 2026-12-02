import { Alert, Button, Checkbox, Drawer, Form, Input, Modal, Select } from 'antd'
import { ROLE_VN } from '../../utils/labels'
import { options } from '../../utils/form'
import { departmentOptions } from './departments'

const professionalRoles = ['DEPARTMENT_HEAD', 'RECORDS_OFFICER', 'DIRECTOR']

// Khóa các vai trò không được kiêm nhiệm theo lựa chọn hiện tại.
function RolePicker({ value = [], onChange }) {
  const admin = value.includes('SYSTEM_ADMIN')
  const professional = professionalRoles.some((role) => value.includes(role))
  return <Checkbox.Group value={value} onChange={onChange} options={options(ROLE_VN).map((item) => ({
    ...item, disabled: item.value === 'SYSTEM_ADMIN' ? professional : admin && professionalRoles.includes(item.value),
  }))} />
}

// Nhập thông tin tài khoản hoặc gán vai trò với cùng quy tắc kiểm tra.
export function UserForm({ action, row, departments, mutation, form, close }) {
  const create = action === 'create'
  const rolesOnly = action === 'roles'
  // Bỏ các trường chưa sửa và giữ vai trò ngoài yêu cầu cập nhật thông tin.
  function submit(values) {
    let body
    if (rolesOnly) body = { roles: values.roles }
    else if (create) body = { ...values, fullName: values.fullName.trim() }
    else {
      body = {}
      if (values.fullName.trim() !== row.fullName) body.fullName = values.fullName.trim()
      if (values.departmentCode !== row.department.code) body.departmentCode = values.departmentCode
      if (!Object.keys(body).length) { close(); return }
    }
    mutation.mutate({ action, id: row?.id, body })
  }
  const fields = <Form layout="vertical" form={form} onFinish={submit} clearOnDestroy
    initialValues={create ? { roles: ['EMPLOYEE'] } : { email: row.email, fullName: row.fullName, departmentCode: row.department.code, roles: row.roles }}>
    {!rolesOnly && <>
      <Form.Item name="email" label="Email" normalize={(v) => v.toLowerCase()} rules={[{ type: 'email', required: true, message: 'Nhập email hợp lệ' }]}><Input readOnly={!create} /></Form.Item>
      <Form.Item name="fullName" label="Họ tên" rules={[{ required: true, max: 100, whitespace: true, message: 'Nhập họ tên từ 1 đến 100 ký tự' }]}><Input maxLength={100} /></Form.Item>
      <Form.Item name="departmentCode" label="Phòng ban" rules={[{ required: true, message: 'Chọn phòng ban' }]}>
        <Select showSearch={{ optionFilterProp: 'label' }} options={departmentOptions(departments.filter((d) => d.status === 'ACTIVE'))} /></Form.Item></>}
    {(create || rolesOnly) && <Form.Item name="roles" label="Vai trò" rules={[{ type: 'array', required: true, min: 1, message: 'Chọn ít nhất một vai trò' }]}><RolePicker /></Form.Item>}
    {rolesOnly && <p>Tài khoản sẽ bị đăng xuất mọi phiên</p>}
    {mutation.error && !(create && mutation.error.code === 'DUPLICATE') && <Alert type="error" title={mutation.error.message} />}
  </Form>
  const cancel = mutation.isPending ? undefined : close
  if (rolesOnly) return <Modal open title={'Vai trò của ' + row.email} onCancel={cancel} onOk={() => form.submit()} okText="Lưu" cancelText="Đóng" confirmLoading={mutation.isPending}>{fields}</Modal>
  return <Drawer open title={create ? 'Tạo tài khoản' : 'Sửa tài khoản'} size={480} onClose={cancel}
    extra={<Button type="primary" loading={mutation.isPending} onClick={() => form.submit()}>Lưu</Button>}>{fields}</Drawer>
}
