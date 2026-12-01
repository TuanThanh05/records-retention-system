import { client } from './client'

const proposals = '/labels/proposals'

// Lấy danh sách nhãn cùng phiên bản hiệu lực và đề xuất đang mở.
export async function listLabels({ signal }) {
  return (await client.get('/labels', { signal })).data.items
}

// Lấy nhãn và toàn bộ lịch sử phiên bản.
export async function getLabel(code, signal) {
  return (await client.get('/labels/' + encodeURIComponent(code), { signal })).data
}

// Đọc các trường khác nhau giữa hai phiên bản nhãn.
export async function compareVersions(code, params, signal) {
  return (await client.get('/labels/' + encodeURIComponent(code) + '/compare', { params, signal })).data
}

// Lấy danh sách đề xuất theo trạng thái.
export async function listProposals(params, signal) {
  return (await client.get(proposals, { params, signal })).data.items
}

// Lấy nội dung, so sánh và cảnh báo của đề xuất.
export async function getProposal(id, signal) {
  return (await client.get(proposals + '/' + encodeURIComponent(id), { signal })).data
}

// Lưu nháp mới hoặc cập nhật các trường đã đổi của đề xuất.
export async function saveProposal(id, body) {
  const response = id ? await client.patch(proposals + '/' + encodeURIComponent(id), body) : await client.post(proposals, body)
  return response.data
}

// Gửi, rút, phê duyệt hoặc từ chối đề xuất nhãn.
export async function transitionProposal(id, action, body) {
  return (await client.post(proposals + '/' + encodeURIComponent(id) + '/' + action, body)).data
}
