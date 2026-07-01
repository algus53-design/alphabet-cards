import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite 설정: React + Tailwind v4 플러그인 사용
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
