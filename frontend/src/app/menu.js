import { createElement } from 'react'
import { InboxOutlined, FileTextOutlined, BellOutlined, FieldTimeOutlined, HistoryOutlined, LockOutlined, DeleteOutlined, AppstoreOutlined, TagsOutlined, AuditOutlined, BarChartOutlined, SettingOutlined } from '@ant-design/icons'
import { ApprovalQueue } from '../pages/approvals/ApprovalQueue'
import { Catalog } from '../pages/catalog/Catalog'
import { LabelList } from '../pages/labels/LabelList'
import { RecordList } from '../pages/records/RecordList'
import { ComingSoon } from '../components/ComingSoon'

// Tạo cấu hình dùng chung cho thanh điều hướng và trang chờ tương ứng.
function menuEntry(path, label, icon, anyOf, task) {
  return { path, label, icon: createElement(icon), anyOf, element: createElement(ComingSoon, { title: label, task }) }
}

export const menu = [
  { path: '/approvals', label: 'Hàng chờ duyệt', icon: createElement(InboxOutlined), anyOf: ['RECORD.APPROVE_ARCHIVE', 'DISPOSAL.APPROVE_LEVEL_2'], element: createElement(ApprovalQueue) },
  { path: '/records', label: 'Hồ sơ', icon: createElement(FileTextOutlined), anyOf: ['RECORD.VIEW'], element: createElement(RecordList) },
  menuEntry('/alerts', 'Cảnh báo hạn', BellOutlined, ['RECORD.VIEW_EXPIRY_ALERTS'], 'FE-05'),
  menuEntry('/expired', 'Rà soát hết hạn', FieldTimeOutlined, ['RECORD.REVIEW_EXPIRED'], 'FE-05'),
  menuEntry('/extensions', 'Gia hạn', HistoryOutlined, ['EXTENSION.VIEW'], 'FE-05'),
  menuEntry('/holds', 'Phong tỏa', LockOutlined, ['HOLD.MANAGE'], 'FE-05'),
  menuEntry('/disposals', 'Đợt hủy', DeleteOutlined, ['DISPOSAL.VIEW'], 'FE-06'),
  { path: '/catalog', label: 'Danh mục', icon: createElement(AppstoreOutlined), anyOf: ['CATALOG.MANAGE'], element: createElement(Catalog) },
  { path: '/labels', label: 'Nhãn lưu trữ', icon: createElement(TagsOutlined), anyOf: ['LABEL.VIEW'], element: createElement(LabelList) },
  menuEntry('/audit', 'Nhật ký', AuditOutlined, ['AUDIT.VIEW'], 'FE-07'),
  menuEntry('/reports', 'Thống kê', BarChartOutlined, ['REPORT.VIEW'], 'FE-08'),
  menuEntry('/admin', 'Quản trị', SettingOutlined, ['ADMIN.DEPARTMENTS', 'ADMIN.USERS', 'ADMIN.ROLES', 'ADMIN.SETTINGS', 'ADMIN.JOBS', 'ADMIN.BACKUP'], 'FE-08'),
]
