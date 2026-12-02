import { useState } from 'react'
import { Alert, App, Button, Form, Input, Modal, Select, Space, Tabs } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { changeCatalogStatus, listDocumentTypes, listGroups, refreshCatalog, saveCatalog } from '../../api/catalog'
import { QueryTable } from '../../components/QueryTable'
import { useAuth } from '../../auth/AuthProvider'
import { departmentColumn } from '../../components/recordColumns'
import { PageHeader } from '../../components/PageHeader'
import { MonoText } from '../../components/MonoText'
import { StatusTag } from '../../components/StatusTag'
import { colors } from '../../styles/theme'
import { retentionText } from '../../utils/format'
import { showFieldErrors } from '../../utils/form'
import { CATALOG_VN, toneOf } from '../../utils/labels'

// Nhập thông tin nhóm hoặc loại tài liệu và chỉ cập nhật những trường đã đổi.
function CatalogEditor({ types, row, groups, close }) {
  const [form] = Form.useForm()
  const cache = useQueryClient()
  const { message } = App.useApp()
  const save = useMutation({
    mutationFn: (values) => saveCatalog(types ? 'document-types' : 'groups', row?.code, values),
    onSuccess: async () => { message.success('Đã lưu danh mục'); close(); await refreshCatalog(cache) },
    onError: (error) => showFieldErrors(form, error),
  })
  // Loại các trường chỉ đọc hoặc không thay đổi khỏi yêu cầu lưu.
  function submit(values) {
    const data = { name: values.name.trim(), description: values.description?.trim() || null }
    if (row) {
      for (const key of Object.keys(data)) if (row[key] === data[key]) delete data[key]
      if (!Object.keys(data).length) return close()
    } else {
      data.code = values.code
      if (types) data.groupCode = values.groupCode
      if (!data.description) delete data.description
    }
    save.mutate(data)
  }
  return <Modal open title={(row ? 'Sửa ' : 'Thêm ') + (types ? 'loại tài liệu' : 'nhóm')} onCancel={close}
    onOk={() => form.submit()} okText="Lưu" cancelText="Hủy" confirmLoading={save.isPending}>
    <Form form={form} layout="vertical" initialValues={{ ...row, groupCode: row?.group?.code }} onFinish={submit}>
      <Form.Item name="code" label="Mã" normalize={(v) => v.toUpperCase()} extra="Chữ in hoa, số, _ hoặc -, tối đa 20 ký tự"
        rules={[{ required: true, pattern: /^[A-Z0-9_-]{1,20}$/, message: 'Nhập mã hợp lệ' }]}><Input readOnly={!!row} maxLength={20} /></Form.Item>
      <Form.Item name="name" label="Tên" rules={[{ required: true, whitespace: true, message: 'Nhập tên' }]}><Input maxLength={150} /></Form.Item>
      {types && <Form.Item name="groupCode" label="Nhóm" rules={[{ required: true, message: 'Chọn nhóm' }]}>
        <Select disabled={!!row} options={groups.filter((g) => g.status === 'ACTIVE' || g.code === row?.group?.code)
          .map((g) => ({ value: g.code, label: g.name }))} /></Form.Item>}
      <Form.Item name="description" label="Mô tả"><Input.TextArea maxLength={500} showCount /></Form.Item>
      {save.error && <Alert type="error" title={save.error.message} />}
    </Form>
  </Modal>
}

