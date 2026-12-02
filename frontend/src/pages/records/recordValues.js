import { formatDate } from '../../utils/format'

// Hiển thị hạn dự kiến hoặc chính thức của hồ sơ.
export function renderExpiry(expiry) {
  if (!expiry) return '—'
  if (expiry.kind === 'PERMANENT') return 'Vĩnh viễn'
  if (expiry.kind === 'UNDETERMINED') return 'Chưa xác định'
  return formatDate(expiry.expiryDate) + (expiry.official === false ? ' (dự kiến)' : '')
}
