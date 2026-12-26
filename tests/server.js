// Serves dist/ the way GitHub Pages does: under /chronos/, with 404.html for unknown addresses.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.startsWith('/chronos/') ? normalize(path.slice(9) || 'index.html') : '404.html';
  try {
    if (file.startsWith('..')) throw 0;
    const body = await readFile(join('dist', file.endsWith('/') ? file + 'index.html' : file));
    res.writeHead(file === '404.html' ? 404 : 200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(body);
  } catch (e) { res.writeHead(404, { 'content-type': TYPES['.html'] }).end(await readFile('dist/404.html')); }
}).listen(4321);
