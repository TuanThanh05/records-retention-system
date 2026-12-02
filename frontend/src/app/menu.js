import { AuditLogs } from '../pages/audit/AuditLogs'
import { DisposalList } from '../pages/disposals/DisposalList'
import { HoldList } from '../pages/holds/HoldList'
import { ExtensionList } from '../pages/extensions/ExtensionList'
import { Expired } from '../pages/retention/Expired'
import { Alerts } from '../pages/retention/Alerts'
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
  { path: '/alerts', label: 'Cảnh báo hạn', icon: createElement(BellOutlined), anyOf: ['RECORD.VIEW_EXPIRY_ALERTS'], element: createElement(Alerts) },
  { path: '/expired', label: 'Rà soát hết hạn', icon: createElement(FieldTimeOutlined), anyOf: ['RECORD.REVIEW_EXPIRED'], element: createElement(Expired) },
  { path: '/extensions', label: 'Gia hạn', icon: createElement(HistoryOutlined), anyOf: ['EXTENSION.VIEW'], element: createElement(ExtensionList) },
  { path: '/holds', label: 'Phong tỏa', icon: createElement(LockOutlined), anyOf: ['HOLD.MANAGE'], element: createElement(HoldList) },
  { path: '/disposals', label: 'Đợt hủy', icon: createElement(DeleteOutlined), anyOf: ['DISPOSAL.VIEW'], element: createElement(DisposalList) },
  { path: '/catalog', label: 'Danh mục', icon: createElement(AppstoreOutlined), anyOf: ['CATALOG.MANAGE'], element: createElement(Catalog) },
  { path: '/labels', label: 'Nhãn lưu trữ', icon: createElement(TagsOutlined), anyOf: ['LABEL.VIEW'], element: createElement(LabelList) },
  { path: '/audit', label: 'Nhật ký', icon: createElement(AuditOutlined), anyOf: ['AUDIT.VIEW'], element: createElement(AuditLogs) },
  menuEntry('/reports', 'Thống kê', BarChartOutlined, ['REPORT.VIEW'], 'FE-08'),
  menuEntry('/admin', 'Quản trị', SettingOutlined, ['ADMIN.DEPARTMENTS', 'ADMIN.USERS', 'ADMIN.ROLES', 'ADMIN.SETTINGS', 'ADMIN.JOBS', 'ADMIN.BACKUP'], 'FE-08'),
]
