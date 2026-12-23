// Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic). No license is granted; see LICENSE at https://github.com/mikewday/evolution-sim
// Draws the public pond pages (/ponds/N/, /ponds/N/eras/K/, /ponds/N/species/name/) from a pond's story file
// (live/pondN-story.json, written by tools/pond-story.js on every publish). Nothing is stored: remove the story
// file and the pages are gone; keep it and they stay as an archive of that pond.
import PLAIN from './preview-plain.js';   // plain words for the pond's own records
const YEAR = 3110400, DAY = 86400;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const low = t => t ? t.charAt(0).toLowerCase() + t.slice(1) : t;
const fy = t => Math.floor(t / YEAR) + 1;
const dd = t => 'year ' + fy(t) + ', day ' + (Math.floor((t % YEAR) / DAY) + 1);
const num = n => Number(n || 0).toLocaleString('en-US');
const yrs = (a, b) => fy(a) === fy(b) ? 'year ' + fy(a) : 'years ' + fy(a) + '–' + fy(b);

const CSS = `:root{--bg:#071417;--card:#0d2227;--ink:#e3f1ef;--dim:#8fb0b3;--line:#1d3a40;--acc:#7fe0c8}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--acc)}.wrap{max-width:900px;margin:0 auto;padding:0 20px}
header.top{display:flex;justify-content:space-between;align-items:center;padding:16px 0;gap:12px}header.top b a{color:var(--ink);text-decoration:none;font-size:18px}
header.top nav a{margin-left:16px;text-decoration:none;color:var(--dim);font-size:15px}
.crumb{font-size:14px;color:var(--dim);margin:8px 0 0}.crumb a{color:var(--dim)}
h1{font-size:clamp(27px,4.5vw,40px);line-height:1.15;margin:8px 0 10px}h1 i{font-weight:700}
h2{font-size:clamp(20px,3vw,25px);margin:0 0 12px}h3{font-size:17px;margin:0 0 4px}
.lead{font-size:18px;color:#c9dfdb;margin:0 0 18px}
section{padding:26px 0;border-top:1px solid var(--line)}
.muted{color:var(--dim);font-size:14px}
.card{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--acc);border-radius:10px;padding:12px 14px;margin-bottom:12px}
.card.now{border-left-color:#f2c14e}.card a.t{font-weight:650;text-decoration:none;font-size:18px}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:6px 0 18px}.facts div{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.facts b{display:block;font-size:21px;line-height:1.25}.facts span{font-size:12px;color:var(--dim);text-transform:uppercase;letter-spacing:.05em}
table{width:100%;border-collapse:collapse;font-size:15px}td,th{padding:7px 8px;border-top:1px solid var(--line);text-align:left;vertical-align:top}th{color:var(--dim);font-weight:600;font-size:13px}
td.r,th.r{text-align:right;white-space:nowrap}.sw{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:7px;vertical-align:1px}
ul.list{padding-left:20px;margin:6px 0}ul.list li{margin-bottom:5px}ul.plain{list-style:none;padding:0;margin:0}ul.plain li{padding:8px 0;border-top:1px solid var(--line)}ul.plain li small{display:block;color:var(--dim);font-size:13px}
.cols{columns:2;column-gap:28px}.cols li{break-inside:avoid}
svg.chart{width:100%;height:auto;display:block;background:var(--card);border:1px solid var(--line);border-radius:10px}
.pn{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:8px}
.btn{display:inline-block;padding:10px 18px;border-radius:10px;font-weight:650;text-decoration:none;background:var(--acc);color:#06161a}
.test{background:#3a2a07;color:#f2c14e;font-size:13px;padding:6px 12px;border-radius:8px;margin:6px 0}
footer{padding:26px 0 40px;border-top:1px solid var(--line);color:var(--dim);font-size:14px}
@media (max-width:700px){.facts{grid-template-columns:1fr 1fr}.cols{columns:1}header.top nav a.x{display:none}td.hide,th.hide{display:none}}`;

