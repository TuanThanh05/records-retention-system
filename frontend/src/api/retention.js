import { client } from './client'

// Lấy cảnh báo thời hạn của phòng đang đăng nhập.
export async function getAlerts({ signal }) {
  return (await client.get('/retention/alerts', { signal })).data
}

// Lấy một trang hồ sơ hết hạn theo bộ lọc rà soát.
export async function getExpired(params, signal) {
  return (await client.get('/retention/expired', { params, signal })).data
}

// Đánh hoặc bỏ dấu đủ điều kiện hủy cho các hồ sơ đã chọn.
export async function setEligibility(recordCodes, eligible) {
  return (await client.post('/retention/eligibility', { recordCodes, eligible })).data
}

// Đồng bộ các danh sách liên quan sau khi thời hạn hoặc phong tỏa thay đổi.
export function refreshRetention(cache, group = 'retention') {
  const groups = new Set([group, 'retention', 'records', 'approvals', 'notifications'])
  return Promise.all([...groups].map((key) => cache.invalidateQueries({ queryKey: [key] })))
}
