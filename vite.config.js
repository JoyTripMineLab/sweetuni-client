import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [vue()],
  base: '/client/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@vue/compiler-sfc': path.resolve(__dirname, 'node_modules/@vue/compiler-sfc/dist/compiler-sfc.cjs.js')
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true
      }
    }
  }
})
