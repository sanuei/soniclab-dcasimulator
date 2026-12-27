import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/dca-simulator/',
  // 线上网址带 /dca-simulator/，所以文件也要放在同名目录里
  build: { outDir: 'dist/dca-simulator' },
  plugins: [react()],
});
