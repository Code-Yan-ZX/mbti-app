import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // base: '/mbti-test/',  <-- 确保这一行前面加了 //，或者是直接删掉了
})