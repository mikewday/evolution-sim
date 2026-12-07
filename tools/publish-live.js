// Publish a save as the public "live pond": node tools/publish-live.js <save.evo> [name]
// Checks the save loads cleanly, copies it to live/pond2.evo and writes live/live.json.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const E = require(path.join(__dirname, '..', 'sim.js'));
const src = process.argv[2], name = process.argv[3] || 'Pond 2';
if (!src) { console.error('usage: node tools/publish-live.js <save.evo> [name]'); process.exit(2); }
const raw = fs.readFileSync(src);
let buf = raw; if (raw[0] === 0x1f && raw[1] === 0x8b) buf = zlib.gunzipSync(raw);
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const S = E.deserialize(ab);                 // throws if the file is damaged or half-written
const chk = E.check(S);
if (!chk.ok) { console.error('ledger check failed — not publishing'); process.exit(1); }
const h = E.readHeader(ab).head, dayN = Math.floor(S.t / E.DAY);
const strains = Object.keys(S.geno).filter(id => S.geno[id].n > 0).length;
const outDir = path.join(__dirname, '..', 'live'); fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'pond2.evo'), raw);
const info = { name: name, file: 'pond2.evo', seed: S.seed, saved: h.saved, published: Date.now(), t: S.t,
  year: Math.floor(dayN / E.YEAR_DAYS) + 1, day: dayN % E.YEAR_DAYS + 1, pop: S.agents.length, strains: strains, fp: E.fingerprint(S) };
fs.writeFileSync(path.join(outDir, 'live.json'), JSON.stringify(info, null, 1) + '\n');
console.log(JSON.stringify(info));
