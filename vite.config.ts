import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  appType: 'mpa',
  plugins: [
    react(),
    {
      name: 'dev-spa-fallback',
      configureServer(server) {
        server.middlewares.use((req: { url?: string }, _res, next) => {
          const url = req.url?.split('?')[0] ?? '';
          if (
            url &&
            url !== '/' &&
            !url.includes('.') &&
            !url.startsWith('/@') &&
            !url.startsWith('/src/') &&
            !url.startsWith('/node_modules/')
          ) {
            req.url = '/index.html';
          }
          next();
        });
      },
    },
  ],
});
