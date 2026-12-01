import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        strictExecutionOrder: true,
        codeSplitting: {
          groups: [
            { priority: 2, name: 'react', test: /node_modules\/(react|react-dom|scheduler)\// },
            { name: 'antd', maxSize: 1400000, test: /node_modules\/antd\// },
            { priority: 1, name: 'components', maxSize: 1400000, test: /node_modules\/@(ant-design|rc-component)\// },
          ],
        },
      },
    },
  },
  server: { port: 5173, proxy: { '/api': 'http://localhost:3000' } },
})
