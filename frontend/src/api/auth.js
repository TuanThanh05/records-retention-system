import { client } from './client'

// Đăng nhập bằng email và mật khẩu.
export async function login({ email, password }) {
  return (await client.post('/auth/login', { email, password })).data
}

// Thu hồi phiên đăng nhập hiện tại.
export async function logout() {
  await client.post('/auth/logout')
}

// Lấy thông tin và quyền của người đang đăng nhập.
export async function getMe({ signal } = {}) {
  return (await client.get('/auth/me', { signal })).data
}

// Đổi mật khẩu của tài khoản hiện tại.
export async function changePassword({ currentPassword, newPassword, confirmPassword }) {
  return (await client.post('/auth/change-password', { currentPassword, newPassword, confirmPassword })).data
}
