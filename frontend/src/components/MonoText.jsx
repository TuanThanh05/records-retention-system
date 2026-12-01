import { App } from 'antd'

// Rút gọn mã dài và sao chép nguyên văn khi bấm.
export function MonoText({ children }) {
  const value = String(children ?? '')
  const { message } = App.useApp()
  // Sao chép toàn bộ mã và thông báo kết quả.
  async function copyText() {
    try {
      await navigator.clipboard.writeText(value)
      message.success('Đã sao chép')
    } catch { message.error('Không thể sao chép') }
  }
  return <button type="button" className="mono copy" title={value} onClick={copyText}>
    {value.length > 32 ? value.slice(0, 8) + '…' : value}
  </button>
}
