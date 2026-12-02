import { useQuery } from '@tanstack/react-query'
import { listDepartments } from '../../api/admin'

// Dùng chung danh sách phòng cho bảng quản trị và biểu mẫu tài khoản.
export function useDepartments() {
  return useQuery({ queryKey: ['admin', 'departments'], queryFn: ({ signal }) => listDepartments(signal) })
}

// Tạo lựa chọn phòng gồm mã và tên.
export function departmentOptions(rows) {
  return rows.map(({ code, name }) => ({ value: code, label: code + ' – ' + name }))
}

// Làm mới số tài khoản, trưởng phòng và thông tin phòng của tài khoản.
export function refreshAccounts(cache) {
  return Promise.all(['departments', 'users'].map((key) => cache.invalidateQueries({ queryKey: ['admin', key] })))
}
