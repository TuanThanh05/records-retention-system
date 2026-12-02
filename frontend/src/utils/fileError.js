// Chọn thông báo phù hợp cho lỗi đọc nội dung tệp.
export function fileError(error) {
  if (error.code === 'FILE_INTEGRITY_FAILED') return 'File không khớp mã băm – đã cảnh báo Quản trị hệ thống và Giám đốc'
  if (error.code === 'CONTENT_DESTROYED') return 'Nội dung file đã bị hủy'
  return error.message
}
