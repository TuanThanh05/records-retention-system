import { client } from './client'

// Lấy thống kê theo phạm vi tài khoản và kỳ tính gia hạn.
export async function getSummary(params, signal) {
  return (await client.get('/reports/summary', { params, signal })).data
}
