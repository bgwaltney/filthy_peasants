import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'esnext',
    minify: 'esbuild',
  },
  server: {
    port: 3000,
  },
});
