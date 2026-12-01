import { createRoot } from 'react-dom/client'
import { ConfigProvider, App } from 'antd'
import viVN from 'antd/locale/vi_VN'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { queryClient } from './app/queryClient'
import { router } from './app/router'
import { AuthProvider } from './auth/AuthProvider'
import { antdTheme } from './styles/theme'
import './styles/global.css'

createRoot(document.getElementById('root')).render(
  <ConfigProvider locale={viVN} theme={antdTheme}>
    <App><QueryClientProvider client={queryClient}>
      <AuthProvider router={router}><RouterProvider router={router} /></AuthProvider>
    </QueryClientProvider></App>
  </ConfigProvider>,
)
