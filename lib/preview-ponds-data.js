// Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic). No license is granted; see LICENSE at https://github.com/mikewday/evolution-sim
// Reading the pond records for the /ponds/ pages: a file from the R2 bucket (written by the PC publisher) or, failing that, from the site itself.
// dirs: where to look on the site, in order (the preview also looks in /preview/live/ for its test pond).
export async function getJSON(env, origin, name, dirs) {
  try { const o = env.LIVE ? await env.LIVE.get('live/' + name) : null; if (o) return await o.json(); } catch (e) {}
  for (const d of dirs || ['/live/']) { try { const r = await env.ASSETS.fetch(new URL(d + name, origin)); if (r.ok) return await r.json(); } catch (e) {} }
  return null;
}
// the list of ended ponds (live/ponds-archive.json) and the pond running now (the next number after the newest ended one)
// test: the preview reads its own copy of the list from the site files, so an entry can be checked there before it is public
export async function pondsInfo(env, origin, dirs, test) {
  const arc = await getJSON(test ? { ASSETS: env.ASSETS } : env, origin, 'ponds-archive.json', test ? dirs : ['/live/']), list = (arc && arc.ponds) || [];
  const ended = list.filter(p => p.ended && p.final !== false);
  const nNow = ended.reduce((m, p) => Math.max(m, p.n), 0) + 1, card = await getJSON(env, origin, 'pond' + nNow + '.json', dirs);
  const current = card ? Object.assign({ n: nNow }, card) : null;
  for (const p of ended) {
    p.story = !!(await getJSON(env, origin, 'pond' + p.n + '-story.json', ['/live/']));
    const c = p.pointer ? await getJSON(env, origin, p.pointer, ['/live/']) : null;   // its last published card names the final snapshot and its numbers
    if (c && c.seed === p.seed) { for (const k of ['year', 'day', 'pop', 'strains', 'species', 'topSp', 'saved', 'hw']) if (c[k] != null) p[k] = c[k]; if (c.file) p.finalFile = c.file; }
  }
  return { ended, current, byN: n => ended.find(p => String(p.n) === String(n)) || null };
}
