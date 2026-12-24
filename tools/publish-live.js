// Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic). No license is granted; see LICENSE at https://github.com/mikewday/evolution-sim
// Publish a save as a public "live pond": node tools/publish-live.js <save.evo> [name] [slug] [--moments <dir>]
// --moments <dir>: a folder holding that pond's moments.json and (some of) its .evoclip files. Writes live/<slug>-moments.json
// (every moment of this world, as text) and keeps playable clips for only the newest KEEP_CLIPS in live/<slug>-clips/.
// Pond 2 (default, v1 engine): checks the save, copies it to live/pond2.evo and writes live/live.json.
// Pond 3 (slug "pond3", v2 engine): copies it to live/pond3.evo and writes live/pond3.json.
// Accepted one-off ledger offsets in live/ledger-rebase.json (per seed, from a given step on) are
// added to the save's baseline before the check, and written into the published copy's header.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const argv = process.argv.slice(2), mi = argv.indexOf('--moments'), momDir = mi >= 0 ? argv.splice(mi, 2)[1] : null, KEEP_CLIPS = 8;
const src = argv[0], name = argv[1] || 'Pond 2', slug = argv[2] || 'pond2';
const ENGINE = { pond2: 'v1', pond5: 'v2.4', pond6: 'v3.1', pond7: 'v3.2' };   // older ponds are read by the engine they were made with   // older ponds are read by the engine they were made with
const E = require(path.join(__dirname, '..', ENGINE[slug] || '.', 'sim.js'));
const infoFile = slug === 'pond2' ? 'live.json' : slug + '.json';
if (!src) { console.error('usage: node tools/publish-live.js <save.evo> [name]'); process.exit(2); }
const raw = fs.readFileSync(src);
let buf = raw; if (raw[0] === 0x1f && raw[1] === 0x8b) buf = zlib.gunzipSync(raw);
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const S = E.deserialize(ab);                 // throws if the file is damaged or half-written
const outDir = path.join(__dirname, '..', 'live');
let rebase = null;
try { rebase = JSON.parse(fs.readFileSync(path.join(outDir, 'ledger-rebase.json'), 'utf8'))[S.seed] || null; } catch (e) {}
if (rebase && S.step < rebase.fromStep) rebase = null;
if (rebase) for (const e in rebase.el) S.base.el[e] += rebase.el[e];
const chk = E.check(S);
if (!chk.ok) { console.error('ledger check failed — not publishing ' + JSON.stringify(chk)); process.exit(1); }
const r = E.readHeader(ab), h = r.head, dayN = Math.floor(S.t / E.DAY);
let out = raw;
if (rebase) { // same save, with only the header's baseline moved
  h.base = S.base;
  const js = new TextEncoder().encode(JSON.stringify(h)), hdr = 8 + js.length, pad = (8 - hdr % 8) % 8;
  const body = new Uint8Array(ab, r.off), o = new Uint8Array(hdr + pad + body.length), dv = new DataView(o.buffer);
  o.set([69, 86, 79, 49], 0); dv.setUint32(4, js.length, true); o.set(js, 8); o.set(body, hdr + pad);
  const back = E.deserialize(o.buffer);      // the rewritten copy must load and balance
  if (!E.check(back).ok || E.fingerprint(back) !== E.fingerprint(S)) { console.error('rebased copy failed its own check — not publishing'); process.exit(1); }
  out = zlib.gzipSync(Buffer.from(o.buffer));
}
const strains = Object.keys(S.geno).filter(id => S.geno[id].n > 0).length;
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, slug + '.evo'), out);
const info = { name: name, file: slug + '.evo', seed: S.seed, saved: h.saved, published: Date.now(), t: S.t,
  year: Math.floor(dayN / E.YEAR_DAYS) + 1, day: dayN % E.YEAR_DAYS + 1, pop: S.agents.length, strains: strains, fp: E.fingerprint(S) };
