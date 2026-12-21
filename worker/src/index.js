// The Worker's front door: /api/version, the prototype's endpoints (/api/proto/), /ops, and the few addresses
// that aren't a file in public/. Plan: §2.2 (routes), §17.2 (kept apart from the app), CLAUDE.md §1.
import { json } from './lib/util.js';
import { schemaReady } from './gate.js';
import { protoApi } from './proto/api.js';
import { ops } from './ops.js';
import { VERSION } from '../../public/prototype/js/version.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url), path = url.pathname;
    try {
      if (path === '/ops' || path.startsWith('/ops/')) return await ops(request, env, url);
      if (path === '/api/proto/version') return json({ version: VERSION });
      if (path.startsWith('/api/proto/')) {
        if (!env.DB || !(await schemaReady(env.DB))) return json({ error: 'maintenance' }, 503);
        return await protoApi(request, env, url);
      }
      if (path.startsWith('/api/')) return json({ error: 'not_found' }, 404);
    } catch (err) {
      // Never the request's own text: no keys, codes or comments (CLAUDE.md §6).
      console.error(`${request.method} ${path.split('/').slice(0, 4).join('/')}: ${err?.name || 'Error'}`);
      return json({ error: 'server' }, 500);
    }
    // /Prototype and other casings (decision 2). Everything else in public/ was served before this ran.
    const m = path.match(/^\/prototype(\/.*)?$/i);
    if (m && !path.startsWith('/prototype/')) return Response.redirect(`${url.origin}/prototype${m[1] || '/'}${url.search}`, 302);
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  },
};
