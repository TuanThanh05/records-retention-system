import { Link } from 'react-router'
import { App, Button } from 'antd'

// Hiển thị mã rút gọn để sao chép hoặc mở trang liên kết.
export function MonoText({ children, to, prefixLength = 8, full = false, copyLabel }) {
  const value = String(children ?? '')
  const { message } = App.useApp()
  // Sao chép toàn bộ mã và thông báo kết quả.
  async function copyText() {
    try {
      await navigator.clipboard.writeText(value)
      message.success('Đã sao chép')
    } catch { message.error('Không thể sao chép') }
  }
  const display = !full && value.length > 32 ? value.slice(0, prefixLength) + '…' : value
  if (copyLabel) return <><span className="mono">{display}</span> <Button onClick={copyText}>{copyLabel}</Button></>
  if (to) return <Link className="mono" title={value} to={to}>{display}</Link>
  return <button type="button" className="mono copy" title={value} onClick={copyText}>
    {display}
  </button>
}
