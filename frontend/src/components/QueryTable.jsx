import { Alert, Table } from 'antd'
import { EmptyState } from './EmptyState'

// Hiển thị bảng dữ liệu cùng trạng thái tải, lỗi, rỗng, phân trang, chọn và mở rộng dòng.
export function QueryTable({ query, rows = query.data, columns, rowKey = 'code', pagination = false, rowSelection, expandable, scrollWidth = 'max-content' }) {
  return <>
    {query.error && <Alert type="error" title={query.error.message} />}
    <Table size="middle" rowKey={rowKey} columns={columns} dataSource={rows} loading={query.isFetching}
      pagination={pagination} rowSelection={rowSelection} expandable={expandable} scroll={{ x: scrollWidth }} locale={{ emptyText: <EmptyState /> }} />
  </>
}
