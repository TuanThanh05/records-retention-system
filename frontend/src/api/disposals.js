import { client } from './client'
import { refreshRetention } from './retention'

// Lấy một trang đợt hủy theo bộ lọc.
export async function listDisposals(params, signal) {
  return (await client.get('/disposals', { params, signal })).data
}

// Tạo đường dẫn cho một đợt hủy.
export function disposalPath(code) {
  return '/disposals/' + encodeURIComponent(code)
}

// Lấy danh mục hồ sơ, lịch sử và biên bản của đợt.
export async function getDisposal(code, signal) {
  return (await client.get(disposalPath(code), { signal })).data
}

// Lưu đợt hủy mới ở trạng thái Nháp.
export async function createDisposal(body) {
  return (await client.post('/disposals', body)).data
}

// Cập nhật các trường đã thay đổi của đợt Nháp.
export async function editDisposal(code, body) {
  return (await client.patch(disposalPath(code), body)).data
}

// Chuyển trạng thái đợt hoặc cập nhật đề nghị loại hồ sơ.
export async function actOnDisposal(code, action, body) {
  return (await client.post(disposalPath(code) + '/' + action, body)).data
}

// Đồng bộ chi tiết đợt và các danh sách chịu ảnh hưởng.
export async function refreshDisposals(cache, batch) {
  const queryKey = ['disposals', 'detail', batch.code]
  await cache.cancelQueries({ queryKey })
  cache.setQueryData(queryKey, batch)
  await Promise.all([cache.invalidateQueries({ queryKey: ['disposals', 'list'] }), refreshRetention(cache)])
}
