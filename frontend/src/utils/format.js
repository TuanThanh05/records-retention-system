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

// Hiển thị thời điểm đến từng giây (hồ sơ tính hạn theo giây ở chế độ demo).
export function formatDateTimeSeconds(iso) {
  return iso ? dayjs(iso).tz('Asia/Ho_Chi_Minh').format('HH:mm:ss DD/MM/YYYY') : '—'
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

// Hiển thị thời gian còn lại theo giây khi dưới 1 phút (chế độ demo).
export function formatSecondsLeft(seconds) {
  if (seconds <= 0) return 'Sắp đến giờ'
  return seconds < 60 ? seconds + ' giây' : formatDuration(Math.ceil(seconds / 60))
}

// Hiển thị thời gian còn lại trước giờ hủy theo ngày, giờ hoặc phút.
export function formatDuration(minutes) {
  if (minutes <= 0) return 'Sắp đến giờ'
  const hours = Math.floor(minutes / 60)
  if (hours >= 24) return Math.floor(hours / 24) + ' ngày ' + hours % 24 + ' giờ'
  if (hours >= 1) return hours + ' giờ ' + minutes % 60 + ' phút'
  return minutes + ' phút'
}

// Mô tả thời hạn và mốc tính theo nhãn lưu trữ.
export function retentionText(label) {
  if (!label) return '—'
  if (label.retentionType === 'PERMANENT') return 'Vĩnh viễn'
  const triggers = {
    ARCHIVED_DATE: 'ngày đưa vào lưu trữ', FISCAL_YEAR_END: 'cuối năm tài chính',
    EVENT_END: 'kết thúc sự kiện (' + label.eventName + ')',
  }
  if (label.retentionSeconds != null) return label.retentionSeconds + ' giây – tính từ lúc duyệt lưu trữ (chế độ demo)'
  return label.retentionYears + ' năm – tính từ ' + triggers[label.startTrigger]
}

// Hiển thị thời gian gia hạn, bỏ các đơn vị bằng không.
export function formatPeriod({ years, months, days }) {
  return [[years, 'năm'], [months, 'tháng'], [days, 'ngày']].filter(([n]) => n)
    .map(([n, unit]) => n + ' ' + unit).join(' ') || '0 ngày'
}
