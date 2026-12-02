import { client } from './client'
import { downloadFile } from './download'

// Tra cứu một trang nhật ký theo các điều kiện BM18.
export async function listLogs(params, signal) {
  return (await client.get('/audit/logs', { params, signal })).data
}

// Kiểm tra chuỗi băm trong phạm vi đã chọn.
export async function verifyChain(body) {
  return (await client.post('/audit/verify', body)).data
}

// Lấy một trang lịch sử kiểm tra toàn vẹn.
export async function listChecks(params, signal) {
  return (await client.get('/audit/checks', { params, signal })).data
}

// Lấy các điểm neo gần nhất trong tệp.
export async function listAnchors(signal) {
  return (await client.get('/audit/anchors', { signal })).data
}

// Đối chiếu các điểm neo với chuỗi hiện tại.
export async function verifyAnchors() {
  return (await client.post('/audit/anchors/verify')).data
}

// Tải tệp neo với tên do máy chủ cung cấp.
export function downloadAnchors() {
  return downloadFile('/audit/anchors/file')
}
