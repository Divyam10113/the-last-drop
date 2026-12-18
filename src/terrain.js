// Terrain for every site: deterministic heightmaps.
// Pure math, no three.js, so the balancing script can run it in Node too.

export const N = 257;              // vertices per side
export const SIZE = 420;           // metres per side
export const HALF = SIZE / 2;
export const CELL = SIZE / (N - 1);
export const L0 = 0;               // starting water level (world y)

// Hollowmere's pit and island (other sites define their own in generateTerrain)
const CRATER = { x: -16, z: -12, r: 34, depth: 24, ramp: Math.PI / 2 - 0.45 };
const ISLAND = { x: 50, z: -38, r: 30, top: 5.4 };

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeNoise(seed) {
  const rand = mulberry32(seed);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = p[i]; p[i] = p[j]; p[j] = t;
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const gx = [1, -1, 1, -1, 1, -1, 0, 0], gy = [1, 1, -1, -1, 0, 0, 1, -1];
  const F2 = 0.5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
  return function (xin, yin) {
    const s = (xin + yin) * F2;
    const i = Math.floor(xin + s), j = Math.floor(yin + s);
    const t = (i + j) * G2;
    const x0 = xin - (i - t), y0 = yin - (j - t);
    const i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1;
    const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
    const ii = i & 255, jj = j & 255;
    let n = 0, tt, g;
    tt = 0.5 - x0 * x0 - y0 * y0;
    if (tt > 0) { g = perm[ii + perm[jj]] & 7; tt *= tt; n += tt * tt * (gx[g] * x0 + gy[g] * y0); }
    tt = 0.5 - x1 * x1 - y1 * y1;
    if (tt > 0) { g = perm[ii + i1 + perm[jj + j1]] & 7; tt *= tt; n += tt * tt * (gx[g] * x1 + gy[g] * y1); }
    tt = 0.5 - x2 * x2 - y2 * y2;
    if (tt > 0) { g = perm[ii + 1 + perm[jj + 1]] & 7; tt *= tt; n += tt * tt * (gx[g] * x2 + gy[g] * y2); }
    return 70 * n;
  };
}

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

