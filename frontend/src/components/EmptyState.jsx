import { Empty } from 'antd'

// Hiển thị lời giải thích khi danh sách chưa có dữ liệu.
export function EmptyState({ description = 'Chưa có dữ liệu' }) {
  return <Empty description={description} image={Empty.PRESENTED_IMAGE_SIMPLE} />
}
