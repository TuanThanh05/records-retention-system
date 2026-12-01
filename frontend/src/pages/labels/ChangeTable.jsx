import { Table } from 'antd'
import { EmptyState } from '../../components/EmptyState'
import { LABEL_VN } from '../../utils/labels'

// Hiển thị giá trị của luật lưu trữ trong bảng so sánh và tóm tắt.
export function displayValue(value) {
  if (value == null) return '—'
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'boolean') return value ? 'Có' : 'Không'
  return Object.hasOwn(LABEL_VN, value) ? LABEL_VN[value] : String(value)
}

// Hiển thị từng trường thay đổi giữa hai phiên bản nhãn.
export function ChangeTable({ changes }) {
  return <Table rowKey="field" size="middle" pagination={false} dataSource={changes}
    locale={{ emptyText: <EmptyState description="Hai phiên bản giống nhau" /> }}
    columns={[{ title: 'Trường', dataIndex: 'label' }, { title: 'Cũ', dataIndex: 'old', render: displayValue },
      { title: 'Mới', dataIndex: 'new', render: displayValue }]} />
}
