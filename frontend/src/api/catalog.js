import { client } from './client'

// Lấy danh sách nhóm để lọc hồ sơ.
export async function listGroups({ signal }) {
  return (await client.get('/catalog/groups', { signal })).data.items
}

// Lấy loại tài liệu theo nhóm hoặc điều kiện dùng được.
export async function listDocumentTypes(params, signal) {
  return (await client.get('/catalog/document-types', { params, signal })).data.items
}
