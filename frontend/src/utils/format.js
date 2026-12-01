import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import 'dayjs/locale/vi'

dayjs.extend(relativeTime)
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.locale('vi')

// Đảo thứ tự ngày theo lịch, giữ nguyên ngày của tài liệu.
export function formatDate(value) {
  return value ? value.split('-').reverse().join('/') : '—'
}

// Hiển thị thời điểm theo giờ Việt Nam.
export function formatDateTime(iso) {
  return iso ? dayjs(iso).tz('Asia/Ho_Chi_Minh').format('HH:mm DD/MM/YYYY') : '—'
}

// Hiển thị dung lượng theo đơn vị phù hợp.
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = bytes
  let index = 0
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024
    index++
  }
  return `${size.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} ${units[index]}`
}

// Hiển thị thời gian tương đối của thông báo.
export function fromNow(iso) {
  return dayjs(iso).fromNow()
}
