import { Tag } from 'antd'
import { colors } from '../styles/theme'

// Hiển thị nhãn trạng thái với màu và dấu nhận diện thành công.
export function StatusTag({ tone = 'neutral', children }) {
  const neutral = tone === 'neutral'
  return <Tag variant="filled" style={{ color: neutral ? colors.textMuted : colors[tone],
    background: neutral ? colors.surface : colors[tone + 'Soft'], fontWeight: 500 }}>
    {tone === 'success' && '✓ '}{children}
  </Tag>
}
