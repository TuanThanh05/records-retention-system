import { client } from './client'

// Tra cứu đề xuất gia hạn theo bộ lọc và trang.
export async function listExtensions(params, signal) {
  return (await client.get('/extensions', { params, signal })).data
}

// Lấy thông tin xử lý đề xuất gia hạn.
export async function getExtension(code, signal) {
  return (await client.get('/extensions/' + encodeURIComponent(code), { signal })).data
}

// Gửi đề xuất gia hạn cho hồ sơ hết hạn.
export async function requestExtension(body) {
  return (await client.post('/extensions', body)).data
}

// Duyệt hoặc từ chối đề xuất với ý kiến đã nhập.
export async function reviewExtension(code, action, body) {
  return (await client.post('/extensions/' + encodeURIComponent(code) + '/' + action, body)).data
}