// for the home page: how many species are alive, the biggest one, and the era the pond is in (named after its latest takeover)
try {
  const live = Object.values(S.forms || {}).filter(f => !f.extinct && f.n > 0); info.species = live.length;
  const top = live.filter(f => f.sp).sort((a, b) => b.n - a.n)[0]; if (top) { info.topSp = top.sp; info.topSpd = top.spd || null; info.topRole = top.role || null; info.topShare = Math.round(100 * top.n / Math.max(1, S.agents.length)); }
  let tk = (S.events || []).filter(e => / take over/.test(e.msg)).map(e => ({ t: e.t, msg: e.msg }));
  if (!tk.length && momDir) { try { const ml = JSON.parse(fs.readFileSync(path.join(momDir, 'moments.json'), 'utf8')); tk = ml.filter(m => m && m.seed === S.seed && / take over/.test(m.title || '')).map(m => ({ t: m.tEvent, msg: m.title })).sort((a, b) => a.t - b.t); } catch (err) {} }   // older takeovers have left the event log but are kept as moments
  if (tk.length) { const e = tk[tk.length - 1], s0 = e.msg.split(' take over')[0];
    let nm = s0.toLowerCase(); if (/^Cells running/.test(s0)) { const lr = s0.replace('Cells running ', '').split('→'); nm = /(^|[^C])O₂/.test(lr[1] || '') ? 'oxygen-making cells' : /CH₄/.test(lr[1] || '') ? 'methane-making cells' : /CH₄/.test(lr[0]) ? 'cells living on methane' : 'a new metabolism'; }
    else { const w = nm.split(', '); if (w.length > 2) nm = w[w.length - 1].replace(/^.* (\S+ \S+)$/, '$1'); }
    info.era = 'The age of ' + nm; info.eraSince = Math.floor(e.t / E.YEAR) + 1; }
} catch (err) { console.error('home-page details skipped: ' + err.message); }
// for the pond screen and home page: how fast this computer runs the pond, and what it is
try { // pond years per real hour, against the copy of the pointer in the repository (a few hours old)
  const prev = JSON.parse(fs.readFileSync(path.join(outDir, infoFile), 'utf8')), hrs = (h.saved - prev.saved) / 3600000;
  if (prev.seed === S.seed && hrs >= 1 && hrs <= 48 && S.t > prev.t) { info.rate = Math.round(100 * (S.t - prev.t) / E.YEAR / hrs) / 100; info.rateHours = Math.round(hrs * 10) / 10; }
  else if (prev.seed === S.seed && prev.rate) { info.rate = prev.rate; info.rateHours = prev.rateHours; }
} catch (err) {}
try { const os = require('os'), c = os.cpus();
  info.hw = { cpu: (c[0] && c[0].model || '').replace(/\((R|TM)\)/g, '').replace(/ CPU| @.*$|\s+\d+-Core Processor/g, '').replace(/\s+/g, ' ').trim(), threads: c.length, ramGB: Math.round(os.totalmem() / 1073741824) };
} catch (err) {}
fs.writeFileSync(path.join(outDir, infoFile), JSON.stringify(info, null, 1) + '\n');
console.log(JSON.stringify(info));
if (momDir) publishMoments(); // after the save itself is written: a problem with moments never stops the pond being published
if (E.formsGallery) { // the pond's story for the public pages at /ponds/N/ (eras, species, moments); a problem here never stops publishing
  try { let ml = []; if (momDir) { try { ml = JSON.parse(fs.readFileSync(path.join(momDir, 'moments.json'), 'utf8')); } catch (err) {} }
    const st = require('./pond-story.js').build(E, S, { name: name, slug: slug, published: info.published }, ml);
    fs.writeFileSync(path.join(outDir, slug + '-story.json'), JSON.stringify(st) + '\n');
    console.log('story: ' + st.eras.length + ' eras, ' + st.species.length + ' species, ' + st.moments.length + ' moments');
  } catch (err) { console.error('story skipped: ' + err.message); }
}
function publishMoments() {
  let list;
  try { list = JSON.parse(fs.readFileSync(path.join(momDir, 'moments.json'), 'utf8')); } catch (e) { console.error('moments: no readable moments.json in ' + momDir + ' — skipped'); return; }
  list = list.filter(m => m && m.seed === S.seed && typeof m.file === 'string' && /^[\w.-]+\.evoclip$/.test(m.file) && m.tEvent <= S.t + 1)
    .sort((a, b) => a.tEvent - b.tEvent);
  const clipDir = path.join(outDir, slug + '-clips'); fs.mkdirSync(clipDir, { recursive: true });
  const keep = new Set(list.slice(-KEEP_CLIPS).map(m => m.file)), out = [];
  for (const m of list) {
    const e = Object.assign({}, m); delete e.clip;
    if (keep.has(m.file)) {
      const dst = path.join(clipDir, m.file), from = path.join(momDir, m.file);
      try { const b = fs.readFileSync(from); if (b[0] === 69 && b[3] === 67) fs.writeFileSync(dst, b); } catch (err) {}
      if (fs.existsSync(dst)) e.clip = slug + '-clips/' + m.file;
    }
    out.push(e);
  }
  for (const f of fs.readdirSync(clipDir)) if (!keep.has(f)) fs.unlinkSync(path.join(clipDir, f));   // only the newest few stay playable
  fs.writeFileSync(path.join(outDir, slug + '-moments.json'), JSON.stringify({ seed: S.seed, published: Date.now(), moments: out }) + '\n');
  console.log('moments: ' + out.length + ' listed, ' + out.filter(m => m.clip).length + ' playable');
}
