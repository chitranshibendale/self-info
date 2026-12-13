import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  // Absolute base so section URLs like /self-info/food load their assets correctly.
  base: command === 'build' ? '/self-info/' : '/',
  // Fixed port so it never collides with other local projects (Rentanora uses 5173,
  // Monthly Expense ends up on 5174). strictPort: fail instead of silently moving.
  server: { port: 5180, strictPort: true, open: false },
}))
