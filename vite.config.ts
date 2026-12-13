import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

function localApiMiddlewarePlugin(): Plugin {
  return {
    name: 'local-vercel-api-middleware',
    configureServer(server) {
      // Load non-VITE server env vars (such as GITHUB_TOKEN) from .env / .env.local for local dev only
      const loadedEnv = loadEnv(server.config.mode, process.cwd(), '');
      if (loadedEnv.GITHUB_TOKEN && !process.env.GITHUB_TOKEN) {
        process.env.GITHUB_TOKEN = loadedEnv.GITHUB_TOKEN;
      }
      if (loadedEnv.GITHUB_USERNAME && !process.env.GITHUB_USERNAME) {
        process.env.GITHUB_USERNAME = loadedEnv.GITHUB_USERNAME;
      }

      server.middlewares.use('/api/leetcode', async (req, res, next) => {
        try {
          const mod = (await server.ssrLoadModule('/api/leetcode.ts')) as {
            handleLeetCodeRequest: (
              request: { method?: string; url?: string },
              response: typeof res
            ) => Promise<void>;
          };
          await mod.handleLeetCodeRequest(
            { method: req.method, url: req.originalUrl ?? req.url },
            res
          );
        } catch (err) {
          next(err);
        }
      });

      server.middlewares.use('/api/github', async (req, res, next) => {
        try {
          const mod = (await server.ssrLoadModule('/api/github.ts')) as {
            handleGitHubRequest: (
              request: { method?: string; url?: string },
              response: typeof res
            ) => Promise<void>;
          };
          await mod.handleGitHubRequest(
            { method: req.method, url: req.originalUrl ?? req.url },
            res
          );
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

// Configure base via VITE_BASE_PATH for GitHub Pages (e.g. "/PortFolio/") or default "/" for Vercel/user site.
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), localApiMiddlewarePlugin()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'framer-motion'],
          'vendor-three': ['three', '@react-three/fiber', '@react-three/drei'],
          'vendor-charts': ['recharts'],
          'vendor-scroll': ['lenis', 'gsap'],
        },
      },
    },
  },
});
