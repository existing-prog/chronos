import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { overview, collectionPage } from './src/templates/collections.js';

// Shared markup lives once in partials/ and is written into every page at build time:
// `<!-- @header -->` becomes partials/header.html. The collections are written from their
// data: `<!-- @collection noctis -->` is a whole page, `<!-- @collections -->` the overview.
const partials = () => ({
  name: 'partials',
  transformIndexHtml: {
    order: 'pre',
    handler: html => html
      .replace(/<!-- @collection (\w+) -->\n?/g, (_, id) => collectionPage(id))
      .replace('<!-- @collections -->', overview)
      .replace(/<!-- @(\w+) -->\n?/g, (_, n) => readFileSync(resolve(__dirname, 'partials', n + '.html'), 'utf8'))
  }
});

const PAGES = ['index', 'noctis', 'astrum', 'vantage', 'heritage', 'histoire', 'boutiques'];

// Relative base so the build also works from a sub-folder or a static host.
export default defineConfig({
  base: './',
  plugins: [partials()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: Object.fromEntries(PAGES.map(p => [p, resolve(__dirname, p + '.html')])) }
  }
});
