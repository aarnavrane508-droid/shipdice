import { readFile, realpath, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { securityHeaders } from './security-headers.js';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

export function publicPath(requestUrl) {
  const path = decodeURIComponent(requestUrl.split('?')[0]);
  if (!path.startsWith('/') || /[\\\0:]/.test(path) || path.split('/').some(part => part === '..' || part === '.')) return null;
  if (path === '/' || path === '/index.html') return 'index.html';
  return /^\/(?:src\/[a-z0-9-]+\.(?:js|css)|data\/ideas\.json|assets\/[a-z0-9-]+\.svg)$/.test(path) ? path.slice(1) : null;
}

export function createHandler(rootDirectory) {
  const root = resolve(rootDirectory);
  return async (req, res) => {
    for (const [name, value] of Object.entries(securityHeaders)) res.setHeader(name, value);
    res.setHeader('Cache-Control', 'no-store');
    const finish = (status, text) => { res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(req.method === 'HEAD' ? undefined : text); };
    if (!/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(req.headers.host || '')) return finish(403, 'Forbidden');
    if (!['GET', 'HEAD'].includes(req.method)) { res.setHeader('Allow', 'GET, HEAD'); return finish(405, 'Method not allowed'); }
    try {
      const path = publicPath(req.url);
      if (!path) return finish(404, 'Not found');
      const [resolvedRoot, file] = await Promise.all([realpath(root), realpath(resolve(root, path))]);
      if (!file.startsWith(resolvedRoot + sep) || !(await stat(file)).isFile()) return finish(404, 'Not found');
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': `${types[extname(file)]}; charset=utf-8`, 'Content-Length': body.length });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch { finish(404, 'Not found'); }
  };
}
