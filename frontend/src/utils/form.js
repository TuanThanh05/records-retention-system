// Gắn các lỗi kiểm tra dữ liệu của máy chủ vào trường tương ứng.
export function showFieldErrors(form, error) {
  if (error.status === 422 && Array.isArray(error.details)) {
    form.setFields(error.details.filter((detail) => detail.field).map(({ field, message }) => ({
      name: field, errors: [message],
    })))
  }
}
