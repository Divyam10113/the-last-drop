// Low-poly model building blocks: one material layer per look, vertex colours per part,
// merged into a few meshes per model.
import * as THREE from 'three';

export const MAT = {};
export function initMaterials() {
  MAT.flat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.88, metalness: 0 });
  MAT.metal = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.42, metalness: 0.6 });
  MAT.glow = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.6, emissive: 0xffb860, emissiveIntensity: 0.15 });
  MAT.lamp = new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
  MAT.on = new THREE.MeshBasicMaterial({ color: 0x6dff86 });
  MAT.weak = new THREE.MeshBasicMaterial({ color: 0xffcf4a });
  MAT.off = new THREE.MeshBasicMaterial({ color: 0xff4a3a });
  MAT.water = new THREE.MeshStandardMaterial({ color: 0x2f7f93, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.88 });
  MAT.hose = new THREE.MeshStandardMaterial({ color: 0x26332f, roughness: 0.65, flatShading: false });
  MAT.ghostOk = new THREE.MeshBasicMaterial({ color: 0x7dff9a, transparent: true, opacity: 0.38, depthWrite: false });
  MAT.ghostBad = new THREE.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: 0.38, depthWrite: false });
  MAT.skin = new THREE.MeshStandardMaterial({ color: 0xd6ecd9, transparent: true, opacity: 0.5, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false });
  MAT.gold = new THREE.MeshStandardMaterial({ color: 0xffc845, metalness: 0.9, roughness: 0.22, emissive: 0x6a4200, emissiveIntensity: 0.5 });
  MAT.decal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return MAT;
}

const geoCache = new Map();
function cached(key, make) {
  let g = geoCache.get(key);
  if (!g) { g = make(); if (g.index) g = g.toNonIndexed(); geoCache.set(key, g); }
  return g;
}
export const G = {
  box: () => cached('box', () => new THREE.BoxGeometry(1, 1, 1)),
  cyl: (seg = 8, top = 1, start = 0) => cached(`cyl${seg}:${top}:${start}`, () => new THREE.CylinderGeometry(top, 1, 1, seg, 1, false, start)),
  sph: (detail = 1) => cached('ico' + detail, () => new THREE.IcosahedronGeometry(1, detail)),
  ball: (w = 10, h = 7) => cached(`sph${w}:${h}`, () => new THREE.SphereGeometry(1, w, h)),
  torus: (tube = 0.15, seg = 8, rs = 16, arc = Math.PI * 2) => cached(`tor${tube}:${seg}:${rs}:${arc}`, () => new THREE.TorusGeometry(1, tube, seg, rs, arc)),
  cone: (seg = 8) => cached('cone' + seg, () => new THREE.ConeGeometry(1, 1, seg)),
  // an open-topped vessel with a wall and a floor (radius 1, height 1, centred), so you can see inside it
  cup: (seg = 14, wall = 0.12, floor = 0.14) => cached(`cup${seg}:${wall}:${floor}`, () => new THREE.LatheGeometry([
    new THREE.Vector2(0, -0.5), new THREE.Vector2(1, -0.5), new THREE.Vector2(1, 0.5),
    new THREE.Vector2(1 - wall, 0.5), new THREE.Vector2(1 - wall, -0.5 + floor), new THREE.Vector2(0, -0.5 + floor),
  ], seg)),
};

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(),
  _p = new THREE.Vector3(), _v = new THREE.Vector3(), _c = new THREE.Color();

