// Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic).
// Cloudflare Pages Function: serves the live pond (/live/...) from the R2 bucket bound as LIVE, which the PC
// publisher updates every 30 minutes. Anything not in the bucket falls back to the copy in the repository.
export async function onRequest({ request, env, params, next }) {
  if (!env.LIVE || (request.method !== 'GET' && request.method !== 'HEAD')) return next();
  const key = 'live/' + [].concat(params.path || []).join('/');
  const obj = await env.LIVE.get(key);
  if (!obj) return next();
  const h = new Headers();
  obj.writeHttpMetadata(h);
  h.set('etag', obj.httpEtag);
  h.set('Access-Control-Allow-Origin', '*');
  h.set('Cross-Origin-Resource-Policy', 'cross-origin');
  // the pointer and moment list change every publish; stamped snapshots and clips never change
  h.set('Cache-Control', /\.json$/.test(key) ? 'no-store'
    : /-\d{8}-\d{6}\.evo$/.test(key) || /\.evoclip$/.test(key) ? 'public, max-age=31536000, immutable' : 'no-cache');
  return new Response(request.method === 'HEAD' ? null : obj.body, { headers: h });
}
