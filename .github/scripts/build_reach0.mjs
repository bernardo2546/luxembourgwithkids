// Pre-computes the car reach grid for the default start point (Luxembourg-Gare), so a first visit shows the blue
// "reachable by car" area and car times without downloading the whole road network (data/roads.bin.gz, ~1.5 MB).
// The visitor's browser still loads the roads and computes its own grid as soon as the home pin moves.
// Runs site/reach-worker.js unchanged in Node and writes site/data/reach0.bin.gz:
//   'LWR1', float64 lat, lon, x0, y0, dx, dy, uint16 W, H, then W*H one-byte codes (row by row, each stored as the
//   difference to the previous code, mod 256), gzipped. Code c: c<=200 -> c/2 minutes; c<255 -> 100+(c-200)*2; 255 -> 999 (off the road data).
// Usage: node .github/scripts/build_reach0.mjs site
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const site = process.argv[2] || 'site';
const LAT = 49.6000, LON = 6.1340;  // ORIGINS[0] in app.js: keep the two in step
const src = fs.readFileSync(path.join(site, 'reach-worker.js'), 'utf8');
const roads = fs.readFileSync(path.join(site, 'data/roads.bin.gz'));
let out = null;
const onmsg = new Function('postMessage', 'fetch', src + '\n;return onmessage;')(m => { out = m }, async () => new Response(roads));
await onmsg({data: {id: 1, lat: LAT, lon: LON, url: 'roads'}});
if (!out || out.error) { console.error('reach0:', out && out.error); process.exit(1) }
const {grid: g, W, H, x0, y0, dx, dy} = out;
const codes = new Uint8Array(W * H);
for (let i = 0; i < g.length; i++) { const v = g[i]; codes[i] = v >= 999 ? 255 : v <= 100 ? Math.round(v * 2) : Math.min(254, 200 + Math.round((v - 100) / 2)) }
const body = new Uint8Array(codes.length);
for (let i = 0; i < codes.length; i++) body[i] = (codes[i] - (i ? codes[i - 1] : 0)) & 255;
const head = Buffer.alloc(56); head.write('LWR1', 0, 'latin1');
[LAT, LON, x0, y0, dx, dy].forEach((v, i) => head.writeDoubleLE(v, 4 + 8 * i)); head.writeUInt16LE(W, 52); head.writeUInt16LE(H, 54);
const gz = zlib.gzipSync(Buffer.concat([head, Buffer.from(body)]), {level: 9});
fs.writeFileSync(path.join(site, 'data/reach0.bin.gz'), gz);
console.log('reach0.bin.gz', gz.length, 'bytes,', W + 'x' + H);
