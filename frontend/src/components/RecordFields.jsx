import { Descriptions } from 'antd'

// Hiển thị các cặp nhãn và giá trị theo hai cột.
export function RecordFields({ entries }) {
  return <Descriptions column={{ xs: 1, sm: 2 }} items={entries.map(([label, value]) => ({
    key: label, label, children: value ?? '—',
  }))} />
}