export class Builder {
  constructor() { this.layers = {}; this.m = 'flat'; this.base = null; }
  layer() { return this.layers[this.m] || (this.layers[this.m] = { p: [], c: [] }); }
  // add a cached geometry with transform (position, euler rotation, scale)
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz);
    _m.compose(_p, _q, _s);
    if (this.base) _m.premultiply(this.base);
    const pos = geo.attributes.position;
    const L = this.layer();
    _c.set(color);
    for (let i = 0; i < pos.count; i++) {
      _v.fromBufferAttribute(pos, i).applyMatrix4(_m);
      L.p.push(_v.x, _v.y, _v.z);
      L.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }
  box(w, h, d, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.add(G.box(), col, x, y, z, rx, ry, rz, w, h, d); }
  // cylinder along y, centred at (x,y,z)
  cyl(r, h, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 8, top = 1) { return this.add(G.cyl(seg, top), col, x, y, z, rx, ry, rz, r, h, r); }
  cup(r, h, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 14, wall = 0.12, floor = 0.14) { return this.add(G.cup(seg, wall, floor), col, x, y, z, rx, ry, rz, r, h, r); }
  cone(r, h, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 8) { return this.add(G.cone(seg), col, x, y, z, rx, ry, rz, r, h, r); }
  ball(rx_, ry_, rz_, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, detail = 1) { return this.add(G.sph(detail), col, x, y, z, rx, ry, rz, rx_, ry_, rz_); }
  torus(r, tube, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 6, rs = 14, arc = Math.PI * 2) {
    return this.add(G.torus(Math.round(tube / r * 1000) / 1000, seg, rs, arc), col, x, y, z, rx, ry, rz, r, r, r);
  }
  // horizontal triangular prism (a gable) along local x; base centred at (x,yBase,z)
  prism(len, width, height, col, x, yBase, z, ry = 0) {
    return this.add(G.cyl(3, 1, Math.PI / 2), col, x, yBase + height / 3, z, 0, ry, Math.PI / 2, height / 1.5, len, width / 1.732);
  }
  // a pitched roof over a box of len (x) × width (z), ridge along x
  roof(len, width, height, col, x, yBase, z, ry = 0, over = 0.45, thick = 0.16) {
    const half = width / 2 + over;
    const ang = Math.atan2(height, width / 2);
    const slope = half / Math.cos(ang);
    const sin = Math.sin(ry), cos = Math.cos(ry);
    for (const s of [-1, 1]) {
      const lz = s * (half / 2), ly = yBase + height - Math.tan(ang) * (half / 2) + thick / 2;
      this.box(len + over * 2, thick, slope, col, x + lz * sin, ly, z + lz * cos, s * ang, ry, 0);
    }
    return this;
  }
  geometry(layer) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(layer.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(layer.c, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  // a Group with one mesh per material layer
  build(shadow = true) {
    const grp = new THREE.Group();
    for (const k in this.layers) {
      const L = this.layers[k];
      if (!L.p.length) continue;
      const mesh = new THREE.Mesh(this.geometry(L), MAT[k]);
      mesh.castShadow = shadow && k !== 'glow';
      mesh.receiveShadow = true;
      grp.add(mesh);
    }
    return grp;
  }
  // a single geometry from the flat layer (for instancing)
  single() { return this.geometry(this.layers.flat); }
}

// Signs and labels drawn on a canvas.
export function textTexture(lines, o = {}) {
  const w = o.w || 512, h = o.h || 256;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = o.bg || '#e9dfc6';
  ctx.fillRect(0, 0, w, h);
  if (o.border !== false) {
    ctx.strokeStyle = o.borderColor || 'rgba(0,0,0,.35)';
    ctx.lineWidth = Math.max(6, w * 0.02);
    ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
  }
  ctx.fillStyle = o.fg || '#1f2b2a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const sizes = o.sizes || lines.map((_, i) => (i === 0 ? h * 0.3 : h * 0.17));
  const fonts = o.fonts || lines.map((_, i) => (i === 0 ? `700 ${sizes[i]}px 'Zilla Slab', Georgia, serif` : `600 ${sizes[i]}px Rubik, sans-serif`));
  const total = sizes.reduce((a, b) => a + b * 1.15, 0);
  let y = h / 2 - total / 2;
  lines.forEach((t, i) => {
    ctx.font = fonts[i];
    if (o.colors && o.colors[i]) ctx.fillStyle = o.colors[i];
    y += sizes[i] * 0.575;
    ctx.fillText(t, w / 2, y, w * 0.9);
    y += sizes[i] * 0.575;
  });
  if (o.draw) o.draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function signMesh(tex, w, h, emissive = 0) {
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: emissive ? 0xffffff : 0x000000, emissiveMap: emissive ? tex : null, emissiveIntensity: emissive });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.receiveShadow = true;
  return m;
}