function page(o, opt) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${opt.test ? '<meta name="robots" content="noindex">' : ''}<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="https://primordialpond.com${esc(o.canon)}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}">
<meta property="og:image" content="https://primordialpond.com/img/pond.jpg"><meta property="og:site_name" content="Primordial Pond">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='12' fill='%233fb6c4'/%3E%3Ccircle cx='20' cy='12' r='3' fill='%23ff4d4d'/%3E%3C/svg%3E">
<style>${CSS}</style></head><body><div class="wrap">
<header class="top"><b><a href="${opt.home}">Primordial Pond</a></b><nav><a class="x" href="${opt.base}">${esc(o.pond)}</a><a href="${opt.home}teachers/">Teachers</a><a href="${opt.home}watch/?watch">Watch</a></nav></header>
${opt.test ? '<div class="test">Test page — not public yet. Written automatically from the pond\'s records.</div>' : ''}
${o.crumb ? '<p class="crumb">' + o.crumb + '</p>' : ''}${o.body}
<footer><p><a href="${opt.home}">Home</a> · <a href="${opt.base}">${esc(o.pond)}${o.pond === 'Past ponds' ? '' : opt.archive ? ': the full story' : ': the story so far'}</a> · <a href="${opt.home}watch/?watch">Watch the live pond</a> · <a href="${opt.home}teachers/">Teachers</a> · <a href="${opt.home}contact/">Contact</a> · <a href="${opt.home}privacy/">Privacy</a> · <a href="https://www.instagram.com/primordialpond/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.facebook.com/share/1GQeNfKDWX/" target="_blank" rel="noopener">Facebook</a> · <a href="https://www.youtube.com/@PrimordialPond" target="_blank" rel="noopener">YouTube</a> · <a href="https://www.tiktok.com/@primordialpond" target="_blank" rel="noopener">TikTok</a> · <a href="https://x.com/Primordial_Pond" target="_blank" rel="noopener">X</a></p>
<p>These pages are written automatically from the pond's own records${o.asOf ? ', as of ' + esc(o.asOf) : ''}.</p>
<p>© 2026 Michael Day · built with Claude (Anthropic) · all rights reserved</p></footer></div></body></html>`;
}

function chart(D, eras, mark) { // species alive over time (from each species' first and last record), era starts dashed, optional highlighted span
  const t1 = D.t, N = 300, pts = [];
  for (let i = 0; i <= N; i++) { const t = t1 * i / N; pts.push([t, D.species.filter(s => s.first <= t && (s.alive || s.last >= t)).length]); }
  const W = 860, H = 190, L = 40, R = 12, T = 14, B = 28, mx = Math.max(...pts.map(r => r[1])) || 1;
  const X = t => L + t / Math.max(1, t1) * (W - L - R), Yv = v => T + (1 - v / mx) * (H - T - B);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Number of species alive over time">`;
  if (mark) s += `<rect x="${X(mark[0]).toFixed(1)}" y="${T}" width="${Math.max(2, X(mark[1]) - X(mark[0])).toFixed(1)}" height="${H - T - B}" fill="#7fe0c8" opacity=".13"/>`;
  eras.forEach(e => { if (e.t > 0) s += `<line x1="${X(e.t).toFixed(1)}" x2="${X(e.t).toFixed(1)}" y1="${T}" y2="${H - B}" stroke="#2c5158" stroke-dasharray="3 3"/>`; });
  s += `<polygon fill="#7fe0c8" opacity=".18" points="${X(0)},${Yv(0)} ${pts.map(r => X(r[0]).toFixed(1) + ',' + Yv(r[1]).toFixed(1)).join(' ')} ${X(t1)},${Yv(0)}"/>`;
  s += `<polyline fill="none" stroke="#7fe0c8" stroke-width="1.6" points="${pts.map(r => X(r[0]).toFixed(1) + ',' + Yv(r[1]).toFixed(1)).join(' ')}"/>`;
  s += `<text x="${L - 6}" y="${T + 10}" fill="#8fb0b3" font-size="12" text-anchor="end">${mx}</text><text x="${L - 6}" y="${H - B}" fill="#8fb0b3" font-size="12" text-anchor="end">0</text>`;
  const Ymax = fy(t1), step = Ymax > 120 ? 25 : Ymax > 50 ? 10 : 5;
  s += `<text x="${L}" y="${H - 9}" fill="#8fb0b3" font-size="12">year 1</text>`;
  for (let y = step; y <= Ymax; y += step) { const x = X((y - 1) * YEAR); if (x < W - R - 10 && x > L + 50) s += `<text x="${x.toFixed(1)}" y="${H - 9}" fill="#8fb0b3" font-size="12" text-anchor="middle">${y}</text>`; }
  return s + '</svg>';
}
// a small drawing of a species from its recorded abilities, using the pond's own signs: tail, light-catching rim, eyespot, clumps, mats
function creature(s, w) {
  const f = (s.full || s.desc || '').toLowerCase(), has = x => f.indexOf(x) >= 0, h = Math.round(s.hue || 0), fill = `hsl(${h},52%,62%)`, edge = `hsl(${h},45%,36%)`;
  let g = '', cells = has('clustering') || has('body') ? [[42, 36, 13], [60, 33, 13], [52, 49, 13], [68, 47, 12]] : [[54, 40, 20]];
  if (has('mat-forming')) g += '<rect x="8" y="66" width="92" height="7" rx="3" fill="#4a3b2c"/><path d="M40 60v7M54 61v6M68 60v7" stroke="#d9a441" stroke-width="2.5"/>';
  if (has('swimming')) g += `<path d="M${cells.length > 1 ? 30 : 33} 41q-6 -9 -11 0t-11 0" fill="none" stroke="${edge}" stroke-width="2.6" stroke-linecap="round"/>`;
  cells.forEach(c => { const r = c[2];
    if (has('walled')) g += `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${r + 4}" ry="${r * .85 + 4}" fill="none" stroke="#c9ad74" stroke-width="2"/>`;
    g += `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${r}" ry="${r * .85}" fill="${fill}" stroke="${has('light-catching') || has('photosynth') ? '#b06ad8' : edge}" stroke-width="2.4"/>`;
    if (has('photosynth')) g += `<circle cx="${c[0] - r * .35}" cy="${c[1] + 3}" r="2.4" fill="#3fae4a"/><circle cx="${c[0] + r * .1}" cy="${c[1] - 5}" r="2.4" fill="#3fae4a"/><circle cx="${c[0]}" cy="${c[1] + 8}" r="2.4" fill="#3fae4a"/>`; });
  const c0 = cells[cells.length > 1 ? 1 : 0];
  if (has('sensing')) g += `<circle cx="${c0[0] + c0[2] * .55}" cy="${c0[1] - c0[2] * .3}" r="3.6" fill="#ff5a4d"/>`;
  if (has('predator') || has('hunting')) g += '<path d="M73 33l8 -4M75 40h9M73 47l8 4" stroke="#ff5a4d" stroke-width="2.4" stroke-linecap="round"/>';
  if (has('virus-proof')) g += `<path d="M${c0[0] - 8} ${c0[1] + 2}h4M${c0[0] - 2} ${c0[1] + 2}h4M${c0[0] + 4} ${c0[1] + 2}h4" stroke="#8d2f28" stroke-width="3.4"/>`;
  if (!s.alive) g = '<g opacity=".55">' + g + '</g>';
  return `<svg viewBox="0 0 108 78" width="${w}" height="${Math.round(w * 78 / 108)}" role="img" aria-label="Drawing of ${esc(s.sp)}" style="flex:none;background:#071014;border:1px solid var(--line);border-radius:10px">${g}</svg>`;
}
const signs = s => { const f = (s.full || '').toLowerCase(), L = [['swimming', 'a tail'], ['sensing', 'a red spot for its sensor'], ['light-catching', 'a purple rim for its light-catching pigment'], ['photosynth', 'green specks for photosynthesis'], ['virus-proof', 'dark bars for its virus memory'], ['mat-forming', 'threads that hold it to the floor'], ['clustering', 'several cells stuck together'], ['walled', 'a pale outer wall'], ['predator', 'barbs for hunting']].filter(x => f.indexOf(x[0]) >= 0).map(x => x[1]);
  return L.length ? 'The drawing shows ' + (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]) + '.' : ''; };
