import { defineConfig } from 'vite';

export default defineConfig({
  base: '/the-last-commute/',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000
  },
  server: {
    port: 5173,
    strictPort: false
  }
});
