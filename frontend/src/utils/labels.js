export const RECORD_VN = {
  IN_USE: 'Đang sử dụng',
  PENDING_ARCHIVE: 'Chờ duyệt lưu trữ',
  ARCHIVED: 'Lưu trữ',
  EXPIRED: 'Hết hạn',
  PENDING_DISPOSAL: 'Chờ duyệt hủy',
  DISPOSED: 'Đã hủy',
  CANCELLED: 'Đã hủy bỏ',
}

export const VALIDITY_VN = {
  VALID: 'Còn hiệu lực',
  ENDED: 'Hết hiệu lực',
}

export const BATCH_VN = {
  DRAFT: 'Nháp',
  PENDING_LEVEL_1: 'Chờ duyệt cấp 1',
  PENDING_LEVEL_2: 'Chờ duyệt cấp 2',
  APPROVED: 'Đã phê duyệt',
  COMPLETED: 'Hoàn tất',
  CANCELLED: 'Đã hủy bỏ',
}

export const BATCH_ITEM_VN = {
  INCLUDED: 'Trong đợt',
  EXCLUDED: 'Bị loại',
  WITHDRAWN: 'Đã rút',
  DISPOSED: 'Đã hủy',
}

export const PROPOSAL_VN = {
  DRAFT: 'Nháp',
  PENDING: 'Chờ duyệt',
  ACTIVE: 'Đang hiệu lực',
  RETIRED: 'Đã thay thế/ngừng',
  REJECTED: 'Bị từ chối',
  CREATE: 'Tạo mới',
  UPDATE: 'Sửa',
  DEACTIVATE: 'Ngừng áp dụng',
}

export const LABEL_VN = {
  FIXED: 'Có thời hạn',
  PERMANENT: 'Vĩnh viễn',
  ARCHIVED_DATE: 'Ngày lưu trữ',
  FISCAL_YEAR_END: 'Hết năm tài chính',
  EVENT_END: 'Kết thúc sự kiện',
}

export const EXTENSION_VN = {
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Bị từ chối',
}

export const HOLD_VN = {
  ACTIVE: 'Đang phong tỏa',
  RELEASED: 'Đã gỡ',
}

export const ACCOUNT_VN = {
  ACTIVE: 'Hoạt động',
  LOCKED: 'Bị khóa',
}

export const ROLE_VN = {
  EMPLOYEE: 'Nhân viên',
  DEPARTMENT_HEAD: 'Trưởng phòng',
  RECORDS_OFFICER: 'Cán bộ lưu trữ',
  DIRECTOR: 'Giám đốc',
  SYSTEM_ADMIN: 'Quản trị hệ thống',
}

export const CATALOG_VN = {
  ACTIVE: 'Đang dùng',
  INACTIVE: 'Ngừng sử dụng',
}

export const NOTIFICATION_VN = {
  ACTION_REQUIRED: 'Cần xử lý',
  REVIEW_RESULT: 'Kết quả duyệt',
  EXPIRY_WARNING: 'Cảnh báo hạn',
  WITHDRAWN: 'Đã rút',
  SYSTEM_CHANGE: 'Thay đổi hệ thống',
  SECURITY_ALERT: 'Cảnh báo an ninh',
}

export const AUDIT_VN = {
  SUCCESS: 'Thành công',
  FAILURE: 'Thất bại',
  INTACT: 'Nguyên vẹn',
  TAMPERED: 'Bị sửa',
}

export const JOB_VN = {
  EXPIRY_SCAN: 'Quét hạn',
  DISPOSAL_EXECUTION: 'Thực hiện hủy',
  BACKUP: 'Sao lưu',
  AUDIT_ANCHOR: 'Neo nhật ký',
  RUNNING: 'Đang chạy',
  SUCCESS: 'Thành công',
  PARTIAL: 'Hoàn tất một phần',
  SKIPPED: 'Đã bỏ qua',
  FAILED: 'Thất bại',
}

