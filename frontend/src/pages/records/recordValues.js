import { formatDate } from '../../utils/format'

// Hiển thị hạn dự kiến hoặc chính thức của hồ sơ.
export function renderExpiry(expiry) {
  if (!expiry) return '—'
  if (expiry.kind === 'PERMANENT') return 'Vĩnh viễn'
  if (expiry.kind === 'UNDETERMINED') return 'Chưa xác định'
  return formatDate(expiry.expiryDate) + (expiry.official === false ? ' (dự kiến)' : '')
}

// Mô tả thời hạn và mốc tính theo nhãn lưu trữ.
export function retentionText(label) {
  if (!label) return '—'
  if (label.retentionType === 'PERMANENT') return 'Vĩnh viễn'
  const triggers = {
    ARCHIVED_DATE: 'ngày đưa vào lưu trữ', FISCAL_YEAR_END: 'cuối năm tài chính',
    EVENT_END: 'kết thúc sự kiện (' + label.eventName + ')',
  }
  return label.retentionYears + ' năm – tính từ ' + triggers[label.startTrigger]
}

// Gắn các lỗi kiểm tra dữ liệu của máy chủ vào trường tương ứng.
export function showFieldErrors(form, error) {
  if (error.status === 422 && Array.isArray(error.details)) {
    form.setFields(error.details.filter((detail) => detail.field).map(({ field, message }) => ({
      name: field, errors: [message],
    })))
  }
}
