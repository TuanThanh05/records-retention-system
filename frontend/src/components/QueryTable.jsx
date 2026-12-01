import { Alert, Table } from 'antd'
import { EmptyState } from './EmptyState'

// Hiển thị bảng danh mục hoặc nhãn cùng trạng thái tải, lỗi và rỗng.
export function QueryTable({ query, rows = query.data, columns, rowKey = 'code' }) {
  return <>
    {query.error && <Alert type="error" title={query.error.message} />}
    <Table size="middle" rowKey={rowKey} columns={columns} dataSource={rows} loading={query.isFetching}
      pagination={false} scroll={{ x: 'max-content' }} locale={{ emptyText: <EmptyState /> }} />
  </>
}
