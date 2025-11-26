import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/upload-chunk': 'http://localhost:3000',
      '/upload-init': 'http://localhost:3000',
      '/upload-finalize': 'http://localhost:3000'
    }
  }
})