function angDiff(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

function hollowShape(seed) {
  const noise = makeNoise(seed);
  const noiseB = makeNoise(seed + 97);
  const fbm = (x, z, oct, f, nz = noise) => {
    let a = 1, s = 0, n = 0;
    for (let o = 0; o < oct; o++) { s += a * nz(x * f, z * f); n += a; a *= 0.5; f *= 2.03; }
    return s / n;
  };
  const shoreR = (th) => 100 + 9 * Math.sin(2 * th + 0.6) + 6 * Math.sin(3 * th - 1.3)
    + 3.5 * Math.sin(5 * th + 2.2) + 4 * noiseB(Math.cos(th) * 1.4, Math.sin(th) * 1.4);
  const homeR = shoreR(Math.PI / 2);
  const home = { x: 0, z: homeR };            // design shoreline straight south of centre
  const road = { x: 26 };

  // The Hollow: a steep-walled pit with a wide floor, and a ramp trench cut into its
  // south-east side so you can walk down.
  function craterDepth(x, z) {
    const dx = x - CRATER.x, dz = z - CRATER.z;
    const rho = Math.hypot(dx, dz) / CRATER.r;
    if (rho >= 1.6) return 0;
    const w = 1 - sstep(0.16, 0.3, angDiff(Math.atan2(dz, dx), CRATER.ramp));
    const wall = 1 - sstep(0.66, 1.0, rho);
    const ramp = clamp((1.55 - rho) / 1.05, 0, 1);
    let f = wall + (ramp - wall) * w;
    if (f <= 0) return 0;
    f *= 0.9 + 0.1 * (1 - sstep(0, 0.66, rho));      // floor sags towards the middle
    f += 0.05 * (1 - sstep(0, 0.22, rho));           // the last little dip
    const rough = fbm(x * 1.7, z * 1.7, 2, 0.09) * 1.1 * sstep(0.6, 0.9, rho) * (1 - w);
    return CRATER.depth * f + rough;
  }

  function height(x, z) {
    const r = Math.hypot(x, z);
    const th = Math.atan2(z, x);
    const s = shoreR(th) - r;                   // >0 inside the lake
    let h;
    if (s > 0) {
      const shelf = Math.min(s, 22) * 0.082;
      const slope = 10.4 * sstep(19, 50, s);
      let depth = shelf + slope;
      const dc = Math.hypot(x - CRATER.x, z - CRATER.z);
      depth += 1.3 * (1 - sstep(CRATER.r, CRATER.r + 45, dc)) * sstep(28, 52, s);
      depth += fbm(x, z, 3, 0.028) * 1.2 * sstep(12, 46, s);
      h = L0 + 0.25 - depth - craterDepth(x, z);
    } else {
      const o = -s;
      h = L0 + 0.25 + o * 0.055
        + sstep(8, 75, o) * (4 + 19 * (0.5 + 0.5 * fbm(x, z, 4, 0.011)))
        + fbm(x - 70, z + 30, 3, 0.05) * 1.3 * sstep(4, 22, o);
      // flatten the home clearing and the road out to town
      const dh = Math.hypot((x - home.x) * 0.8, z - (home.z + 22));
      const wHome = 1 - sstep(26, 46, dh);
      const target = L0 + 0.25 + o * 0.05;
      h = lerp(h, Math.min(h, target + 0.6), wHome);
      if (z > home.z + 10) {
        const wRoad = (1 - sstep(4, 9, Math.abs(x - road.x - Math.sin(z * 0.03) * 6))) * sstep(home.z + 10, home.z + 30, z);
        const roadH = L0 + 1.2 + (z - home.z - 10) * 0.07;
        h = lerp(h, roadH, wRoad * 0.9);
      }
      // a level pad for Grandpa's cabin and its porch
      const px = Math.max(0, Math.abs(x - 17) - 7), pz = Math.max(0, Math.abs(z - (home.z + 21)) - 6.5);
      h = lerp(h, L0 + 1.35, 1 - sstep(0, 5, Math.hypot(px, pz)));
    }
    // small detail everywhere
    h += fbm(x + 50, z - 20, 2, 0.13) * 0.22;
    // mountains towards the edge of the valley
    h += sstep(150, 212, r) * 34 * (0.55 + 0.45 * fbm(x, z, 3, 0.02, noiseB));
    // the island and Grandpa's lookout
    const di = Math.hypot(x - ISLAND.x, z - ISLAND.z);
    if (di < ISLAND.r) {
      const t = di / ISLAND.r;
      const top = ISLAND.top + fbm(x, z, 2, 0.12) * 0.5;
      const hi = top - Math.pow(t, 1.3) * (top + 15);
      if (hi > h) h = hi;
    }
    return h;
  }
  return { height, shoreR, home, road, pit: CRATER, island: ISLAND, ramps: [] };
}

// --- shared pieces for the newer sites ---
function makeFbm(seed) {
  const noise = makeNoise(seed), noiseB = makeNoise(seed + 97);
  const fbm = (x, z, oct, f, nz = noise) => {
    let a = 1, s = 0, n = 0;
    for (let o = 0; o < oct; o++) { s += a * nz(x * f, z * f); n += a; a *= 0.5; f *= 2.03; }
    return s / n;
  };
  return { noise, noiseB, fbm };
}
// the base camp: a flat clearing south of the water, a road out to town and a pad for the cabin
function campLand(x, z, o, h, home, road) {
  const dh = Math.hypot((x - home.x) * 0.8, z - (home.z + 22));
  const wHome = 1 - sstep(26, 46, dh);
  const target = L0 + 0.25 + o * 0.05;
  h = lerp(h, Math.min(h, target + 0.6), wHome);
  if (z > home.z + 10) {
    const wRoad = (1 - sstep(4, 9, Math.abs(x - road.x - Math.sin(z * 0.03) * 6))) * sstep(home.z + 10, home.z + 30, z);
    const roadH = L0 + 1.2 + (z - home.z - 10) * 0.07;
    h = lerp(h, roadH, wRoad * 0.9);
  }
  const px = Math.max(0, Math.abs(x - 17) - 7), pz = Math.max(0, Math.abs(z - (home.z + 21)) - 6.5);
  return lerp(h, L0 + 1.35, 1 - sstep(0, 5, Math.hypot(px, pz)));
}
// a straight walkable ramp from a rim point down to a target depth
function makeRamp(x0, z0, x1, z1, d0, d1, half) {
  const len = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / len, uz = (z1 - z0) / len;
  return {
    x0, z0, x1, z1, len, half,
    // { depth, w } where w is how much the ramp takes over at (x,z)
    at(x, z) {
      const dx = x - x0, dz = z - z0;
      const along = dx * ux + dz * uz, lat = Math.abs(dx * -uz + dz * ux);
      if (along < -4 || along > len + 4) return null;
      const t = clamp(along / len, 0, 1);
      const w = (1 - sstep(half, half + 4.5, lat)) * (1 - sstep(len, len + 4, along)) * sstep(-4, 0, along);
      return { depth: d0 + (d1 - d0) * t, w };
    },
  };
}

// Cinder Quarry: a granite pit cut in giant steps, a sump in the floor, two haul roads.
function quarryShape(seed) {
  const { noiseB, fbm } = makeFbm(seed);
  const AX = 92, AZ = 76, D = 40, BENCH = 9, RISE = 7;
  const shoreR = (th) => {
    const c = Math.abs(Math.cos(th)), s = Math.abs(Math.sin(th));
    return 1 / Math.pow(Math.pow(c / AX, 4) + Math.pow(s / AZ, 4), 0.25) + 2.5 * noiseB(Math.cos(th) * 1.6, Math.sin(th) * 1.6) + 1.2 * Math.sin(5 * th + 1);
  };
  const home = { x: 0, z: shoreR(Math.PI / 2) };
  const road = { x: 26 };
  const pit = { x: -6, z: -6, r: 15, depth: 9, ramp: 0 };
  const rim = (th) => { const r = shoreR(th) + 1; return [Math.cos(th) * r, Math.sin(th) * r]; };
  const [ax, az] = rim(0.78), [bx, bz] = rim(-2.25);
  const ramps = [makeRamp(ax, az, pit.x, pit.z, 0.35, D + pit.depth - 0.5, 5.5), makeRamp(bx, bz, pit.x, pit.z, 0.35, D + pit.depth - 0.5, 5.5)];
  pit.ramp = Math.atan2(az - pit.z, ax - pit.x);
  function height(x, z) {
    const r = Math.hypot(x, z), th = Math.atan2(z, x);
    const s = shoreR(th) - r;
    let h;
    if (s > 0) {
      let depth;
      if (s < 8) depth = s * 0.07;
      else {
        const t = (s - 8) / BENCH, n = Math.floor(t), f = t - n;
        depth = 0.56 + Math.min(D - 0.56, n * RISE + RISE * sstep(0.74, 1, f));
      }
      depth += fbm(x, z, 2, 0.06) * 0.5 * sstep(8, 20, s);
      const dp = Math.hypot(x - pit.x, z - pit.z) / pit.r;
      if (dp < 1.3) depth += pit.depth * (1 - sstep(0.55, 1.0, dp)) + 0.8 * (1 - sstep(0, 0.4, dp));
      for (const rp of ramps) { const q = rp.at(x, z); if (q && q.w > 0) depth = lerp(depth, q.depth, q.w); }
      h = L0 + 0.25 - depth;
    } else {
      const o = -s;
      h = L0 + 0.25 + o * 0.05
        + sstep(6, 70, o) * (5 + 20 * (0.5 + 0.5 * fbm(x, z, 4, 0.012)))
        + sstep(3, 18, o) * Math.max(0, fbm(x + 40, z - 10, 3, 0.045)) * 5;   // spoil heaps
      h = campLand(x, z, o, h, home, road);
      // the haul roads start level with the rim
      for (const rp of ramps) { const q = rp.at(x, z); if (q && q.w > 0) h = lerp(h, L0 + 0.6, q.w * 0.8); }
    }
    h += fbm(x + 50, z - 20, 2, 0.13) * 0.2;
    h += sstep(150, 212, r) * 36 * (0.55 + 0.45 * fbm(x, z, 3, 0.02, noiseB));
    return h;
  }
  return { height, shoreR, home, road, pit, island: null, ramps };
}

// Frostjaw Tarn: a long, deep, U-shaped glacier trough with ramps at both ends and an islet.
function tarnShape(seed) {
  const { noiseB, fbm } = makeFbm(seed);
  const AX = 112, AZ = 76, D = 56;
  const shoreR = (th) => {
    const c = Math.cos(th), s = Math.sin(th);
    return 1 / Math.sqrt((c / AX) ** 2 + (s / AZ) ** 2) + 4 * noiseB(c * 1.4, s * 1.4) + 2 * Math.sin(3 * th + 1);
  };
  const home = { x: 0, z: shoreR(Math.PI / 2) };
  const road = { x: 26 };
  const pit = { x: -8, z: -4, r: 13, depth: 7, ramp: 0 };
  const island = { x: 22, z: -64, r: 13, top: 4.2 };
  const rim = (th) => { const r = shoreR(th) + 1; return [Math.cos(th) * r, Math.sin(th) * r]; };
  const [ax, az] = rim(0.05), [bx, bz] = rim(Math.PI - 0.05);
  const ramps = [makeRamp(ax, az, pit.x, pit.z, 0.35, D + pit.depth - 0.5, 6), makeRamp(bx, bz, pit.x, pit.z, 0.35, D + pit.depth - 0.5, 6)];
  pit.ramp = Math.atan2(az - pit.z, ax - pit.x);
  function height(x, z) {
    const r = Math.hypot(x, z), th = Math.atan2(z, x);
    const s = shoreR(th) - r;
    let h;
    if (s > 0) {
      let depth = Math.min(s, 6) * 0.09 + D * Math.pow(sstep(5, 44, s), 0.85);
      depth += fbm(x, z, 3, 0.03) * 1.6 * sstep(10, 40, s);
      const dp = Math.hypot(x - pit.x, z - pit.z) / pit.r;
      if (dp < 1.3) depth += pit.depth * (1 - sstep(0.5, 1.0, dp)) + 0.8 * (1 - sstep(0, 0.4, dp));
      for (const rp of ramps) { const q = rp.at(x, z); if (q && q.w > 0) depth = lerp(depth, q.depth, q.w); }
      h = L0 + 0.25 - depth;
    } else {
      const o = -s;
      h = L0 + 0.25 + o * 0.07 + sstep(6, 60, o) * (8 + 30 * (0.5 + 0.5 * fbm(x, z, 4, 0.012)));
      h = campLand(x, z, o, h, home, road);
      for (const rp of ramps) { const q = rp.at(x, z); if (q && q.w > 0) h = lerp(h, L0 + 0.6, q.w * 0.8); }
    }
    h += fbm(x + 50, z - 20, 2, 0.13) * 0.2;
    h += sstep(140, 205, r) * 52 * (0.55 + 0.45 * fbm(x, z, 3, 0.02, noiseB));
    const di = Math.hypot(x - island.x, z - island.z);
    if (di < island.r) {
      const t = di / island.r;
      const top = island.top + fbm(x, z, 2, 0.12) * 0.5;
      const hi = top - Math.pow(t, 1.3) * (top + 8);
      if (hi > h) h = hi;
    }
    return h;
  }
  return { height, shoreR, home, road, pit, island, ramps };
}
// Builds everything the game needs to know about the ground.
export function generateTerrain(site) {
  const P = (site && site.terrain) || { kind: 'hollow', seed: 11 };
  const shape = P.kind === 'quarry' ? quarryShape(P.seed) : P.kind === 'tarn' ? tarnShape(P.seed) : hollowShape(P.seed);
  const { height, shoreR, home, road } = shape;
  const H = new Float32Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) H[j * N + i] = height(-HALF + i * CELL, -HALF + j * CELL);
  }

  // Priority flood from the deepest point of the crater: afterwards every cell has a
  // non-rising path to the bottom, so the lake is always one body of water.
  let minIdx = 0;
  for (let k = 0; k < H.length; k++) if (H[k] < H[minIdx]) minIdx = k;
  const parent = floodFrom(H, minIdx);

  // Volume table: volume (m^3) below each level, from the bottom to L0.
  const cellA = CELL * CELL;
  const lake = [];
  for (let k = 0; k < H.length; k++) if (H[k] < L0) lake.push(H[k]);
  lake.sort((a, b) => a - b);
  const bottom = H[minIdx];
  const STEP = 0.02;
  const count = Math.ceil((L0 - bottom) / STEP) + 1;
  const levels = new Float32Array(count), vols = new Float64Array(count);
  let ptr = 0, sum = 0;
  for (let k = 0; k < count; k++) {
    const L = Math.min(L0, bottom + k * STEP);
    while (ptr < lake.length && lake[ptr] < L) { sum += lake[ptr]; ptr++; }
    levels[k] = L;
    vols[k] = cellA * (ptr * L - sum);
  }
  const total = vols[count - 1];

  const t = {
    H, parent, minIdx, bottom, levels, vols, total, home, road, shoreR,
    pit: shape.pit, island: shape.island, ramps: shape.ramps, kind: P.kind,
    bottomPos: { x: -HALF + (minIdx % N) * CELL, z: -HALF + Math.floor(minIdx / N) * CELL },
    heightAt: (x, z) => heightAt(H, x, z),
    // fraction (0..1) of the original volume still in the lake at this level
    volumeFrac(level) {
      if (level >= L0) return 1;
      if (level <= bottom) return 0;
      const f = (level - bottom) / STEP;
      const k = Math.floor(f);
      const a = vols[k], b = vols[Math.min(count - 1, k + 1)];
      return (a + (b - a) * (f - k)) / total;
    },
    levelForFrac(frac) {
      if (frac >= 1) return L0;
      if (frac <= 0) return bottom;
      const v = frac * total;
      let lo = 0, hi = count - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (vols[m] < v) lo = m; else hi = m; }
      const a = vols[lo], b = vols[hi];
      return levels[lo] + (levels[hi] - levels[lo]) * (b > a ? (v - a) / (b - a) : 0);
    },
  };
  return t;
}

