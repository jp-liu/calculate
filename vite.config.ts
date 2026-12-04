import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  // 本机 /etc/hosts 缺 localhost 映射，固定 127.0.0.1 避免 Vite/Vitest 启动时 DNS 解析 localhost 失败
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
