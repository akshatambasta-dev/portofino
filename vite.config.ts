import { defineConfig, type ViteDevServer, type PreviewServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';

function exploreDirectoryIndexPlugin() {
  const middleware = (
    req: { url?: string },
    _res: unknown,
    next: () => void
  ) => {
    if (req.url && req.url.startsWith('/explore/')) {
      const cleanUrl = req.url.split('?')[0]!;
      const parts = cleanUrl.split('/').filter(Boolean);
      // Match /explore/<slug> or /explore/<slug>/
      if (parts.length === 2) {
        const slug = parts[1]!;
        const indexHtml = path.resolve(__dirname, 'public', 'explore', slug, 'index.html');
        if (fs.existsSync(indexHtml)) {
          req.url = `/explore/${slug}/index.html`;
        }
      }
    }
    next();
  };

  return {
    name: 'explore-directory-index',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use(middleware);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    exploreDirectoryIndexPlugin(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('@react-three')) {
            return 'three-vendor';
          }
          if (id.includes('node_modules/motion')) {
            return 'motion-vendor';
          }
        },
      },
    },
  },
});