// Height on the rendered triangle surface (each cell split along the 01-10 diagonal).
export function heightAt(H, x, z) {
  let fx = (x + HALF) / CELL, fz = (z + HALF) / CELL;
  fx = clamp(fx, 0, N - 1.0001); fz = clamp(fz, 0, N - 1.0001);
  const i = Math.floor(fx), j = Math.floor(fz);
  const u = fx - i, v = fz - j;
  const k = j * N + i;
  const h00 = H[k], h10 = H[k + 1], h01 = H[k + N], h11 = H[k + N + 1];
  if (u + v <= 1) return h00 + (h10 - h00) * u + (h01 - h00) * v;
  return h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
}

function floodFrom(H, seed) {
  const n = H.length;
  const parent = new Int32Array(n).fill(-1);
  const done = new Uint8Array(n);
  // binary heap of cell indices keyed by H
  const heap = new Int32Array(n);
  let size = 0;
  const push = (k) => {
    let i = size++;
    heap[i] = k;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (H[heap[p]] <= H[heap[i]]) break;
      const t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    heap[0] = heap[--size];
    let i = 0;
    for (;;) {
      const l = i * 2 + 1, r = l + 1;
      let m = i;
      if (l < size && H[heap[l]] < H[heap[m]]) m = l;
      if (r < size && H[heap[r]] < H[heap[m]]) m = r;
      if (m === i) break;
      const t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m;
    }
    return top;
  };
  done[seed] = 1; parent[seed] = seed; push(seed);
  const EPS = 2e-4;
  while (size > 0) {
    const c = pop();
    const ci = c % N, cj = (c / N) | 0;
    const hc = H[c];
    for (let d = 0; d < 4; d++) {
      const ni = ci + (d === 0 ? 1 : d === 1 ? -1 : 0);
      const nj = cj + (d === 2 ? 1 : d === 3 ? -1 : 0);
      if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
      const k = nj * N + ni;
      if (done[k]) continue;
      done[k] = 1;
      parent[k] = c;
      if (H[k] < hc + EPS) H[k] = hc + EPS;
      push(k);
    }
  }
  return parent;
}