// Quản lý danh mục của phòng hoặc xem danh mục mọi phòng theo quyền.
export function Catalog() {
  const { me, can, scopeOf } = useAuth()
  const manage = can('CATALOG.MANAGE')
  const showDepartment = !manage && scopeOf('LABEL.VIEW') === 'ALL'
  const [search, setSearch] = useSearchParams()
  const types = search.get('tab') === 'types'
  const params = { groupCode: search.get('groupCode') || undefined, status: search.get('status') || undefined }
  const [editor, setEditor] = useState(null)
  const { message, modal } = App.useApp()
  const cache = useQueryClient()
  const groups = useQuery({ queryKey: ['catalog', 'groups'], queryFn: listGroups })
  const documents = useQuery({ queryKey: ['catalog', 'types', params], queryFn: ({ signal }) => listDocumentTypes(params, signal), enabled: types })
  const status = useMutation({ mutationFn: (row) => changeCatalogStatus(types ? 'document-types' : 'groups', row),
    onSuccess: () => { message.success('Đã cập nhật trạng thái'); return refreshCatalog(cache) }, onError: (e) => message.error(e.message) })
  // Ghi lựa chọn lọc loại tài liệu vào URL.
  function filter(key, value) {
    const next = new URLSearchParams(search)
    next.set('tab', 'types')
    if (value) next.set(key, value)
    else next.delete(key)
    setSearch(next)
  }
  // Xác nhận thao tác thay đổi trạng thái trước khi gửi.
  function confirmStatus(row) {
    const stop = row.status === 'ACTIVE'
    modal.confirm({ title: (stop ? 'Ngừng sử dụng ' : 'Mở lại ') + row.name + '?', okText: 'Xác nhận', cancelText: 'Hủy',
      okButtonProps: { danger: stop }, onOk: () => status.mutateAsync(row) })
  }
  const columns = [
    { title: 'Mã', dataIndex: 'code', render: (v) => <MonoText>{v}</MonoText> }, { title: 'Tên', dataIndex: 'name' },
    ...(showDepartment ? [departmentColumn] : []),
    ...(types ? [
      { title: 'Nhóm', dataIndex: ['group', 'name'] },
      { title: 'Nhãn', dataIndex: 'label', render: (v) => v ? <><MonoText to={'/labels/' + v.code}>{v.code + ' v' + v.versionNo}</MonoText><div>{retentionText(v)}</div></> : <StatusTag tone="warning">Chưa có nhãn</StatusTag> },
      { title: 'Tạo hồ sơ', dataIndex: 'usable', render: (v) => v ? <StatusTag tone="success">Dùng được</StatusTag> : <span style={{ color: colors.textMuted }}>Chưa dùng được</span> },
    ] : [{ title: 'Mô tả', dataIndex: 'description' }, { title: 'Số loại tài liệu', dataIndex: 'typeCount' }, { title: 'Nhãn hiệu lực', dataIndex: 'activeLabels' }]),
    { title: 'Trạng thái', dataIndex: 'status', render: (v) => <StatusTag tone={toneOf(v)}>{CATALOG_VN[v]}</StatusTag> },
    ...(manage ? [{ title: 'Thao tác', key: 'actions', render: (_, row) => <Space><Button onClick={() => setEditor({ row })}>Sửa</Button>
      <Button danger={row.status === 'ACTIVE'} onClick={() => confirmStatus(row)}>{row.status === 'ACTIVE' ? 'Ngừng sử dụng' : 'Mở lại'}</Button></Space> }] : []),
  ]
  return <><PageHeader title="Danh mục" description={manage ? 'Nhóm hồ sơ và loại tài liệu của phòng ' + me.department.name : 'Nhóm hồ sơ và loại tài liệu của mọi phòng (chỉ xem)'}
    actions={manage && <Button type="primary" onClick={() => setEditor({})}>{types ? 'Thêm loại tài liệu' : 'Thêm nhóm'}</Button>} />
    <Tabs activeKey={types ? 'types' : 'groups'} onChange={(tab) => setSearch({ tab })} items={[{ key: 'groups', label: 'Nhóm hồ sơ' }, { key: 'types', label: 'Loại tài liệu' }]} />
    {types && <Space wrap style={{ marginBottom: 16 }}>
      <Select allowClear aria-label="Nhóm" placeholder="Nhóm" style={{ minWidth: 160 }} value={params.groupCode} loading={groups.isFetching}
        options={groups.data?.map((g) => ({ value: g.code, label: g.name }))} onChange={(v) => filter('groupCode', v)} />
      <Select allowClear aria-label="Trạng thái" placeholder="Trạng thái" style={{ minWidth: 150 }} value={params.status}
        options={Object.entries(CATALOG_VN).map(([value, label]) => ({ value, label }))} onChange={(v) => filter('status', v)} />
      {groups.error && <Alert type="error" title={groups.error.message} />}
    </Space>}
    <QueryTable columns={columns} query={types ? documents : groups} />
    {manage && editor && <CatalogEditor types={types} row={editor.row} groups={groups.data ?? []} close={() => setEditor(null)} />}
  </>
}
