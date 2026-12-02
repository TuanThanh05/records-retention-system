import dayjs from 'dayjs'

// Gắn các lỗi kiểm tra dữ liệu của máy chủ vào trường tương ứng.
export function showFieldErrors(form, error) {
  if (error.status === 422 && Array.isArray(error.details)) {
    form.setFields(error.details.filter((detail) => detail.field).map(({ field, message }) => ({
      name: field, errors: [message],
    })))
  }
}

// Chuyển bảng tên tiếng Việt thành các lựa chọn.
export function options(labels) {
  return Object.entries(labels).map(([value, label]) => ({ value, label }))
}

// Khôi phục khoảng ngày trên URL vào bộ chọn ngày.
export function dateRange(from, to) {
  return from || to ? [from ? dayjs(from) : null, to ? dayjs(to) : null] : undefined
}
