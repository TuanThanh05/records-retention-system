import { useEffect, useState } from 'react'
import { Input } from 'antd'

// Giữ nội dung đang gõ cho đến khi xác nhận bộ lọc hoặc xóa ô.
export function TextFilter({ field, label, max, value, filter }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => { setDraft(value) }, [value])

  // Chỉ cập nhật URL khi nội dung khác với bộ lọc đang áp dụng.
  function apply(next) {
    if (next !== value) filter({ [field]: next })
  }

  return <Input aria-label={label} placeholder={label} maxLength={max} value={draft} allowClear
    onChange={(event) => setDraft(field === 'userEmail' ? event.target.value.toLowerCase() : event.target.value)}
    onPressEnter={() => apply(draft)} onBlur={() => apply(draft)} onClear={() => apply('')} />
}
