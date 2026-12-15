// Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic).
// Test address for the pond story pages: /preview/ponds/N/... drawn from live/pondN-story.json (see lib/ponds-pages.js). Not indexed.
import { render } from '../../../lib/ponds-pages.js';
export async function onRequest({ request, env, params, next }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const parts = [].concat(params.path || []), n = parts[0];
  if (!n || !/^\d{1,3}$/.test(n)) return next();
  const url = new URL(request.url);
  if (!url.pathname.endsWith('/')) return Response.redirect(url.origin + url.pathname + '/' + url.search, 301);
  const key = 'live/pond' + n + '-story.json';
  let D = null;
  try { const o = env.LIVE ? await env.LIVE.get(key) : null; if (o) D = await o.json(); } catch (e) {}
  if (!D) { try { const r = await env.ASSETS.fetch(new URL('/' + key, url.origin)); if (r.ok) D = await r.json(); } catch (e) {} }
  if (!D || !D.species) return next();
  const out = render(D, parts.slice(1), { test: true, home: '/preview/', base: '/preview/ponds/' + n + '/', canon: url.pathname.replace(/^\/preview/, '') });
  if (!out) return next();
  return new Response(request.method === 'HEAD' ? null : out.html, { status: out.status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-robots-tag': 'noindex' } });
}
