import axios from 'axios'

export const client = axios.create({ baseURL: '/api', withCredentials: true })
export const SESSION_EXPIRED = 'auth:expired'
export const PASSWORD_REQUIRED = 'auth:password-required'

export class ApiError extends Error {
  // Giữ các trường lỗi mà máy chủ gửi cho giao diện.
  constructor(status, error) {
    super(error.message)
    this.name = 'ApiError'
    this.status = status
    this.code = error.code
    this.details = error.details
    this.requestId = error.requestId
  }
}

// Đọc cả lỗi tải file và thông báo cho ứng dụng khi phiên thay đổi.
async function rejectResponse(cause) {
  if (axios.isCancel(cause)) throw cause
  const { response, config } = cause
  let body = response?.data
  if (body instanceof Blob) {
    try { body = JSON.parse(await body.text()) } catch { body = null }
  }
  const error = new ApiError(response?.status, body?.error ?? {
    message: response ? 'Máy chủ không xử lý được yêu cầu' : 'Không kết nối được máy chủ',
  })
  if (error.status === 401 && !['/auth/me', '/auth/login'].includes(config?.url)) {
    window.dispatchEvent(new Event(SESSION_EXPIRED))
  }
  if (error.status === 403 && error.code === 'PASSWORD_CHANGE_REQUIRED') {
    window.dispatchEvent(new Event(PASSWORD_REQUIRED))
  }
  throw error
}

client.interceptors.response.use(undefined, rejectResponse)
