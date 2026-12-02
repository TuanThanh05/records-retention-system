import { App, Button, Card } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { listBackups } from '../../api/admin'
import { QueryTable } from '../../components/QueryTable'
import { MonoText } from '../../components/MonoText'
import { RecordFields } from '../../components/RecordFields'
import { colors } from '../../styles/theme'
import { formatBytes, formatDateTime } from '../../utils/format'
import { runResult } from './Jobs'
import { useRunJob } from './useRunJob'

// Theo dõi bản sao lưu đang giữ và xác nhận chạy sao lưu mới.
export function Backups() {
  const { modal } = App.useApp()
  const run = useRunJob()
  const query = useQuery({ queryKey: ['admin', 'backups'], queryFn: ({ signal }) => listBackups(signal) })
  const last = query.data?.lastRun
  return <><Card title="Lần sao lưu gần nhất" loading={query.isPending} extra={<Button type="primary" loading={run.isPending} onClick={() =>
    modal.confirm({ title: 'Tạo bản sao lưu CSDL và kho file ngay bây giờ?', okText: 'Sao lưu ngay', cancelText: 'Đóng', onOk: () => run.mutateAsync('BACKUP').catch(() => {}) })}>Sao lưu ngay</Button>}>
    {last ? <RecordFields entries={[['Bắt đầu', formatDateTime(last.startedAt)], ['Kết thúc', formatDateTime(last.finishedAt)],
      ['Kết quả', runResult(last.result)], ['Ghi chú', last.note]]} /> : last === null && 'Chưa sao lưu lần nào'}</Card>
    <p style={{ color: colors.textMuted }}>Bản cũ quá số ngày giữ (tham số BACKUP_RETENTION_DAYS) tự xóa. Khôi phục làm bằng công cụ dòng lệnh trên máy chủ, không làm trên giao diện.</p>
    <QueryTable query={query} rows={query.data?.items ?? []} rowKey="name" columns={[
      { title: 'Tên tệp', dataIndex: 'name', render: (v) => <MonoText full>{v}</MonoText> },
      { title: 'Dung lượng', dataIndex: 'sizeBytes', render: formatBytes }, { title: 'Thời điểm tạo', dataIndex: 'createdAt', render: formatDateTime },
    ]} /></>
}
