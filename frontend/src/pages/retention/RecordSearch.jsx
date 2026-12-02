import { useEffect, useState } from 'react'
import { Alert, Select } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { listRecords } from '../../api/records'
import { RECORD_VN } from '../../utils/labels'

// Tìm hồ sơ từ máy chủ sau khi ngừng gõ, theo điều kiện gia hạn hoặc phong tỏa.
export function RecordSearch({ multiple = false, ...props }) {
  const [text, setText] = useState('')
  const [q, setQ] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 400)
    return () => clearTimeout(timer)
  }, [text])
  const params = multiple ? { q, status: 'ARCHIVED,EXPIRED,PENDING_DISPOSAL', onHold: 'false' } : { q, status: 'EXPIRED' }
  const query = useQuery({ queryKey: ['records','list',params], queryFn: ({ signal }) => listRecords(params, signal) })
  const options = query.data?.items.map((row) => ({ value: row.code,
    label: row.code + ' – ' + row.title + (multiple ? ' – ' + RECORD_VN[row.status] : '') }))
  return <><Select {...props} mode={multiple ? 'multiple' : undefined} allowClear placeholder="Tìm mã hoặc tiêu đề hồ sơ"
    showSearch={{ filterOption: false, onSearch: setText }} options={options} loading={query.isFetching} />
    {query.error && <Alert type="error" title={query.error.message} />}</>
}
