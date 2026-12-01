import { useMutation } from '@tanstack/react-query'
import { Form } from 'antd'

// Gắn lỗi xác thực của máy chủ vào đúng ô nhập và giữ lỗi chung dưới form.
export function useAuthForm(mutationFn) {
  const [form] = Form.useForm()
  const mutation = useMutation({
    mutationFn,
    // Tô đỏ các trường được máy chủ trả về trong lỗi 422.
    onError(error) {
      if (error.status === 422 && Array.isArray(error.details)) {
        form.setFields(error.details.filter((detail) => detail.field).map((detail) => ({
          name: detail.field, errors: [detail.message],
        })))
      }
    },
  })
  return { form, mutation }
}
