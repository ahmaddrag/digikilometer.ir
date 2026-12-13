import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In the Base44 sandbox the dev server is reached through a proxy whose host
// name changes with the sandbox, so allow the sandbox host domain explicitly.
const allowedHosts = [];
if (process.env.BASE44_SANDBOX_HOST_DOMAIN) {
  allowedHosts.push(`.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`);
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts,
    watch: { usePolling: true, interval: 300 },
    proxy: {
      '/api': {
        target: process.env.API_URL || 'http://api:4000',
        changeOrigin: true,
      },
      '/uploads': {
        target: process.env.API_URL || 'http://api:4000',
        changeOrigin: true,
      },
    },
  },
});
