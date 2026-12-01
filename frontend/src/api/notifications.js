import { client } from './client'

// Lấy một trang thông báo của tài khoản.
export async function listNotifications({ page, unread }) {
  return (await client.get('/notifications', { params: { page, unread } })).data
}

// Lấy số thông báo chưa đọc.
export async function getUnreadCount() {
  return (await client.get('/notifications/unread-count')).data
}

// Đánh dấu một thông báo đã đọc.
export async function markRead(id) {
  return (await client.post(`/notifications/${id}/read`)).data
}

// Đánh dấu toàn bộ thông báo đã đọc.
export async function markAllRead() {
  return (await client.post('/notifications/read-all')).data
}
