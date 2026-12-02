import { client } from './client'

// Lấy một trang lệnh phong tỏa theo trạng thái và ngày dự kiến gỡ.
export async function listHolds(params, signal) {
  return (await client.get('/holds', { params, signal })).data
}

// Lấy chi tiết lệnh phong tỏa và các hồ sơ trong lệnh.
export async function getHold(code, signal) {
  return (await client.get('/holds/' + encodeURIComponent(code), { signal })).data
}

// Đặt lệnh bằng JSON hoặc gửi biểu mẫu nhiều phần khi có tệp căn cứ.
export async function createHold(values, evidence) {
  let body = values
  if (evidence) {
    body = new FormData()
    for (const [key, value] of Object.entries(values)) body.append(key, key === 'recordCodes' ? value.join(',') : value)
    body.append('evidence', evidence)
  }
  return (await client.post('/holds', body)).data
}

// Gỡ phong tỏa theo danh sách mã hoặc gỡ toàn bộ lệnh.
export async function releaseHold(code, body) {
  return (await client.post('/holds/' + encodeURIComponent(code) + '/release', body)).data
}