// ---------- foliage & scatter geometry (for instancing) ----------
// foliage takes an optional palette so each site can have its own season
export function pineGeo(pal = {}) {
  const b = new Builder();
  const c = pal.cones || [0x2f5a36, 0x346540, 0x3b7046];
  b.cyl(0.22, 2.0, 0x5b3d26, 0, 1.0, 0, 0, 0, 0, 6, 0.7);
  b.cone(1.75, 2.6, c[0], 0, 2.3, 0, 0, 0.3, 0, 7);
  b.cone(1.35, 2.3, c[1], 0, 3.6, 0, 0, 0.9, 0, 7);
  b.cone(0.95, 2.0, c[2], 0, 4.8, 0, 0, 0.2, 0, 7);
  if (pal.snow) {
    b.cone(1.45, 1.0, 0xf2f6f8, 0, 2.95, 0, 0, 0.3, 0, 7);
    b.cone(1.1, 0.9, 0xf2f6f8, 0, 4.15, 0, 0, 0.9, 0, 7);
    b.cone(0.62, 0.9, 0xf6f9fa, 0, 5.45, 0, 0, 0.2, 0, 7);
  }
  return b.single();
}
export function roundTreeGeo(pal = {}) {
  const b = new Builder();
  const c = pal.leaves || [0x4f8a3c, 0x5c9a45, 0x447a35];
  b.cyl(0.24, 2.6, 0x5e4330, 0, 1.3, 0, 0, 0, 0, 6, 0.75);
  b.ball(1.8, 1.55, 1.8, c[0], 0, 3.6, 0, 0, 0, 0, 0);
  b.ball(1.2, 1.05, 1.2, c[1], 0.9, 4.4, 0.4, 0.4, 0, 0, 0);
  b.ball(1.1, 0.95, 1.1, c[2], -0.8, 3.2, -0.6, 0, 0.5, 0, 0);
  return b.single();
}
export function bushGeo(pal = {}) {
  const b = new Builder();
  const c = pal.bush || [0x4a7f38, 0x5a9244];
  b.ball(0.9, 0.7, 0.9, c[0], 0, 0.5, 0, 0, 0, 0, 0);
  b.ball(0.6, 0.5, 0.6, c[1], 0.6, 0.45, 0.2, 0, 0.6, 0, 0);
  return b.single();
}
export function rockGeo(seed = 1) {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.attributes.position;
  let s = seed * 9973;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const seen = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    let f = seen.get(k);
    if (f === undefined) { f = 0.75 + rnd() * 0.45; seen.set(k, f); }
    p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.72, p.getZ(i) * f);
  }
  const ng = g.index ? g.toNonIndexed() : g;
  const cols = [];
  for (let i = 0; i < ng.attributes.position.count; i++) cols.push(1, 1, 1);
  ng.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  ng.computeVertexNormals();
  return ng;
}
export function tuftGeo(pal = {}) {
  const b = new Builder();
  const c = pal.grass || [0x6f9f45, 0x5e8f3c];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + 0.3;
    const lean = 0.25 + (k % 2) * 0.15;
    b.add(G.cone(3), k % 2 ? c[0] : c[1], Math.cos(a) * 0.06, 0.22, Math.sin(a) * 0.06, Math.cos(a) * lean, a, Math.sin(a) * lean, 0.05, 0.5 + (k % 3) * 0.1, 0.02);
  }
  return b.single();
}
export function flowerGeo() {
  const b = new Builder();
  b.cyl(0.012, 0.42, 0x4f7f35, 0, 0.21, 0, 0, 0, 0, 3);
  b.ball(0.07, 0.05, 0.07, 0xffffff, 0, 0.44, 0, 0, 0, 0, 0);
  return b.single();
}
export function reedGeo(pal = {}) {
  const b = new Builder();
  for (let k = 0; k < 6; k++) {
    const a = k * 1.7, r = 0.12 + (k % 3) * 0.06, h = 1.1 + (k % 4) * 0.18;
    b.add(G.cone(3), pal.reed || 0x7c8f4a, Math.cos(a) * r, h / 2, Math.sin(a) * r, Math.cos(a) * 0.12, a, Math.sin(a) * 0.12, 0.035, h, 0.02);
    if (k % 2 === 0) b.cyl(0.04, 0.22, 0x5a3c22, Math.cos(a) * r * 1.1, h * 0.86, Math.sin(a) * r * 1.1, 0, 0, 0, 5);
  }
  return b.single();
}
export function stumpGeo() {
  const b = new Builder();
  b.cyl(0.45, 0.9, 0x3f3226, 0, 0.45, 0, 0, 0, 0, 7, 0.85);
  for (let k = 0; k < 4; k++) {
    const a = k * 1.57 + 0.4;
    b.box(0.22, 0.2, 0.9, 0x3a2e22, Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55, 0.15, -a + Math.PI / 2, 0);
  }
  b.cyl(0.36, 0.05, 0x8a7458, 0, 0.92, 0, 0, 0, 0, 7);
  return b.single();
}
export function logGeo() {
  const b = new Builder();
  b.cyl(0.32, 5.5, 0x3d3127, 0, 0.3, 0, 0, 0, Math.PI / 2, 7);
  b.cyl(0.12, 1.2, 0x3a2e24, 1.2, 0.6, 0.4, 0.6, 0, 0.9, 5);
  return b.single();
}
