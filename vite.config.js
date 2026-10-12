import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [vue()],
  // 沐燊 2026-09-23: 保留 dist/ 里 www-data 备份目录(sweet-map-pre-v2-bak-*),build 不清空
  build: {
    emptyOutDir: false,
    // 未央 2026-10-12 · minify 修复 P2-4(沐燊 03:47 拍板):
    // 切换 esbuild → terser,因为 esbuild 不识别 Vue3 setup 生命周期语义,
    // 会把无返回值的 onMounted 判定为无副作用代码 tree-shake 掉,导致白屏
    // 兜底:minify: false 关闭压缩,保留所有代码
    // (当前 ESM 依赖树 vue-router@5 vs vue@3.4.38 有 peer 冲突,用 --legacy-peer-deps 绕过)
    minify: false,    // 沐燊 09:03 反馈:terser 仍删 onMounted,改回 minify: false 兜底
    // 未央 2026-10-12 · minify 修复 P2-4(沐燊 03:47 拍板):
    // 切换 esbuild → terser,因为 esbuild 不识别 Vue3 setup 生命周期语义,
    // 会把无返回值的 onMounted 判定为无副作用代码 tree-shake 掉,导致白屏
    // 兜底:minify: false 关闭压缩,保留所有代码
    // (当前 ESM 依赖树 vue-router@5 vs vue@3.4.38 有 peer 冲突,用 --legacy-peer-deps 绕过)
    // terserOptions: {
    //   keep_classnames: true,
    //   keep_fnames: true,
    //   compress: { pure_funcs: ['console.log', 'console.warn', 'console.info'] }
    // }
  },
  base: '/',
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