export const HISTORY_ACTION_VN = {
  RECORD_CREATE: 'Tạo hồ sơ',
  RECORD_UPDATE: 'Sửa thông tin',
  FILE_UPLOAD: 'Tải file lên',
  FILE_REMOVE: 'Gỡ file',
  FILE_INTEGRITY_FAILED: 'File sai mã băm',
  RECORD_SUBMIT: 'Gửi yêu cầu lưu trữ',
  RECORD_WITHDRAW: 'Rút yêu cầu lưu trữ',
  RECORD_ARCHIVE_APPROVE: 'Duyệt lưu trữ',
  RECORD_ARCHIVE_REJECT: 'Từ chối lưu trữ',
  RECORD_CANCEL: 'Hủy bỏ hồ sơ',
  RECORD_MARK_ENDED: 'Đánh dấu hết hiệu lực',
  RECORD_EXPIRY_WARNING: 'Cảnh báo sắp hết hạn',
  RECORD_EXPIRE: 'Chuyển Hết hạn',
  RECORD_EXTENSION_REQUEST: 'Đề xuất gia hạn',
  RECORD_EXTEND: 'Duyệt gia hạn',
  RECORD_EXTENSION_REJECT: 'Từ chối gia hạn',
  RECORD_MARK_ELIGIBLE: 'Đổi dấu đủ điều kiện hủy',
  RECORD_HOLD: 'Đặt phong tỏa',
  RECORD_HOLD_RELEASE: 'Gỡ phong tỏa',
  RECORD_DISPOSAL_SUBMIT: 'Đưa vào đợt hủy',
  RECORD_DISPOSAL_EXCLUDE: 'Bị loại khỏi đợt hủy',
  RECORD_DISPOSAL_RETURN: 'Đợt hủy bị trả lại',
  RECORD_DISPOSAL_WITHDRAW: 'Rút khỏi đợt hủy',
  RECORD_DISPOSE: 'Đã hủy',
}

const TONES = {
  ARCHIVED: 'success',
  ACTIVE: 'success',
  APPROVED: 'success',
  COMPLETED: 'success',
  INTACT: 'success',
  SUCCESS: 'success',
  PENDING_ARCHIVE: 'accent',
  PENDING_DISPOSAL: 'accent',
  PENDING: 'accent',
  PENDING_LEVEL_1: 'accent',
  PENDING_LEVEL_2: 'accent',
  EXPIRED: 'warning',
  REJECTED: 'warning',
  PARTIAL: 'warning',
  LOCKED: 'warning',
  DISPOSED: 'danger',
  TAMPERED: 'danger',
  FAILED: 'danger',
}

// Tra tông màu của mã trạng thái theo quy ước giao diện.
export function toneOf(code) {
  return TONES[code] ?? 'neutral'
}

export const DISPOSAL_ACTION_VN = {
  DISPOSAL_BATCH_CREATE: 'Lập đợt',
  DISPOSAL_BATCH_UPDATE: 'Sửa đợt',
  DISPOSAL_BATCH_SUBMIT: 'Gửi duyệt',
  DISPOSAL_BATCH_CANCEL: 'Hủy bỏ đợt',
  DISPOSAL_EXCLUSION_REQUEST: 'Đề nghị loại hồ sơ',
  DISPOSAL_EXCLUSION_CANCEL: 'Bỏ đề nghị loại',
  DISPOSAL_BATCH_APPROVE_L1: 'Đồng ý cấp 1',
  DISPOSAL_BATCH_RETURN_L1: 'Trả lại ở cấp 1',
  DISPOSAL_BATCH_APPROVE_L2: 'Phê duyệt cấp 2',
  DISPOSAL_BATCH_RETURN_L2: 'Trả lại ở cấp 2',
  DISPOSAL_BATCH_REVOKE: 'Thu hồi quyết định hủy',
  DISPOSAL_BATCH_WITHDRAW: 'Rút hồ sơ khỏi đợt',
  DISPOSAL_BATCH_RETURN_SYSTEM: 'Hệ thống trả về Nháp',
  DISPOSAL_BATCH_START: 'Bắt đầu hủy',
  DISPOSAL_BATCH_COMPLETE: 'Hoàn tất, lập biên bản',
  DISPOSAL_BATCH_EXPORT: 'Xuất danh mục',
}
