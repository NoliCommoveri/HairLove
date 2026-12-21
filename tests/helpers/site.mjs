// The whole site as Cloudflare serves it: files from public/ first, then the Worker, on a local port. Plan: §21.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../../worker/src/index.js';
import { fakeD1 } from './d1.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const asset = async (request) => {
  let f = path.join(ROOT, decodeURIComponent(new URL(request.url).pathname));
  if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return new Response('', { status: 404 });
  return new Response(fs.readFileSync(f), { headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
};
export const makeEnv = (extra = {}) => ({ DB: fakeD1(), OPS_TOKEN: 'test-ops-password-1234567890', ASSETS: { fetch: asset }, ...extra });

export function site(env = makeEnv()) {
  return new Promise((resolve) => {
    const srv = http.createServer(async (req, res) => {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const request = new Request(`http://localhost:${srv.address().port}${req.url}`, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks), redirect: 'manual' });
      const api = /^\/(api|ops)(\/|$)/.test(new URL(request.url).pathname);
      let out = api ? null : await asset(request);
      if (!out || out.status === 404) out = await worker.fetch(request, env);
      res.writeHead(out.status, Object.fromEntries(out.headers));
      res.end(Buffer.from(await out.arrayBuffer()));
    });
    srv.listen(0, '127.0.0.1', () => resolve({ env, url: `http://localhost:${srv.address().port}`, close: () => srv.close() }));
  });
}
