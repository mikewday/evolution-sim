// Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic). No license is granted; see LICENSE at https://github.com/mikewday/evolution-sim
// Builds a pond's "story" (eras, species and moments, all from the pond's own records) for the public pages at /ponds/N/.
// Used by publish-live.js; reads the save only, never changes it. The pages are drawn from this file on request,
// so they follow the pond as it runs and disappear (or stay as an archive) when the file is removed or kept.
'use strict';
const YEAR = 3110400;
const yr = t => Math.floor(t / YEAR) + 1;
function eraNameOf(s0) { // the same naming the History panel uses
  let s = s0.split(' take over')[0];
  if (/^Cells running/.test(s)) { const lr = s.replace('Cells running ', '').split('→'); return /(^|[^C])O₂/.test(lr[1] || '') ? 'oxygen-making cells' : /CH₄/.test(lr[1] || '') ? 'methane-making cells' : /CH₄/.test(lr[0]) ? 'cells living on methane' : 'a new metabolism'; }
  s = s.toLowerCase(); const w = s.split(', '); return w.length > 2 ? w[w.length - 1].replace(/^.* (\S+ \S+)$/, '$1') : s;
}
const slugOf = sp => sp.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function build(E, S, info, moments) {
  const G = E.formsGallery(S), named = G.forms.filter(f => f.sp && f.peak >= 8);   // as in History: species that ever reached 8 colonies
  const species = named.map(f => ({
    sp: f.sp, slug: slugOf(f.sp), desc: f.spd || '', full: f.name, role: f.role || null, rx: f.rx || [],
    first: f.first, last: f.extinct ? f.last : S.t, alive: !f.extinct && f.n > 0, n: f.n, peak: f.peak, strains: f.strains || 0,
    from: f.fromSp || null, hue: Math.round(f.hue || 0)
  }));
  // moments: this world only, oldest first, with the explanation shortened
  const ms = (moments || []).filter(m => m && m.seed === S.seed && m.tEvent <= S.t + 1).sort((a, b) => a.tEvent - b.tEvent)
    .map(m => ({ t: m.tEvent, title: m.title, why: (m.why || '').slice(0, 700) }));
  // eras, exactly as the History panel draws them: "The first colonies", then one per takeover
  // (takeovers less than half a year after an era's first takeover belong to that era)
  const tk = ms.filter(m => / take over/.test(m.title));
  (S.events || []).forEach(e => { if (/ take over/.test(e.msg) && !tk.some(x => Math.abs(x.t - e.t) < 3600)) tk.push({ t: e.t, title: e.msg }); });
  tk.sort((a, b) => a.t - b.t);
  const grp = [];
  tk.forEach(x => { const l = grp[grp.length - 1]; if (l && (x.t - l.t) / YEAR < 0.5) l.more.push(x); else grp.push({ t: x.t, more: [x] }); });
  const ER = [{ t: 0, name: 'The first colonies', events: [] }].concat(grp.map(g => { const nm = []; g.more.forEach(m => { const k = eraNameOf(m.title); if (nm.indexOf(k) < 0) nm.push(k); });
    return { t: g.t, name: 'The age of ' + nm.join(' and '), events: g.more.map(m => m.title) }; }));
  const out = ER.map((e, i) => {
    const t0 = e.t, t1 = i + 1 < ER.length ? ER[i + 1].t : S.t;
    const ov = f => { const o = Math.min(f.last, t1) - Math.max(f.first, t0); return o > 0 ? f.peak * Math.min(1, o / Math.max(1, Math.min(f.last - f.first, t1 - t0))) : 0; };
    return { n: i + 1, name: e.name, t: t0, tTo: t1, current: i === ER.length - 1, events: e.events,
      led: species.filter(s => s.first < t1 && s.last > t0).sort((a, b) => ov(b) - ov(a)).slice(0, 4).map(s => s.slug),
      born: species.filter(s => s.first >= t0 && s.first < t1).sort((a, b) => b.peak - a.peak).map(s => s.slug),
      died: species.filter(s => !s.alive && s.last >= t0 && s.last < t1).sort((a, b) => b.peak - a.peak).map(s => s.slug),
      moments: ms.filter(m => m.t >= t0 && m.t < t1 && !/^Mass die-off/.test(m.title)).length };
  });
  const daily = G.daily.length > 400 ? G.daily.filter((r, i) => i % Math.ceil(G.daily.length / 400) === 0) : G.daily;
  return { v: 1, name: info.name, slug: info.slug, seed: S.seed, published: info.published, t: S.t, year: yr(S.t), pop: S.agents.length,
    species: species, eras: out, moments: ms, daily: daily };
}
module.exports = { build, slugOf };
