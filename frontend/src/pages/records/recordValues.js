import { formatDate, formatDateTimeSeconds } from '../../utils/format'

// Hiển thị hạn dự kiến hoặc chính thức của hồ sơ.
export function renderExpiry(expiry) {
  if (!expiry) return '—'
  if (expiry.kind === 'PERMANENT') return 'Vĩnh viễn'
  if (expiry.kind === 'UNDETERMINED') return 'Chưa xác định'
  if (expiry.seconds && expiry.official === false) return expiry.seconds + ' giây sau khi được duyệt (dự kiến)'
  if (expiry.expiresAt) return formatDateTimeSeconds(expiry.expiresAt)
  return formatDate(expiry.expiryDate) + (expiry.official === false ? ' (dự kiến)' : '')
}
