// Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic).
// Upload a pond that publish-live.js has just written into live/ to the Cloudflare R2 bucket the site reads from.
// Rolling update, so a watcher never gets a pointer to a snapshot that isn't there yet:
//   1. the snapshot goes up under a new, time-stamped name (pond6-YYYYMMDD-HHMMSS.evo), plus any new clips and the moment list
//   2. only then is the pointer (pond6.json) replaced to name it
//   3. snapshots older than the previous one, and clips no longer listed, are deleted
// Usage: node tools/publish-r2.js <slug> <key file>   (the key file holds accountId, accessKeyId, secretAccessKey, bucket)
// No packages needed: requests are signed with AWS Signature V4, which R2 accepts.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), https = require('https');
const [slug, keyFile] = process.argv.slice(2);
if (!slug || !keyFile) { console.error('usage: node tools/publish-r2.js <slug> <key file>'); process.exit(2); }
const K = JSON.parse(fs.readFileSync(keyFile, 'utf8'));
for (const f of ['accountId', 'accessKeyId', 'secretAccessKey', 'bucket']) if (!K[f]) { console.error('key file is missing ' + f); process.exit(2); }
const HOST = K.accountId + '.r2.cloudflarestorage.com', LIVE = path.join(__dirname, '..', 'live');

const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const hmac = (k, s) => crypto.createHmac('sha256', k).update(s).digest();
const enc = s => encodeURIComponent(s).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
function req(method, key, body, query, type) {
  body = body || Buffer.alloc(0);
  const now = new Date(), amz = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), day = amz.slice(0, 8);
  const p = '/' + K.bucket + (key ? '/' + key.split('/').map(enc).join('/') : '');
  const q = Object.keys(query || {}).sort().map(k => enc(k) + '=' + enc(query[k])).join('&');
  const hs = { host: HOST, 'x-amz-content-sha256': sha(body), 'x-amz-date': amz };
  if (type) hs['content-type'] = type;
  const names = Object.keys(hs).sort(), signed = names.join(';');
  const creq = [method, p, q, names.map(n => n + ':' + hs[n] + '\n').join(''), signed, hs['x-amz-content-sha256']].join('\n');
  const scope = day + '/auto/s3/aws4_request', sts = ['AWS4-HMAC-SHA256', amz, scope, sha(creq)].join('\n');
  const sk = hmac(hmac(hmac(hmac('AWS4' + K.secretAccessKey, day), 'auto'), 's3'), 'aws4_request');
  hs.authorization = 'AWS4-HMAC-SHA256 Credential=' + K.accessKeyId + '/' + scope + ', SignedHeaders=' + signed + ', Signature=' + hmac(sk, sts).toString('hex');
  hs['content-length'] = body.length;
  return new Promise((ok, no) => {
    const r = https.request({ host: HOST, method, path: p + (q ? '?' + q : ''), headers: hs, timeout: 120000 }, res => {
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => { const t = Buffer.concat(ch).toString();
        res.statusCode < 300 ? ok(t) : no(new Error(method + ' ' + (key || '') + ': HTTP ' + res.statusCode + ' ' + t.slice(0, 300))); });
    });
    r.on('error', no); r.on('timeout', () => r.destroy(new Error('timed out'))); r.end(body);
  });
}
async function put(key, file, type) { for (let i = 0; i < 3; i++) { try { return await req('PUT', key, fs.readFileSync(file), null, type); } catch (e) { if (i === 2) throw e; await new Promise(r => setTimeout(r, 3000)); } } }
async function list(prefix) {
  const out = []; let token = null;
  do { const q = { 'list-type': '2', prefix }; if (token) q['continuation-token'] = token;
    const x = await req('GET', '', null, q);
    for (const m of x.matchAll(/<Key>([^<]+)<\/Key>/g)) out.push(m[1].replace(/&amp;/g, '&'));
    const t = x.match(/<NextContinuationToken>([^<]+)</); token = t ? t[1] : null;
  } while (token);
  return out;
}
(async () => {
  const info = JSON.parse(fs.readFileSync(path.join(LIVE, slug + '.json'), 'utf8'));
  const d = new Date(info.saved), p2 = x => String(x).padStart(2, '0');
  const stamp = d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + '-' + p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + p2(d.getUTCSeconds());
  const snap = slug + '-' + stamp + '.evo';
  const have = new Set(await list('live/' + slug));
  // 1. the new snapshot, clips the bucket lacks, and the moment list
  await put('live/' + snap, path.join(LIVE, slug + '.evo'), 'application/octet-stream');
  const clipDir = path.join(LIVE, slug + '-clips'), clips = fs.existsSync(clipDir) ? fs.readdirSync(clipDir) : [];
  let sent = 0; for (const c of clips) { const k = 'live/' + slug + '-clips/' + c; if (!have.has(k)) { await put(k, path.join(clipDir, c), 'application/octet-stream'); sent++; } }
  const momFile = path.join(LIVE, slug + '-moments.json'), hasMom = fs.existsSync(momFile);
  if (hasMom) await put('live/' + slug + '-moments.json', momFile, 'application/json');
  const storyFile = path.join(LIVE, slug + '-story.json');   // the pond's story for the /ponds/ pages
  if (fs.existsSync(storyFile)) { try { await put('live/' + slug + '-story.json', storyFile, 'application/json'); } catch (e) { console.error('story upload failed: ' + e.message); } }
  // 2. the pointer, now that everything it names is in place
  const ptr = Object.assign({}, info, { file: snap, moments: hasMom ? slug + '-moments.json' : null, host: 'r2' });
  const tmp = path.join(require('os').tmpdir(), slug + '-pointer.json'); fs.writeFileSync(tmp, JSON.stringify(ptr) + '\n');
  await put('live/' + slug + '.json', tmp, 'application/json');
  // 3. tidy up: keep this snapshot and the one before it (for anyone mid-download); drop clips no longer listed
  const snaps = [...have].filter(k => new RegExp('^live/' + slug + '-\\d{8}-\\d{6}\\.evo$').test(k)).concat('live/' + snap);
  const old = [...new Set(snaps)].sort().slice(0, -2);
  const keepClips = new Set(clips.map(c => 'live/' + slug + '-clips/' + c));
  const staleClips = [...have].filter(k => k.startsWith('live/' + slug + '-clips/') && !keepClips.has(k));
  for (const k of old.concat(staleClips)) { try { await req('DELETE', k); } catch (e) { console.error('could not delete ' + k + ': ' + e.message); } }
  console.log('r2: ' + snap + ' + ' + sent + ' new clip(s); removed ' + old.length + ' old snapshot(s), ' + staleClips.length + ' old clip(s)');
})().catch(e => { console.error('R2 upload failed: ' + e.message); process.exit(1); });
