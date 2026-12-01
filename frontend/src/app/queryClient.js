import { QueryClient } from '@tanstack/react-query'

// Thử lại một lần khi mất mạng hoặc lỗi phía máy chủ.
function retryQuery(count, error) {
  return count < 1 && (!error.status || error.status >= 500)
}

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, refetchOnWindowFocus: false, retry: retryQuery } },
})
