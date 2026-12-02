import { client } from './client'

// Lấy danh sách phòng ban.
export async function listDepartments(signal) {
  return (await client.get('/admin/departments', { signal })).data
}

// Tạo phòng ban.
export async function createDepartment(body) {
  return (await client.post('/admin/departments', body)).data
}

// Sửa thông tin phòng ban.
export async function editDepartment(code, body) {
  return (await client.patch('/admin/departments/' + encodeURIComponent(code), body)).data
}

// Mở lại hoặc ngừng phòng ban.
export async function setDepartmentActive(code, active) {
  return (await client.post('/admin/departments/' + encodeURIComponent(code) + (active ? '/activate' : '/deactivate'))).data
}

// Tra cứu tài khoản theo bộ lọc.
export async function listUsers(params, signal) {
  return (await client.get('/admin/users', { params, signal })).data
}

// Tạo tài khoản và nhận mật khẩu tạm.
export async function createUser(body) {
  return (await client.post('/admin/users', body)).data
}

// Sửa thông tin tài khoản.
export async function editUser(id, body) {
  return (await client.patch('/admin/users/' + encodeURIComponent(id), body)).data
}

// Khóa hoặc mở khóa tài khoản.
export async function setUserLocked(id, locked) {
  return (await client.post('/admin/users/' + encodeURIComponent(id) + (locked ? '/lock' : '/unlock'))).data
}

// Cấp mật khẩu tạm mới cho tài khoản.
export async function resetPassword(id) {
  return (await client.post('/admin/users/' + encodeURIComponent(id) + '/reset-password')).data
}

// Đổi vai trò duy nhất của tài khoản.
export async function setUserRole(id, role) {
  return (await client.put('/admin/users/' + encodeURIComponent(id) + '/roles', { role })).data
}

// Lấy danh sách tham số.
export async function listSettings(signal) {
  return (await client.get('/admin/settings', { signal })).data
}

// Thay đổi giá trị tham số.
export async function editSetting(key, value) {
  return (await client.patch('/admin/settings/' + encodeURIComponent(key), { value })).data
}

// Lấy lịch sử chạy tác vụ.
export async function listRuns(params, signal) {
  return (await client.get('/admin/jobs/runs', { params, signal })).data
}

// Chạy tay tác vụ định kỳ.
export async function runJob(job) {
  return (await client.post('/admin/jobs/' + job + '/run')).data
}

// Lấy bản sao lưu và kết quả gần nhất.
export async function listBackups(signal) {
  return (await client.get('/admin/backups', { signal })).data
}

// Tạo bản sao lưu.
export async function runBackup() {
  return (await client.post('/admin/backups/run')).data
}
