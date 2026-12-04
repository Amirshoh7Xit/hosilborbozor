import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Build natijasi ../public papkasiga tushadi, uni server.js tarqatadi.
// Ishlab chiqish rejimida (npm run dev) so'rovlar 5173-portdagi serverga yo'naltiriladi.
export default defineConfig({
  plugins: [react()],
  build: { outDir: '../public', emptyOutDir: true },
  server: {
    port: 5174,
    proxy: {
      '/api': 'http://localhost:5173',
      '/uploads': 'http://localhost:5173',
    },
  },
});
