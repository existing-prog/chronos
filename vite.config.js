import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Shared markup (sprite, header, footer, cursor) lives once in partials/ and is
// written into every page at build time: `<!-- @header -->` becomes partials/header.html.
const partials = () => ({
  name: 'partials',
  transformIndexHtml: {
    order: 'pre',
    handler: html => html.replace(/<!-- @(\w+) -->\n?/g, (_, n) => readFileSync(resolve(__dirname, 'partials', n + '.html'), 'utf8'))
  }
});

// Relative base so the build also works from a sub-folder or a static host.
export default defineConfig({
  base: './',
  plugins: [partials()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: { main: resolve(__dirname, 'index.html'), histoire: resolve(__dirname, 'histoire.html'), boutiques: resolve(__dirname, 'boutiques.html') } }
  }
});
