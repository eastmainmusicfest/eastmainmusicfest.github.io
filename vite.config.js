import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' ensures relative asset paths work seamlessly on:
// - GitHub Pages (subpath deployments like /east-main-music-fest/)
// - Static hosts (Netlify, Vercel)
// - Self-hosted Docker / Nginx containers
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
});
