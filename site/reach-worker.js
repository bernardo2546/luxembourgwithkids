// Luxembourg with kids: driving-time worker.
// Loads the road network (data/roads.bin.gz, built from OpenStreetMap via Overture Maps see tools/roads/README.md),
// runs Dijkstra from the home pin and returns a grid of driving minutes (~250 m cells) that the page turns into the
// "reachable by car" area and uses for each pin's car time. Speeds come from road speed limits (or the usual default for
// that road type) and there is no traffic, so times are estimates. Everything runs in the visitor's browser: no API, no key.
let G = null, loading = null;
const GRID = {x0: 5.0, y0: 49.05, dx: 0.0035, dy: 0.00225, W: 644, H: 690};
const OFF_KMH = 5;  // the last bit off the road network (car park, path, field) is at walking pace

async function load(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('roads ' + res.status);
  let buf = new Uint8Array(await res.arrayBuffer());
  if (buf[0] === 0x1f && buf[1] === 0x8b) {  // gzip, unless the server already unpacked it
    buf = new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  }
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (String.fromCharCode(buf[0], buf[1], buf[2], buf[3]) !== 'LWK2') throw new Error('bad roads file');
  const n = dv.getUint32(4, true), e = dv.getUint32(8, true), Q = dv.getFloat32(12, true);
  let p = 16;
  const vu = () => { let v = 0, s = 1, b; do { b = buf[p++]; v += (b & 127) * s; s *= 128 } while (b & 128); return v };
  const vz = () => { const v = vu(); return v % 2 ? -(v + 1) / 2 : v / 2 };
  const X = new Float64Array(n), Y = new Float64Array(n), A = new Uint32Array(e), B = new Uint32Array(e), T = new Uint16Array(e);
  let acc = 0; for (let i = 0; i < n; i++) { acc += vz(); X[i] = acc / Q }
  acc = 0; for (let i = 0; i < n; i++) { acc += vz(); Y[i] = acc / Q }
  acc = 0; for (let i = 0; i < e; i++) { acc += vu(); A[i] = acc }
  for (let i = 0; i < e; i++) B[i] = A[i] + vz();
  for (let i = 0; i < e; i++) T[i] = vu();
  const F = buf.subarray(p, p + e);
  // adjacency (CSR): a->b always, b->a unless one-way
  const deg = new Uint32Array(n + 1);
  for (let i = 0; i < e; i++) { deg[A[i] + 1]++; if (!(F[i] & 1)) deg[B[i] + 1]++ }
  for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
  const to = new Uint32Array(deg[n]), w = new Uint16Array(deg[n]), fill = deg.slice(0, n);
  const local = new Uint8Array(n);  // node touches a road you can stop on (not motorway)
  for (let i = 0; i < e; i++) {
    let k = fill[A[i]]++; to[k] = B[i]; w[k] = T[i];
    if (!(F[i] & 1)) { k = fill[B[i]]++; to[k] = A[i]; w[k] = T[i] }
    if (!(F[i] & 2)) local[A[i]] = local[B[i]] = 1;
  }
  G = {n, e, X, Y, A, B, T, F, off: deg, to, w, local};
}

function dijkstra(lat, lon) {
  const {n, X, Y, off, to, w, local} = G, D = new Float64Array(n).fill(Infinity);
  const kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 110570;
  // heap of (time, node), duplicates allowed
  let hk = new Float64Array(1 << 16), hv = new Uint32Array(1 << 16), hn = 0;
  const push = (k, v) => {
    if (hn === hk.length) { const k2 = new Float64Array(hn * 2), v2 = new Uint32Array(hn * 2); k2.set(hk); v2.set(hv); hk = k2; hv = v2 }
    let i = hn++; while (i) { const pa = (i - 1) >> 1; if (hk[pa] <= k) break; hk[i] = hk[pa]; hv[i] = hv[pa]; i = pa } hk[i] = k; hv[i] = v;
  };
  const pop = () => {
    const k = hk[--hn], v = hv[hn]; let i = 0;
    for (;;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c }
    hk[i] = k; hv[i] = v;
  };
  // start: the nearby streets within 400 m (or the nearest one), reached at walking-to-the-car pace
  let best = -1, bd = Infinity; const seeds = [];
  for (let i = 0; i < n; i++) {
    if (!local[i]) continue;
    const dx = (X[i] - lon) * kx, dy = (Y[i] - lat) * ky; if (Math.abs(dx) > 3000 || Math.abs(dy) > 3000) continue;
    const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = i } if (d < 400) seeds.push([i, d]);
  }
  if (best < 0) return D;
  if (!seeds.length) seeds.push([best, bd]);
  for (const [i, d] of seeds) { const t = d / (OFF_KMH / 3.6) * 10; if (t < D[i]) { D[i] = t; push(t, i) } }
  while (hn) {
    const k = hk[0], u = hv[0]; pop();
    if (k > D[u]) continue;
    for (let j = off[u]; j < off[u + 1]; j++) { const v = to[j], nd = k + w[j]; if (nd < D[v]) { D[v] = nd; push(nd, v) } }
  }
  return D;  // tenths of a second
}

