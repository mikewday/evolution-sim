// Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic).
// The pond story pages: /ponds/N/, /ponds/N/eras/K/, /ponds/N/species/name/, drawn on request from live/pondN-story.json
// (written by the PC publisher each run; see lib/ponds-pages.js). /ponds/sitemap.xml lists every page of every pond
// that has a story file. Remove a pond's story file and its pages are gone; keep it and they stay as an archive.
import { render, addresses, pastPonds } from '../../lib/ponds-pages.js';
import { pondsInfo } from '../../lib/ponds-data.js';
async function story(env, origin, n) {
  const key = 'live/pond' + n + '-story.json';
  try { const o = env.LIVE ? await env.LIVE.get(key) : null; if (o) return await o.json(); } catch (e) {}
  try { const r = await env.ASSETS.fetch(new URL('/' + key, origin)); if (r.ok) return await r.json(); } catch (e) {}
  return null;
}
export async function onRequest({ request, env, params, next }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const parts = [].concat(params.path || []), url = new URL(request.url), n = parts[0];
  if (n === 'sitemap.xml' && parts.length === 1) {
    let ns = [];
    try { if (env.LIVE) { const l = await env.LIVE.list({ prefix: 'live/pond' }); ns = l.objects.map(o => (o.key.match(/^live\/pond(\d+)-story\.json$/) || [])[1]).filter(Boolean); } } catch (e) {}
    if (!ns.length) ns = ['6'];
    let x = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    for (const k of ns) { const D = await story(env, url.origin, k); if (D && D.species) addresses(D, '/ponds/' + k + '/').forEach(a => { x += '  <url><loc>https://primordialpond.com' + a + '</loc></url>\n'; }); }
    return new Response(x + '</urlset>\n', { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
  }
  if (!n) {   // /ponds/: every official pond (Past ponds)
    if (!url.pathname.endsWith('/')) return Response.redirect(url.origin + url.pathname + '/' + url.search, 301);
    const I = await pondsInfo(env, url.origin, ['/live/']);
    return new Response(request.method === 'HEAD' ? null : pastPonds(I.ended, I.current, { test: false, home: '/', canon: '/ponds/' }), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
  }
  if (!/^\d{1,3}$/.test(n)) return next();
  if (!url.pathname.endsWith('/')) return Response.redirect(url.origin + url.pathname + '/' + url.search, 301);
  const D = await story(env, url.origin, n);
  if (!D || !D.species) return next();
  const I = await pondsInfo(env, url.origin, ['/live/']);
  const out = render(D, parts.slice(1), { test: false, home: '/', base: '/ponds/' + n + '/', canon: url.pathname, archive: I.byN(n), pastPonds: true });
  if (!out) return next();
  return new Response(request.method === 'HEAD' ? null : out.html, { status: out.status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
