import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const portaApi = process.env.API_PORT || 3001;

// Em desenvolvimento, as chamadas /api vão para o servidor local (dev-server.js).
// Em produção na Vercel, /api/* são funções serverless da pasta api/.
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: { '/api': `http://localhost:${portaApi}` },
  },
});
