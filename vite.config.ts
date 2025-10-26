import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // 为桌面应用配置
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // 确保资源使用相对路径
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
  // 开发服务器配置
  server: {
    port: 5173,
    strictPort: true,
  },
  // 清除控制台日志
  clearScreen: false,
  // Tauri 期望一个固定的端口，如果端口不可用则失败
  envPrefix: ['VITE_', 'TAURI_'],
});

