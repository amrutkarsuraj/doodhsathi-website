import { defineConfig } from 'vite'

// Relative paths, so the built folder works at a domain root or in a subfolder.
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 800, modulePreload: { polyfill: false }, rollupOptions: { input: ['index.html', 'looks.html'] } },
})
