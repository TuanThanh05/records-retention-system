import { Alert } from 'antd'

// Liệt kê chi tiết lỗi theo mã hồ sơ khi xử lý nhiều hồ sơ cùng lúc.
export function FieldErrorAlert({ error }) {
  if (!error) return null
  const details = error.status === 422 && Array.isArray(error.details) ? error.details : []
  return <Alert type="error" title={error.message} description={details.length ? details.map(({ field, message }) =>
    <div key={field + message}>{field}: {message}</div>) : undefined} />
}