const sw = s => `<span class="sw" style="background:hsl(${s.hue},55%,58%)"></span>`;
const spLink = (s, opt) => `<a href="${opt.base}species/${s.slug}/"><i>${esc(s.sp)}</i></a>`;

const when = d => { if (!d) return 'now'; const m = String(d).match(/^(\d{4})-(\d\d)-(\d\d)$/); return m ? ['January','February','March','April','May','June','July','August','September','October','November','December'][+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : String(d); };
// on the preview, engine pages and Pond 7's save are read from the preview's own copies
const P7 = 'pond7-lastday.evo';
const openUrl = (A, opt, u = A.open) => !u || !opt.test || !/^\/v3\.[12]\//.test(u) ? u : '/preview' + u.replace('/live/pond7-', '/preview/live/pond7-');
const fileUrl = (A, opt) => { const f = A.finalFile || A.file; return (opt.test && f === P7 ? '/preview/live/' : '/live/') + f; };
// the box at the top of an ended pond: its seed, engine and how to open, download or regrow it
function archiveBox(A, opt) {
  const op = openUrl(A, opt);
  return `<div class="card" style="border-left-color:#f2c14e"><h3>Archive</h3><table>
<tr><td>Seed</td><td><b>${esc(A.seed)}</b></td></tr><tr><td>Engine</td><td>${esc(A.engine)}</td></tr>
<tr><td>Ran</td><td>${esc(when(A.started))} – ${esc(when(A.ended))}${A.hw && A.hw.cpu ? ' on one PC (' + esc(A.hw.cpu) + ', ' + esc(A.hw.threads) + ' threads)' : ''}</td></tr>
<tr><td>${A.died ? 'Last full day' : 'Final day'}</td><td>year ${esc(A.year)}, day ${esc(A.day)} · ${num(A.pop)} colonies · ${num(A.strains)} strains${A.species != null ? ' · ' + esc(A.species) + ' species' : ''}</td></tr>${A.died ? '<tr><td>Last colony died</td><td>' + esc(A.died) + '</td></tr>' : ''}</table>
<p style="margin:12px 0 4px">${op ? `<a class="btn" href="${op}">${esc(A.openLabel || 'Open its final day')}</a> ` : ''}<a href="${esc(fileUrl(A, opt))}" download style="margin-left:10px">Download ${A.died ? 'its last full day' : 'the final save'} (.evo)</a></p>
${A.openNote ? '<p class="muted" style="margin:4px 0">' + esc(A.openNote) + '</p>' : ''}${A.open2 ? '<p style="margin:12px 0 4px"><a href="' + openUrl(A, opt, A.open2) + '">' + esc(A.open2Label) + '</a><br><span class="muted">' + esc(A.open2Note) + '</span></p>' : ''}
<p class="muted">${A.open ? (A.open2 ? 'Both open' : A.openLabel ? 'Opens that day' : 'Opens the last snapshot') + ' on the engine it ran on and ' + (A.open2 ? 'play' : 'plays') + ' forward in your browser, watching only: nothing is saved and the archive never changes. ' : ''}${A.recreate ? esc(A.recreate) : ''}</p></div>`;
}
// /ponds/: every official pond, newest first
export function pastPonds(list, current, opt) {
  let b = `<h1>Past ponds</h1><p class="lead">A new official pond starts when the simulation takes a big step forward or when life in the last one dies out. The old one is kept. These are all of them, with the seed each one grew from.</p>`;
  if (current) b += `<div class="card now"><a class="t" href="${opt.home}ponds/${current.n}/">${esc(current.name)}</a> <span class="muted">· ${current.pop ? 'running now · year ' + esc(current.year) + ' · ' + num(current.pop) + ' colonies' : 'life has died out; a new live pond is being prepared'} · seed ${esc(current.seed)}</span><div class="muted"><a href="${opt.home}watch/?watch">Watch it live</a> · <a href="${opt.home}ponds/${current.n}/">its story so far</a></div></div>`;
  else b += `<div class="card now"><b style="font-size:18px">The next pond</b> <span class="muted">· being prepared on an improved engine</span></div>`;
  list.slice().sort((a, b) => b.n - a.n).forEach(A => {
    b += `<div class="card"><b style="font-size:18px">${A.story ? `<a class="t" href="${opt.home}ponds/${A.n}/">${esc(A.name)}</a>` : esc(A.name)}</b> <span class="muted">· engine ${esc(A.engine)} · ${esc(when(A.started))} – ${esc(when(A.ended))}</span>
<div class="muted">Seed ${esc(A.seed)} · reached year ${esc(A.year)} ${A.pop ? 'with ' + num(A.pop) + ' colonies and ' + num(A.strains) + ' strains' : '(the water carried on after life ended)'}${A.pop && A.topSp ? ' · most common: <i>' + esc(A.topSp) + '</i>' : ''}</div>
<div class="muted">${A.story ? `<a href="${opt.home}ponds/${A.n}/">Its story</a> · ` : ''}${A.open ? `<a href="${openUrl(A, opt)}">${esc(A.openLabel || 'Open its final day')}</a> · ` : ''}<a href="${esc(fileUrl(A, opt))}" download>Download ${A.died ? 'its last full day' : 'the final save'}</a>${A.note ? '<br>' + esc(A.note) : ''}</div></div>`; });
  b += `<p class="muted">A pond's seed sets its starting world. The same seed on the same engine grows the same pond. (On engines before v3.3, a pond reopened from a save could drift slightly from one that never stopped.) Pond 7 uses Pond 6's seed on the newer engine, so the two show what that engine changed.</p>`;
  return page({ title: 'Past ponds — Primordial Pond', desc: 'Every official pond of Primordial Pond, an open-ended evolution simulation: the seed each one grew from, how far it got, and its final save.', canon: opt.canon, pond: 'Past ponds', body: b }, Object.assign({}, opt, { base: opt.home + 'ponds/' }));
}
// a pond that died out: its record stops at the last colony, not at the empty water's clock, and nothing is listed as alive
function ended(D, A) {
  const m = String(A.died).match(/year (\d+), day (\d+)/); if (!m) return D;
  const t = (m[1] - 1) * YEAR + m[2] * DAY, left = D.species.filter(s => s.alive).map(s => s.slug);
  return Object.assign({}, D, { t, year: +m[1], pop: 0, lastLeft: left, species: D.species.map(s => Object.assign({}, s, { alive: false, n: 0, last: Math.min(s.alive ? t : s.last, t) })),
    eras: D.eras.map(e => Object.assign({}, e, { tTo: Math.min(e.tTo, t), died: e.current ? e.died.concat(left.filter(k => e.died.indexOf(k) < 0)) : e.died })) });
}
function overview(D, opt) {
  const live = D.species.filter(s => s.alive).sort((a, b) => b.n - a.n), all = D.species.slice().sort((a, b) => b.first - a.first);
  const cur = D.eras[D.eras.length - 1];
  const A = opt.archive;   // set when this pond has ended and is kept as an archive
  let b = A ? `<h1>${esc(D.name)}: the full story</h1>
<p class="lead">${esc(D.name)} began with a single simple microbe and ran from ${esc(when(A.started))} to ${esc(when(A.ended))} on engine ${esc(A.engine)}; ${num(D.species.length)} species appeared in all. It has ended and is kept here as an archive.${A.note ? ' ' + esc(A.note) : ''}</p>
${archiveBox(A, opt)}${A.postmortem ? '<section><h2>What happened</h2>' + A.postmortem.map(x => '<h3>' + esc(x[0]) + '</h3><p>' + esc(x[1]) + '</p>').join('') + '</section>' : ''}` : `<h1>${esc(D.name)}: the story so far</h1>
<p class="lead">${esc(D.name)} began with a single simple microbe. ${D.pop ? `It is now in year ${D.year}, with ${num(D.pop)} colonies and ${live.length} common species alive; ${num(D.species.length)} have appeared in all. Everything here comes from the pond's own records and updates as it runs.` : `<b>Life in this pond has died out.</b> ${num(D.species.length)} species appeared before the last colony died; the water, vents and weather carry on with nothing alive. A new live pond is being prepared, and this one will be kept under Past ponds.`}</p>
<p><a class="btn" href="${opt.home}watch/?watch">Watch it live</a>${opt.pastPonds ? ` <a href="${opt.home}ponds/" style="margin-left:12px">Past ponds</a>` : ''}</p>`;
  b += `
<div class="facts"><div><b>${D.year}</b><span>${D.lastLeft ? 'Died out (year)' : 'Year'}</span></div><div><b>${num(D.pop)}</b><span>Colonies</span></div><div><b>${live.length}</b><span>Common species alive</span></div><div><b>${num(D.species.length)}</b><span>Common species ever</span></div></div>
${chart(D, D.eras)}<p class="muted">Common species alive over time. Common means it reached at least 8 colonies; the pond itself also lists rarer ones. Dashed lines mark the start of each era.</p>
<section><h2>Eras, newest first</h2><p class="muted">A new era begins when a new way of living spreads to more than half of all colonies. These are the same eras as in the History panel${A ? '' : ' of the live pond'}.</p>`;
  D.eras.slice().reverse().forEach(e => {
    b += `<div class="card${e.current ? ' now' : ''}"><a class="t" href="${opt.base}eras/${e.n}/">${esc(e.name)}</a><div class="muted">${e.current ? 'Since year ' + fy(e.t) + (A ? ' — the last era' : ' — the current era') : yrs(e.t, e.tTo)} · ${e.born.length} new species · ${e.died.length} died out</div></div>`; });
  if (D.lastLeft) {
    const end = all.slice().sort((x, y) => y.last - x.last).slice(0, 8);
    b += '</section><section><h2>The last species to die out</h2><table><tr><th>Species</th><th class="hide">How it lives</th><th class="r">Most colonies</th><th class="r">Lived</th></tr>' + end.map(s => `<tr><td>${sw(s)}${spLink(s, opt)}</td><td class="hide">${esc(s.desc)}</td><td class="r">${num(s.peak)}</td><td class="r">${yrs(s.first, s.last)}</td></tr>`).join('') + '</table>';
  } else {
  b += `</section><section><h2>${A ? 'Species alive at the end' : 'Species alive now'}</h2><table><tr><th>Species</th><th class="hide">How it lives</th><th class="r">Colonies</th><th class="r">Since</th></tr>`;
  live.forEach(s => { b += `<tr><td><span style="display:flex;align-items:center;gap:10px">${creature(s, 58)}<span>${spLink(s, opt)}</span></span></td><td class="hide">${esc(s.desc)}</td><td class="r">${num(s.n)}</td><td class="r">year ${fy(s.first)}</td></tr>`; });
  b += '</table>'; }
  b += `</section><section><h2>${A ? 'Every species' : 'Every species so far'} (${num(all.length)})</h2><p class="muted">Newest first. Each name is permanent: the first word says how it lives, the second its most unusual trait.</p><ul class="plain cols">`;
  all.forEach(s => { b += `<li style="display:flex;gap:10px;align-items:center">${creature(s, 52)}<span>${spLink(s, opt)}<small>${esc(s.desc)} · ${s.alive ? 'alive, since year ' + fy(s.first) : yrs(s.first, s.last)}</small></span></li>`; });
  b += '</ul></section>';
  return page({ title: D.name + (A ? ': the full story' : ': the story so far') + ' — Primordial Pond', desc: `${D.name} of Primordial Pond, an open-ended evolution simulation: ${D.eras.length} eras and ${D.species.length} species so far, from a single microbe to year ${D.year}${cur ? ', now in ' + cur.name.toLowerCase() : ''}.`,
    canon: opt.canon, pond: D.name, body: b, asOf: 'year ' + D.year }, opt);
}

function eraPage(D, e, opt) {
  const S = Object.fromEntries(D.species.map(s => [s.slug, s])), prev = D.eras[e.n - 2], next = D.eras[e.n];
  const ms = D.moments.filter(m => m.t >= e.t && m.t < e.tTo && !/^Mass die-off/.test(m.title));
  let b = `<h1>${esc(e.name)}</h1><p class="lead">${e.current ? (opt.archive ? 'The last era of ' : 'The current era of ') + esc(D.name) + (opt.archive ? ', ' + yrs(e.t, e.tTo) : ', since year ' + fy(e.t)) + '.' : 'Era ' + e.n + ' of ' + esc(D.name) + ', ' + yrs(e.t, e.tTo) + '.'}</p>
${chart(D, D.eras, [e.t, e.tTo])}<p class="muted">The shaded band is this era.</p><section><h2>How it began</h2>${e.events.length ? '<ul class="list">' + e.events.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '<p>The pond starts with one simple microbe at the vent. This era lasts until the first new way of living spreads to more than half of all colonies.</p>'}
${(e.led || []).length ? '<p>Led by ' + e.led.map(k => S[k] ? spLink(S[k], opt) + ' (' + esc(S[k].desc) + ')' : '').filter(Boolean).join(', ') + '.</p>' : ''}</section><section><h2>New species (${e.born.length})</h2>`;
  if (e.born.length) { b += '<ul class="plain cols">'; e.born.forEach(k => { const s = S[k]; if (s) b += `<li style="display:flex;gap:10px;align-items:center">${creature(s, 52)}<span>${spLink(s, opt)}<small>${esc(s.desc)}${s.from ? ' · evolved from ' + esc(s.from) : ''}</small></span></li>`; }); b += '</ul>'; } else b += '<p class="muted">None.</p>';
  b += `</section><section><h2>Died out (${e.died.length})</h2>`;
  if (e.died.length) { b += '<ul class="plain cols">'; e.died.forEach(k => { const s = S[k]; if (s) b += `<li style="display:flex;gap:10px;align-items:center">${creature(s, 52)}<span>${spLink(s, opt)}<small>${esc(s.desc)} · ${yrs(s.first, s.last)}</small></span></li>`; }); b += '</ul>'; } else b += '<p class="muted">None.</p>';
  b += `</section><section><h2>Moments (${ms.length})</h2>`;
  if (ms.length) { b += '<ul class="plain">'; ms.slice().reverse().slice(0, 40).forEach(m => { b += `<li>${esc(m.title)}<small>${dd(m.t).replace(/^y/, 'Y')}</small></li>`; }); b += '</ul>' + (ms.length > 40 ? '<p class="muted">The 40 most recent are shown. All of them are listed in the pond under History.</p>' : ''); } else b += '<p class="muted">None recorded.</p>';
  b += `</section><div class="pn"><span>${prev ? '← <a href="' + opt.base + 'eras/' + prev.n + '/">' + esc(prev.name) + '</a>' : ''}</span><span>${next ? '<a href="' + opt.base + 'eras/' + next.n + '/">' + esc(next.name) + '</a> →' : ''}</span></div>`;
  return page({ title: e.name + ' — ' + D.name + ' — Primordial Pond', desc: `${e.name}: ${e.current ? (opt.archive ? 'the last era' : 'the current era') : 'era ' + e.n} of ${D.name} in Primordial Pond, an evolution simulation. ${e.born.length} new species appeared and ${e.died.length} died out.`,
    canon: opt.canon, pond: D.name, crumb: `<a href="${opt.base}">${esc(D.name)}</a> › Eras`, body: b, asOf: 'year ' + D.year }, opt);
}

function speciesPage(D, s, opt) {
  const S = Object.fromEntries(D.species.map(x => [x.sp, x])), par = s.from && S[s.from], kids = D.species.filter(x => x.from === s.sp).sort((a, b) => a.first - b.first);
  const era = D.eras.filter(e => e.t <= s.first).pop(), share = D.pop ? Math.round(1000 * s.n / D.pop) / 10 : 0;
  const ms = D.moments.filter(m => m.title.indexOf(s.sp) >= 0 && (m.title.charAt(m.title.indexOf(s.sp) + s.sp.length) || ' ').match(/[^A-Za-z]/));
  let b = `<div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap"><h1 style="flex:1 1 300px"><i>${esc(s.sp)}</i></h1>${creature(s, 200)}</div><p class="lead">${esc(s.desc.charAt(0).toUpperCase() + s.desc.slice(1))}. ${s.alive ? 'Alive in ' + esc(D.name) + ' since year ' + fy(s.first) + ', with ' + num(s.n) + ' colonies now (' + (share < 0.1 ? 'under 0.1' : share) + '% of the pond).' : 'Lived in ' + esc(D.name) + ' in ' + yrs(s.first, s.last) + ', then died out.'}</p>
<div class="facts"><div><b>${fy(s.first)}</b><span>First seen (year)</span></div><div><b>${s.alive ? 'Alive' : fy(s.last)}</b><span>${s.alive ? 'Status' : 'Died out (year)'}</span></div><div><b>${num(s.peak)}</b><span>Most colonies</span></div><div><b>${num(s.strains)}</b><span>Strains${s.alive ? ' now' : ''}</span></div></div>
<section><h2>How it lives</h2>${s.role ? '<p><b>Measured:</b> it ' + esc(s.role.replace(', makes ', ' and makes ').replace(', gives off ', ' and gives off ')) + '. ' + esc(PLAIN.nameNote(s.sp, s.desc)) + '</p>' : ''}<p><b>What its genes allow:</b> ${esc(low(s.full))}.</p>${s.rx.length ? '<p class="muted">Reactions it can run: ' + s.rx.map(esc).join('; ') + '.</p>' : ''}<p class="muted">${signs(s)}</p>
<p class="muted">Abilities come from the proteins its genes make; the name's first word usually says how it lives, the second its most unusual trait. A name never changes once it is given.</p></section>
<section><h2>Family</h2><p>${par ? 'Evolved from ' + spLink(par, opt) + ' (' + esc(par.desc) + ').' : s.from ? 'Evolved from ' + esc(s.from) + '.' : 'One of the first species, with no named ancestor.'}${era ? ' It appeared during <a href="' + opt.base + 'eras/' + era.n + '/">' + esc(era.name.charAt(0).toLowerCase() + era.name.slice(1)) + '</a>.' : ''}</p>`;
  if (kids.length) { b += `<h3>Species that evolved from it (${kids.length})</h3><ul class="plain cols">`; kids.forEach(k => { b += `<li>${spLink(k, opt)}<small>${esc(k.desc)} · ${k.alive ? 'alive' : yrs(k.first, k.last)}</small></li>`; }); b += '</ul>'; }
  b += '</section>';
  if (ms.length) { b += `<section><h2>Moments (${ms.length})</h2><ul class="plain">`; ms.slice().reverse().slice(0, 20).forEach(m => { b += `<li>${esc(m.title)}<small>${dd(m.t).replace(/^y/, 'Y')}</small></li>`; }); b += '</ul></section>'; }
  return page({ title: s.sp + ' — ' + s.desc + ' — Primordial Pond', desc: `${s.sp}, ${s.desc}: a species that evolved on its own in ${D.name} of Primordial Pond, an evolution simulation. ${s.alive ? 'Alive since year ' + fy(s.first) + '.' : 'Lived ' + yrs(s.first, s.last) + '.'}`,
    canon: opt.canon, pond: D.name, crumb: `<a href="${opt.base}">${esc(D.name)}</a> › Species`, body: b, asOf: 'year ' + D.year }, opt);
}

// parts: path pieces after /ponds/N/  →  { status, html } or null when the address names nothing
export function render(D, parts, opt) {
  D = Object.assign({}, D, { eras: D.eras.map(e => Object.assign({}, e, { name: PLAIN.era(e.name, e.events), events: (e.events || []).map(PLAIN.msg) })), moments: D.moments.map(m => Object.assign({}, m, { title: PLAIN.msg(m.title) })),
    species: D.species.map(s => Object.assign({}, s, { desc: PLAIN.diet(s.desc, s.role), full: PLAIN.us(s.full || '') })) });
  if (opt.archive && opt.archive.died) D = ended(D, opt.archive);
  const p = parts.filter(Boolean);
  if (!p.length) return { status: 200, html: overview(D, opt) };
  if (p[0] === 'eras' && p.length === 2) { const e = D.eras[+p[1] - 1]; if (e && String(e.n) === p[1]) return { status: 200, html: eraPage(D, e, opt) }; }
  if (p[0] === 'species' && p.length === 2) { const s = D.species.find(x => x.slug === p[1]); if (s) return { status: 200, html: speciesPage(D, s, opt) }; }
  return null;
}
// every address the pages have, for a sitemap
export function addresses(D, base) {
  return [base].concat(D.eras.map(e => base + 'eras/' + e.n + '/'), D.species.map(s => base + 'species/' + s.slug + '/'));
}
