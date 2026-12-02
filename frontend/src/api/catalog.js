import { client } from './client'

// Lấy danh sách nhóm để lọc hồ sơ.
export async function listGroups({ signal }) {
  return (await client.get('/catalog/groups', { signal })).data.items
}

// Lấy loại tài liệu theo nhóm hoặc điều kiện dùng được.
export async function listDocumentTypes(params, signal) {
  return (await client.get('/catalog/document-types', { params, signal })).data.items
}

// Tạo hoặc cập nhật một nhóm hồ sơ hay loại tài liệu.
export async function saveCatalog(resource, code, values) {
  const path = '/catalog/' + resource
  const response = code ? await client.patch(path + '/' + encodeURIComponent(code), values) : await client.post(path, values)
  return response.data
}

// Ngừng sử dụng hoặc mở lại một mục danh mục.
export async function changeCatalogStatus(resource, row) {
  const action = row.status === 'ACTIVE' ? 'deactivate' : 'activate'
  return (await client.post('/catalog/' + resource + '/' + encodeURIComponent(row.code) + '/' + action)).data
}

// Làm mới danh mục và nhãn, kèm hàng chờ và thông báo sau chuyển trạng thái đề xuất.
export function refreshCatalog(cache, workflow = false) {
  const keys = workflow ? ['catalog', 'labels', 'approvals', 'notifications'] : ['catalog', 'labels']
  return Promise.all(keys.map((key) => cache.invalidateQueries({ queryKey: [key] })))
}
