// Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic).
// Test address for the pond story pages: /preview/ponds/N/... drawn from live/pondN-story.json (see lib/ponds-pages.js). Not indexed.
import { render, pastPonds } from '../../../lib/preview-ponds-pages.js';
import { pondsInfo, getJSON } from '../../../lib/preview-ponds-data.js';
export async function onRequest({ request, env, params, next }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const parts = [].concat(params.path || []), n = parts[0];
  const url = new URL(request.url), dirs = ['/preview/live/', '/live/'];   // the preview's test pond lives in /preview/live/
  if (!n) {
    if (!url.pathname.endsWith('/')) return Response.redirect(url.origin + url.pathname + '/' + url.search, 301);
    const I = await pondsInfo(env, url.origin, dirs, true);
    return new Response(request.method === 'HEAD' ? null : pastPonds(I.ended, I.current, { test: true, home: '/preview/', canon: '/ponds/' }), { headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex' } });
  }
  if (!/^\d{1,3}$/.test(n)) return next();
  if (!url.pathname.endsWith('/')) return Response.redirect(url.origin + url.pathname + '/' + url.search, 301);
  const key = 'live/pond' + n + '-story.json';
  let D = null;
  try { const o = env.LIVE ? await env.LIVE.get(key) : null; if (o) D = await o.json(); } catch (e) {}
  if (!D) D = await getJSON({ ASSETS: env.ASSETS }, url.origin, 'pond' + n + '-story.json', dirs);
  if (!D || !D.species) return next();
  const I = await pondsInfo(env, url.origin, dirs, true);
  const out = render(D, parts.slice(1), { test: true, home: '/preview/', base: '/preview/ponds/' + n + '/', canon: url.pathname.replace(/^\/preview/, ''), archive: I.byN(n), pastPonds: true });
  if (!out) return next();
  return new Response(request.method === 'HEAD' ? null : out.html, { status: out.status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-robots-tag': 'noindex' } });
}
