import { client } from './client'
import { downloadFile } from './download'

// Tạo đường dẫn API cho một hồ sơ.
function recordPath(code) {
  return '/records/' + encodeURIComponent(code)
}

// Tra cứu hồ sơ theo bộ lọc và trang.
export async function listRecords(params, signal) {
  return (await client.get('/records', { params, signal })).data
}

// Lấy chi tiết hồ sơ kèm tệp và lịch sử.
export async function getRecord(code, signal) {
  return (await client.get(recordPath(code), { signal })).data
}

// Xuất toàn bộ kết quả phù hợp với bộ lọc và thứ tự hiện tại.
export function exportRecords(params, format) {
  const filters = { ...params, format }
  delete filters.page
  return downloadFile('/records/export', filters)
}

// Lấy hạn lưu trữ dự kiến theo loại tài liệu và các ngày đã chọn.
export async function previewExpiry(params, signal) {
  return (await client.get('/records/expiry-preview', { params, signal })).data.expected
}

// Tạo hồ sơ hoặc cập nhật các trường đã thay đổi.
export async function saveRecord(code, values) {
  const result = code ? await client.patch(recordPath(code), values) : await client.post('/records', values)
  return result.data
}

// Gửi, rút, hủy bỏ, duyệt hoặc từ chối hồ sơ theo thao tác đã xác nhận.
export async function transitionRecord(code, action, body) {
  return (await client.post(recordPath(code) + '/' + action, body)).data
}

// Gửi tệp mới hoặc phiên bản thay thế và theo dõi tiến trình.
export async function uploadFile(code, fileId, file, onUploadProgress) {
  const data = new FormData()
  data.append('file', file)
  const path = recordPath(code) + '/files' + (fileId ? '/' + encodeURIComponent(fileId) + '/versions' : '')
  return (await client.post(path, data, { onUploadProgress })).data
}

// Gỡ tệp khỏi danh sách đang sử dụng.
export async function removeFile(code, id) {
  return (await client.post(recordPath(code) + '/files/' + encodeURIComponent(id) + '/remove')).data
}

// Lấy đường dẫn nội dung tệp dùng chung cho xem và tải.
export function contentPath(code, id) {
  return recordPath(code) + '/files/' + encodeURIComponent(id) + '/content'
}

// Lấy hàng chờ duyệt của tài khoản đang đăng nhập.
export async function getApprovals({ signal } = {}) {
  return (await client.get('/records/approvals', { signal })).data
}
