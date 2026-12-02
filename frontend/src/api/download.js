import { client } from './client'

// Tải file và ưu tiên tên UTF-8 do máy chủ cung cấp.
export async function downloadFile(url, params) {
  const { data, headers } = await client.get(url, { params, responseType: 'blob' })
  const disposition = headers['content-disposition'] ?? ''
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1]
  const link = document.createElement('a')
  link.download = (/filename="([^"]+)"/i.exec(disposition)?.[1] ?? /filename=([^;"\s]+)/i.exec(disposition)?.[1]) ?? 'tai-ve'
  if (encoded) {
    try { link.download = decodeURIComponent(encoded.trim()) } catch { /* Giữ tên dự phòng. */ }
  }
  link.href = URL.createObjectURL(data)
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
