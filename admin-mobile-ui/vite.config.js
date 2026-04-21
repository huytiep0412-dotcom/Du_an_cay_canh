import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,      // Expose ra mạng LAN để điện thoại có thể kết nối
    port: 5174,
  },
})
