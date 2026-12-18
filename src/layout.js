// Where things are. Computed from the terrain so it stays consistent if the terrain changes.
import { N, CELL, HALF, L0, mulberry32 } from './terrain.js';

const rad = (d) => (d * Math.PI) / 180;

export function makeLayout(T, site) {
  const CRATER = T.pit, ISLAND = T.island;
  // where the shoreline is, straight south of the lake centre
  let shoreZ = 60;
  for (let z = 60; z < 140; z += 0.25) if (T.heightAt(0, z) >= L0 + 0.04) { shoreZ = z; break; }

  const L = {
    shoreZ,
    trough: { x: -2, z: shoreZ + 5.5, rot: 0 },
    tank: { x: -9, z: shoreZ + 11, r: 3.2, h: 6.5 },
    cabin: { x: 17, z: shoreZ + 25, w: 9, d: 7 },
    porchTable: { x: 15.2, z: shoreZ + 19.6 },
    dock: { x: -18, z0: shoreZ + 2, z1: shoreZ - 27, w: 2.6, y: L0 + 0.9 },
    bottler: { x: 2, z: shoreZ + 16 },
    booster: { x: -22, z: shoreZ + 13 },
    deck: { x: -36, z: shoreZ + 2 },
    gift: { x: -44, z: shoreZ + 13 },
    museum: { x: 40, z: shoreZ + 32 },
    truck: { x: 25, z: shoreZ + 36 },
    spawn: { x: 13, z: shoreZ + 17.5, yaw: 0.15 },
  };
  L.trough.y = T.heightAt(L.trough.x, L.trough.z);
  L.manifold = { x: L.tank.x + 1.5, z: L.tank.z - 4.2 };

  // march from a point towards another; first point at or below the wanted depth
  function march(x0, z0, x1, z1, depth) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.ceil(len / 0.25);
    let best = null, bestH = Infinity;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      const h = T.heightAt(x, z);
      if (h <= L0 - depth) return { x, z, y: h };
      if (h < bestH) { bestH = h; best = { x, z, y: h }; }
    }
    return best;
  }
  function place(def) {
    if (def.island) return { x: ISLAND.x + 1.5, z: ISLAND.z - 0.5, y: T.heightAt(ISLAND.x + 1.5, ISLAND.z - 0.5) };
    if (def.at) {
      const [a, d] = def.at;
      const r0 = T.shoreR(rad(a)) + 3;
      return march(Math.cos(rad(a)) * r0, Math.sin(rad(a)) * r0, 0, 0, d);
    }
    const [a, d] = def.crater;
    const r0 = CRATER.r + 6;
    return march(CRATER.x + Math.cos(rad(a)) * r0, CRATER.z + Math.sin(rad(a)) * r0, CRATER.x, CRATER.z, d);
  }

  L.relics = site.relics.map((r) => ({ ...place(r), id: r.id }));
  L.springs = site.springs.map((s) => ({ ...place(s), id: s.id }));
  L.creature = { x: T.bottomPos.x, z: T.bottomPos.z, y: T.bottom };

  // junk scattered on the lakebed: more of it near the shore
  const J = site.junk || {};
  const rnd = mulberry32(J.seed || 4242);
  const kinds = J.kinds || ['tire', 'boot', 'can', 'bike', 'cart', 'chair', 'cone', 'tv', 'duck', 'anchor', 'tire', 'boot', 'can'];
  const maxD = J.max ?? 33, pitAt = J.pitAt ?? 13.5;
  L.junk = [];
  for (let k = 0; k < (J.count || 64); k++) {
    const depth = 0.25 + Math.pow(rnd(), 1.6) * maxD;
    const a = rnd() * 360;
    let p;
    if (depth > pitAt) {
      const ca = rnd() * 360;
      p = march(CRATER.x + Math.cos(rad(ca)) * (CRATER.r + 6), CRATER.z + Math.sin(rad(ca)) * (CRATER.r + 6), CRATER.x, CRATER.z, depth);
    } else {
      const r0 = T.shoreR(rad(a)) + 3;
      p = march(Math.cos(rad(a)) * r0, Math.sin(rad(a)) * r0, 0, 0, depth);
    }
    if (!p) continue;
    // keep clear of the dock and relics
    if (Math.abs(p.x - L.dock.x) < 3 && p.z < L.dock.z0 && p.z > L.dock.z1) continue;
    if (L.relics.some((r) => Math.hypot(r.x - p.x, r.z - p.z) < 5)) continue;
    L.junk.push({ id: 'j' + k, kind: kinds[k % kinds.length], x: p.x, z: p.z, y: p.y, rot: rnd() * 6.28 });
  }

  // nearest water to the trough, cached per 5 cm of level (helpers and the balance sim use this)
  const tx = L.trough.x, tz = L.trough.z;
  const order = [];
  for (let k = 0; k < N * N; k++) if (T.H[k] < L0) order.push(k);
  const dist = (k) => Math.hypot(-HALF + (k % N) * CELL - tx, -HALF + ((k / N) | 0) * CELL - tz);
  order.sort((a, b) => dist(a) - dist(b));
  const cache = new Map();
  L.nearestWater = (level) => {
    const key = Math.round(level * 20);
    if (cache.has(key)) return cache.get(key);
    const lim = key / 20 - 0.15;
    let res = null;
    for (const k of order) {
      if (T.H[k] < lim) { res = { x: -HALF + (k % N) * CELL, z: -HALF + ((k / N) | 0) * CELL, d: dist(k) }; break; }
    }
    if (!res) res = { x: T.bottomPos.x, z: T.bottomPos.z, d: Math.hypot(T.bottomPos.x - tx, T.bottomPos.z - tz) };
    cache.set(key, res);
    return res;
  };
  return L;
}