function grid(D) {
  const {e, X, Y, A, B, T, F} = G, {x0, y0, dx, dy, W, H} = GRID;
  const g = new Float32Array(W * H).fill(Infinity);
  for (let i = 0; i < e; i++) {
    if (F[i] & 2) continue;  // motorways: you can only get off at exits, so they don't make the land beside them reachable
    const a = A[i], b = B[i], ta = D[a], tb = (F[i] & 1) ? Infinity : D[b];
    if (ta === Infinity && tb === Infinity) continue;
    const ax = (X[a] - x0) / dx, ay = (Y[a] - y0) / dy, bx = (X[b] - x0) / dx, by = (Y[b] - y0) / dy, wt = T[i];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps, gx = Math.round(ax + (bx - ax) * f), gy = Math.round(ay + (by - ay) * f);
      if (gx < 0 || gy < 0 || gx >= W || gy >= H) continue;
      const t = Math.min(ta + f * wt, tb + (1 - f) * wt) / 600, k = gy * W + gx;
      if (t < g[k]) g[k] = t;
    }
  }
  // spread off the roads (car parks, paths, fields) at walking pace: two-pass chamfer distance transform
  const kx = dx * 111320 * Math.cos(49.6 * Math.PI / 180), ky = dy * 110570, sp = OFF_KMH * 1000 / 60;
  const co = kx / sp, cr = ky / sp, cd = Math.hypot(kx, ky) / sp;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x; let v = g[k];
    if (x > 0) v = Math.min(v, g[k - 1] + co);
    if (y > 0) { v = Math.min(v, g[k - W] + cr); if (x > 0) v = Math.min(v, g[k - W - 1] + cd); if (x < W - 1) v = Math.min(v, g[k - W + 1] + cd) }
    g[k] = v;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const k = y * W + x; let v = g[k];
    if (x < W - 1) v = Math.min(v, g[k + 1] + co);
    if (y < H - 1) { v = Math.min(v, g[k + W] + cr); if (x < W - 1) v = Math.min(v, g[k + W + 1] + cd); if (x > 0) v = Math.min(v, g[k + W - 1] + cd) }
    g[k] = v;
  }
  // soften the shape: four light 3x3 blurs, so the edge reads as a smooth area instead of spikes along every road
  // (pins use this same grid, so what is inside the blue area and what counts as in reach always match)
  for (let k = 0; k < g.length; k++) if (g[k] > 999) g[k] = 999;
  const h = new Float32Array(g.length);
  for (let pass = 0; pass < 4; pass++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x, l = x > 0 ? k - 1 : k, r = x < W - 1 ? k + 1 : k; h[k] = (g[l] + 2 * g[k] + g[r]) / 4 }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x, u = y > 0 ? k - W : k, d = y < H - 1 ? k + W : k; g[k] = (h[u] + 2 * h[k] + h[d]) / 4 }
  }
  return g;
}

let latest = 0;
onmessage = async ev => {
  const {id, lat, lon, url} = ev.data; latest = id;
  try {
    if (!G) { loading = loading || load(url); await loading }
    if (id !== latest) return;  // the pin moved again meanwhile
    const g = grid(dijkstra(lat, lon));
    postMessage({id, lat, lon, grid: g, ...GRID}, [g.buffer]);
  } catch (err) { postMessage({id, error: String(err)}) }
};
