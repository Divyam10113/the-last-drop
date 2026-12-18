// All the hand-built low-poly models. Local +y is up and models face -z.
import * as THREE from 'three';
import { Builder, MAT, G, textTexture, signMesh, rockGeo } from './build.js';
import { relicModel2 } from './models2.js';

const PI = Math.PI;
const WOOD = 0x7b5a3a, WOOD_D = 0x5e4229, WOOD_L = 0x9b7a52, TRIM = 0xe5dcc5, STONE = 0x77756e, IRON = 0x3a3d40;

// ---------------- home base ----------------
export function cabinModel() {
  const b = new Builder();
  const W = 9, D = 7, F = 0.55, H = 2.9;
  b.box(W + 0.7, F, D + 0.7, STONE, 0, F / 2, 0);
  for (let k = 0; k < 9; k++) {
    const y = F + 0.17 + k * 0.32, c = k % 2 ? 0x7b5434 : 0x69452a;
    b.cyl(0.17, W + 0.6, c, 0, y, -D / 2, 0, 0, PI / 2, 7);
    b.cyl(0.17, W + 0.6, c, 0, y, D / 2, 0, 0, PI / 2, 7);
    b.cyl(0.17, D + 0.6, c, -W / 2, y + 0.16, 0, PI / 2, 0, 0, 7);
    b.cyl(0.17, D + 0.6, c, W / 2, y + 0.16, 0, PI / 2, 0, 0, 7);
  }
  b.box(W - 0.2, H, D - 0.2, 0x5a3c24, 0, F + H / 2, 0);
  b.prism(W + 0.3, D + 0.3, 2.3, 0x6b4a2e, 0, F + H, 0);
  b.roof(W + 0.3, D + 0.3, 2.3, 0x7a3529, 0, F + H, 0, 0, 0.6, 0.18);
  b.box(0.95, 3.6, 0.95, 0x7d7a72, W / 2 - 1.3, F + H + 1.3, 1.4);
  b.box(1.15, 0.2, 1.15, 0x5d5a54, W / 2 - 1.3, F + H + 3.2, 1.4);
  // door + windows on the lake side
  b.box(1.15, 2.15, 0.12, 0x4a2f1d, 1.2, F + 1.08, -D / 2 - 0.2);
  b.ball(0.05, 0.05, 0.05, 0xd8b04a, 1.65, F + 1.05, -D / 2 - 0.28, 0, 0, 0, 0);
  const win = (x, y, z, ry) => {
    b.m = 'flat';
    b.box(1.35, 1.15, 0.1, TRIM, x, y, z, 0, ry, 0);
    b.m = 'glow';
    b.box(1.1, 0.9, 0.12, 0x2b2a24, x, y, z, 0, ry, 0);
    b.m = 'flat';
    b.box(0.06, 0.9, 0.14, TRIM, x, y, z, 0, ry, 0);
    b.box(1.1, 0.06, 0.14, TRIM, x, y, z, 0, ry, 0);
  };
  win(-2.3, F + 1.55, -D / 2 - 0.2, 0); win(3.5, F + 1.55, -D / 2 - 0.2, 0);
  win(-W / 2 - 0.2, F + 1.55, -1, PI / 2); win(W / 2 + 0.2, F + 1.55, 1.5, PI / 2); win(-1.5, F + 1.55, D / 2 + 0.2, 0);
  // porch
  const pz = -D / 2 - 1.55;
  b.box(W + 0.6, 0.22, 3.1, 0x8a6a47, 0, F - 0.08, pz);
  for (let k = 0; k < 13; k++) b.box(0.03, 0.225, 3.1, 0x6e5236, -W / 2 + 0.2 + k * 0.72, F - 0.07, pz);
  for (const x of [-W / 2, -0.3, W / 2]) b.cyl(0.12, 2.75, WOOD_D, x, F + 1.35, -D / 2 - 2.95, 0, 0, 0, 7);
  b.box(W + 1, 0.14, 3.6, 0x6d3227, 0, F + H - 0.1, pz - 0.1, -0.1, 0, 0);
  for (const [x0, x1] of [[-W / 2, -0.4], [2.6, W / 2]]) {
    b.box(x1 - x0, 0.08, 0.08, WOOD_L, (x0 + x1) / 2, F + 0.95, -D / 2 - 2.95);
    for (let x = x0 + 0.25; x < x1; x += 0.45) b.box(0.06, 0.8, 0.06, WOOD_L, x, F + 0.5, -D / 2 - 2.95);
  }
  b.box(2.2, 0.18, 0.5, 0x8a6a47, 1.1, F - 0.25, -D / 2 - 3.35);
  b.box(2.2, 0.18, 0.5, 0x8a6a47, 1.1, F - 0.43, -D / 2 - 3.8);
  // porch table with the catalog and a lantern
  const tx = -2.4, tz = -D / 2 - 1.3;
  b.box(1.5, 0.08, 0.85, 0x6e4b2c, tx, F + 0.8, tz);
  for (const [dx, dz] of [[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]]) b.box(0.07, 0.8, 0.07, 0x5a3c24, tx + dx, F + 0.4, tz + dz);
  b.box(0.55, 0.08, 0.4, 0xb8342a, tx - 0.15, F + 0.88, tz, 0, 0.25, 0);
  b.box(0.5, 0.012, 0.36, 0xf1e9d4, tx - 0.15, F + 0.925, tz, 0, 0.25, 0);
  b.box(0.18, 0.04, 0.18, IRON, tx + 0.5, F + 0.86, tz - 0.1);
  b.m = 'glow'; b.box(0.13, 0.2, 0.13, 0xffd08a, tx + 0.5, F + 0.98, tz - 0.1); b.m = 'flat';
  b.box(0.18, 0.03, 0.18, IRON, tx + 0.5, F + 1.1, tz - 0.1);
  // rocking chair
  b.box(0.6, 0.06, 0.6, WOOD_L, 3.6, F + 0.48, -D / 2 - 1.2);
  b.box(0.6, 0.75, 0.06, WOOD_L, 3.6, F + 0.85, -D / 2 - 0.92, -0.15, 0, 0);
  b.box(0.05, 0.1, 0.9, WOOD_D, 3.32, F + 0.08, -D / 2 - 1.15); b.box(0.05, 0.1, 0.9, WOOD_D, 3.88, F + 0.08, -D / 2 - 1.15);
  for (const dx of [-0.25, 0.25]) for (const dz of [-0.25, 0.25]) b.box(0.05, 0.42, 0.05, WOOD_D, 3.6 + dx, F + 0.25, -D / 2 - 1.2 + dz);
  const g = b.build();
  g.userData.table = { x: tx, z: tz };
  return g;
}

export function tankModel() {
  const b = new Builder();
  const R = 3.2, H = 6.4;
  b.box(7.8, 0.5, 7.8, 0x8b8a84, 0, 0.25, 0);
  const n = 20;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * PI * 2;
    b.box((2 * PI * R) / n + 0.04, H, 0.16, k % 2 ? 0x8b6a47 : 0x7a5c3d, Math.sin(a) * R, 0.5 + H / 2, Math.cos(a) * R, 0, a, 0);
  }
  b.cyl(R - 0.1, 0.3, 0x5e4630, 0, 0.7, 0, 0, 0, 0, 16);
  b.m = 'metal';
  for (const y of [1.3, 3.5, 5.8]) b.torus(R + 0.1, 0.06, IRON, 0, y, 0, PI / 2, 0, 0, 5, 24);
  for (const x of [-0.32, 0.32]) b.box(0.06, H + 0.6, 0.06, 0x56595c, x - 1.6, 0.5 + H / 2 + 0.3, -R - 0.2);
  for (let y = 1; y < H + 0.6; y += 0.36) b.box(0.64, 0.04, 0.04, 0x56595c, -1.6, y, -R - 0.2);
  // inlet pipe up the side and over the rim
  b.cyl(0.15, H + 0.6, 0x4f6f7d, 1.5, 0.5 + (H + 0.6) / 2, -R - 0.25, 0, 0, 0, 8);
  b.cyl(0.15, 1.4, 0x4f6f7d, 1.5, H + 1.0, -R + 0.4, PI / 2, 0, 0, 8);
  b.cyl(0.15, 0.6, 0x4f6f7d, 1.5, H + 0.75, -R + 1.05, 0, 0, 0, 8);
  b.m = 'flat';
  const g = b.build();
  const water = new THREE.Mesh(new THREE.CircleGeometry(R - 0.12, 24), MAT.water);
  water.rotation.x = -PI / 2; water.position.y = H - 0.4;
  g.add(water);
  const tex = textTexture(['DRYBURG WATER CO-OP', 'est. 1931 · we buy by the litre'], { w: 1024, h: 256, bg: '#efe4c9', fg: '#1d3a3a', sizes: [86, 42] });
  const sign = signMesh(tex, 4.4, 1.1);
  sign.position.set(0, 4.3, -R - 0.12); sign.rotation.y = PI;
  g.add(sign);
  g.userData.spout = new THREE.Vector3(1.5, H + 0.4, -R + 1.05);
  return g;
}

export function troughModel() {
  const b = new Builder();
  for (const [x, z] of [[-1.4, -0.4], [1.4, -0.4], [-1.4, 0.4], [1.4, 0.4]]) b.box(0.12, 0.5, 0.12, WOOD_D, x, 0.25, z);
  b.box(3.2, 0.12, 1.1, WOOD, 0, 0.52, 0);
  b.box(3.2, 0.5, 0.1, WOOD, 0, 0.8, -0.5); b.box(3.2, 0.5, 0.1, WOOD, 0, 0.8, 0.5);
  b.box(0.1, 0.5, 1.1, WOOD, -1.55, 0.8, 0); b.box(0.1, 0.5, 1.1, WOOD, 1.55, 0.8, 0);
  b.m = 'metal';
  for (const x of [-0.9, 0.9]) b.box(0.08, 0.54, 1.16, IRON, x, 0.8, 0);
  b.cyl(0.12, 0.8, 0x4f6f7d, -1.75, 0.45, 0.2, 0, 0, PI / 2, 8);
  b.m = 'flat';
  // sign post
  b.box(0.1, 1.6, 0.1, WOOD_D, 1.9, 0.8, -0.2);
  const g = b.build();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.9), MAT.water);
  water.rotation.x = -PI / 2; water.position.y = 0.92;
  g.add(water);
  return g;
}

export function troughSign(price) {
  const tex = textTexture(['POUR HERE', `${price} a litre · paid on the spot`], { w: 512, h: 256, bg: '#f4ead0', fg: '#14373b', sizes: [92, 34], colors: ['#c43d1f', '#14373b'] });
  const s = signMesh(tex, 1.1, 0.55);
  return s;
}

export function manifoldModel() {
  const b = new Builder();
  b.m = 'metal';
  b.cyl(0.17, 7.2, 0x4f6f7d, 0, 0.6, 0, 0, 0, PI / 2, 10);
  for (const x of [-3.6, 3.6]) b.cyl(0.22, 0.12, 0x3d5560, x, 0.6, 0, 0, 0, PI / 2, 10);
  for (let k = 0; k < 7; k++) {
    const x = -3 + k;
    b.cyl(0.09, 0.4, 0x6c8792, x, 0.6, -0.3, PI / 2, 0, 0, 8);
    if (k % 2 === 0) { b.torus(0.15, 0.025, 0xc03a2b, x, 0.95, 0, 0, 0, 0, 4, 10); b.cyl(0.03, 0.3, 0x6c8792, x, 0.8, 0); }
  }
  b.m = 'flat';
  for (const x of [-2.8, 0, 2.8]) b.box(0.2, 0.5, 0.4, 0x8b8a84, x, 0.25, 0);
  return b.build();
}

export function dockModel(L, T) {
  const b = new Builder();
  const { x, z0, z1, w, y } = L.dock;
  const len = z0 - z1;
  const n = Math.floor(len / 0.32);
  for (let k = 0; k < n; k++) {
    const z = z0 - k * 0.32 - 0.16;
    b.box(w, 0.08, 0.28, k % 3 === 0 ? 0x8f6f4b : k % 3 === 1 ? 0x84653f : 0x977652, x, y, z, 0, (Math.sin(k * 7.1) * 0.01), 0);
  }
  for (const s of [-1, 1]) b.box(0.12, 0.18, len, WOOD_D, x + s * (w / 2 - 0.06), y - 0.12, (z0 + z1) / 2);
  for (let z = z0 - 0.3; z > z1; z -= 3.2) {
    for (const s of [-1, 1]) {
      const px = x + s * (w / 2 - 0.1);
      const ground = T.heightAt(px, z);
      const h = y - ground + 0.6;
      b.cyl(0.13, h, 0x4d3a28, px, ground - 0.4 + h / 2, z, 0, 0, 0, 6);
    }
  }
  // end: posts with a life ring, bench, ladder
  const ez = z1 + 0.4;
  for (const s of [-1, 1]) b.cyl(0.13, 1.2, 0x4d3a28, x + s * (w / 2 - 0.1), y + 0.6, ez, 0, 0, 0, 6);
  b.box(1.6, 0.08, 0.4, WOOD_L, x, y + 0.45, z1 + 1.6);
  for (const dx of [-0.6, 0.6]) b.box(0.08, 0.42, 0.35, WOOD_D, x + dx, y + 0.22, z1 + 1.6);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * PI * 2;
    b.box(0.2, 0.12, 0.42, k % 2 ? 0xffffff : 0xff6a2a, x + w / 2 - 0.1 + Math.cos(a) * 0.32, y + 0.85 + Math.sin(a) * 0.32, ez - 0.2, 0, 0, a + PI / 2);
  }
  b.box(0.06, 2.6, 0.06, IRON, x - 0.35, y - 1.2, z1 - 0.05); b.box(0.06, 2.6, 0.06, IRON, x + 0.35, y - 1.2, z1 - 0.05);
  for (let k = 0; k < 7; k++) b.box(0.7, 0.04, 0.05, IRON, x, y - k * 0.35, z1 - 0.05);
  // lamp post at the shore end
  b.cyl(0.07, 2.6, 0x2f3336, x - w / 2 + 0.15, y + 1.3, z0 - 1.2, 0, 0, 0, 6);
  b.m = 'glow'; b.box(0.25, 0.3, 0.25, 0xffd08a, x - w / 2 + 0.15, y + 2.7, z0 - 1.2); b.m = 'flat';
  return b.build();
}

// staff gauge: red/white markings with numbers, covering levels top..top-2
export function gaugePost(top) {
  const H = 2.4;
  const tex = textTexture([], {
    w: 128, h: 1024, bg: '#f7f4ea', border: false,
    draw(ctx, w, h) {
      for (let k = 0; k <= 20; k++) {
        const y = (k / 20) * (h * (2 / H)) + h * (0.2 / H);
        ctx.fillStyle = Math.floor(k / 5) % 2 ? '#c8352a' : '#1b1b1b';
        ctx.fillRect(0, y - 3, k % 5 === 0 ? w * 0.6 : w * 0.32, k % 5 === 0 ? 8 : 5);
        if (k % 5 === 0) {
          ctx.font = "700 30px Rubik, sans-serif"; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
          ctx.fillText((top - k / 10).toFixed(1), w - 6, y + (k === 0 ? 16 : 0));
        }
      }
    },
  });
  const g = new THREE.Group();
  const board = signMesh(tex, 0.28, H);
  board.position.y = H / 2;
  g.add(board);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.32, H + 0.2, 0.06), new THREE.MeshStandardMaterial({ color: 0x5b5f60, roughness: 0.6 }));
  back.position.set(0, H / 2, -0.04); back.castShadow = true;
  g.add(back);
  return g;
}

export function signPost(lines, o = {}) {
  const b = new Builder();
  const w = o.w || 1.8, h = o.h || 0.9, y = o.y || 1.6;
  // posts stand behind the board (board spans z 0.03..0.09, the printed face sits at z 0)
  for (const s of [-1, 1]) b.box(0.1, y + h / 2, 0.1, WOOD_D, s * (w / 2 - 0.15), (y + h / 2) / 2, 0.13);
  b.box(w + 0.1, h + 0.1, 0.06, WOOD_D, 0, y, 0.06);
  const g = b.build();
  const sign = signMesh(textTexture(lines, o.tex || {}), w, h);
  sign.position.set(0, y, 0.0); sign.rotation.y = PI;
  g.add(sign);
  return g;
}

export function truckModel() {
  const b = new Builder();
  const body = 0x3e7a79;
  b.box(1.9, 0.45, 4.8, 0x2b2b2b, 0, 0.55, 0);
  b.box(1.95, 0.7, 1.7, body, 0, 1.05, -1.55);
  b.box(1.85, 0.75, 1.5, body, 0, 1.75, -0.15);
  b.m = 'glow'; b.box(1.6, 0.5, 0.05, 0x1f2b33, 0, 1.85, -0.92, -0.25, 0, 0); b.m = 'flat';
  b.box(1.95, 0.5, 2.3, body, 0, 1.05, 1.3);
  b.box(1.75, 0.1, 2.2, 0x3a3020, 0, 1.25, 1.3);
  b.box(1.95, 0.2, 0.2, 0xc2c6c8, 0, 0.7, -2.45); b.box(1.95, 0.2, 0.2, 0xc2c6c8, 0, 0.7, 2.45);
  for (const [x, z] of [[-0.95, -1.5], [0.95, -1.5], [-0.95, 1.5], [0.95, 1.5]]) {
    b.cyl(0.42, 0.32, 0x1d1d1d, x, 0.42, z, 0, 0, PI / 2, 10);
    b.cyl(0.2, 0.34, 0x9a9a9a, x, 0.42, z, 0, 0, PI / 2, 8);
  }
  b.box(0.3, 0.16, 0.05, 0xfff2c0, -0.65, 1.15, -2.41); b.box(0.3, 0.16, 0.05, 0xfff2c0, 0.65, 1.15, -2.41);
  return b.build();
}

export function mailboxModel() {
  const b = new Builder();
  b.box(0.1, 1.1, 0.1, WOOD_D, 0, 0.55, 0);
  b.box(0.3, 0.3, 0.55, 0x2f5d8a, 0, 1.2, 0);
  b.cyl(0.15, 0.55, 0x2f5d8a, 0, 1.35, 0, PI / 2, 0, 0, 10);
  b.box(0.03, 0.2, 0.05, 0xd33, 0.17, 1.4, 0.15);
  return b.build();
}

// ---------- business buildings ----------
export function bottlerModel(tier) {
  const b = new Builder();
  if (tier >= 1) {
    b.box(2.6, 0.08, 1.1, WOOD_L, 0, 0.9, 0);
    for (const [x, z] of [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]]) b.box(0.08, 0.9, 0.08, WOOD_D, x, 0.45, z);
    for (let k = 0; k < 3; k++) b.box(0.6, 0.35, 0.45, 0x9b7b4d, -1.6 - (k % 2) * 0.1, 0.18 + Math.floor(k / 2) * 0.36, 0.9 - k * 0.2);
    for (let k = 0; k < 8; k++) b.cyl(0.05, 0.26, 0x7cc0d8, -0.9 + k * 0.25, 1.07, -0.1, 0, 0, 0, 6);
    for (const x of [-1.3, 1.3]) b.box(0.08, 2.4, 0.08, WOOD_D, x, 1.2, 0.6);
    b.box(3, 0.08, 1.6, 0xd8473a, 0, 2.4, 0.2, -0.2, 0, 0);
  }
  if (tier >= 2) {
    b.box(7, 0.3, 4, 0x8b8a84, 5.5, 0.15, 0);
    b.box(7, 3.2, 0.2, 0xd9d2c0, 5.5, 1.75, 1.9);
    b.box(0.2, 3.2, 4, 0xd9d2c0, 9, 1.75, 0); b.box(0.2, 3.2, 4, 0xd9d2c0, 2, 1.75, 0);
    b.roof(7.4, 4.2, 1.2, 0x2f5d6a, 5.5, 3.3, 0, 0, 0.3, 0.14);
    b.box(6, 0.15, 0.7, 0x333638, 5.5, 1.0, -0.3);
    for (const x of [2.8, 5.5, 8.2]) b.box(0.15, 1, 0.6, 0x55595c, x, 0.5, -0.3);
    b.box(1.2, 1.6, 1.2, 0xb9c3c8, 3, 1.1, 1);
  }
  if (tier >= 3) {
    b.box(8, 6, 7, 0xd5cdb8, 5.5, 3, 7);
    b.roof(8.4, 7.2, 1.6, 0x2f5d6a, 5.5, 6, 7, 0, 0.3, 0.14);
    b.cyl(1.6, 8, 0xc8d0d4, -0.6, 4, 8.5, 0, 0, 0, 14);
    b.cone(1.7, 1.2, 0xa0a9ad, -0.6, 8.6, 8.5, 0, 0, 0, 14);
    b.m = 'glow';
    for (let k = 0; k < 4; k++) b.box(1.1, 1, 0.1, 0x2b2a24, 2.5 + k * 2, 4.2, 3.45);
    b.m = 'flat';
  }
  const g = b.build();
  const sign = signMesh(textTexture(['MONSTER WATER', 'genuine Hollowmere · bottled here'], { w: 512, h: 256, bg: '#173c42', fg: '#f6efe0', sizes: [64, 30], colors: ['#8fe1f5', '#f6efe0'] }), 1.8, 0.9);
  sign.position.set(0, tier >= 2 ? 3.2 : 2.9, tier >= 2 ? -0.1 : 0.2); sign.rotation.y = PI;
  if (tier >= 2) sign.position.set(5.5, 3.9, -2.05);
  g.add(sign);
  // moving bottles (updated by the game)
  if (tier >= 2) {
    const bottles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 6), new THREE.MeshStandardMaterial({ color: 0x8fd3ea, roughness: 0.2, transparent: true, opacity: 0.85 }), 16);
    bottles.userData.belt = { x0: 2.6, x1: 8.4, y: 1.23, z: -0.3 };
    g.add(bottles);
    g.userData.bottles = bottles;
  }
  return g;
}

export function boosterModel(tier) {
  const b = new Builder();
  b.box(3.4, 0.3, 3, 0x8b8a84, 0, 0.15, 0);
  b.box(3, 2.6, 2.6, 0x9b4a37, 0, 1.6, 0.4);
  b.roof(3.2, 2.8, 0.9, 0x3a3f42, 0, 2.9, 0.4, 0, 0.25, 0.12);
  b.box(1, 1.9, 0.1, 0x3a3f42, -0.6, 1.25, -0.92);
  const unit = (x, z) => {
    b.m = 'metal';
    b.cyl(0.55, 1.2, 0x2f6fb0, x, 0.95, z, 0, 0, PI / 2, 12);
    b.box(0.8, 0.8, 0.8, 0x2a5f96, x + 0.95, 0.75, z);
    b.cyl(0.18, 2.2, 0x4f6f7d, x - 1.2, 0.95, z, 0, 0, PI / 2, 8);
    b.m = 'flat';
  };
  unit(2.8, -0.6);
  if (tier >= 2) unit(2.8, -2.2);
  if (tier >= 3) {
    b.m = 'metal';
    b.cyl(1.2, 4.5, 0xc0c7cb, -2.8, 2.55, -1, 0, 0, 0, 14);
    b.cyl(0.25, 7, 0x6a6f72, -1.4, 3.5, 1.6, 0, 0, 0, 8);
    b.m = 'flat';
  }
  return b.build();
}

export function deckModel() {
  const b = new Builder();
  const W = 9, D = 5, Y = 0.6;
  b.box(W, 0.22, D, 0x8f6f4b, 0, Y, 0);
  for (const x of [-W / 2 + 0.2, 0, W / 2 - 0.2]) for (const z of [-D / 2 + 0.2, D / 2 - 0.2]) b.cyl(0.14, Y + 2, 0x4d3a28, x, Y / 2 - 1, z, 0, 0, 0, 6);
  // railing on the lake side and both ends
  const rail = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0);
    b.box(0.08, 0.08, len, WOOD_L, (x0 + x1) / 2, Y + 1.0, (z0 + z1) / 2, 0, a, 0);
    const n = Math.floor(len / 0.5);
    for (let k = 0; k <= n; k++) b.box(0.06, 0.9, 0.06, WOOD_L, x0 + ((x1 - x0) * k) / n, Y + 0.55, z0 + ((z1 - z0) * k) / n);
  };
  rail(-W / 2, -D / 2, W / 2, -D / 2); rail(-W / 2, -D / 2, -W / 2, D / 2 - 1.4); rail(W / 2, -D / 2, W / 2, D / 2);
  // steps
  for (let k = 0; k < 4; k++) b.box(1.4, 0.15, 0.4, 0x8f6f4b, -W / 2 + 0.8, Y - 0.3 - k * 0.3, D / 2 + 0.3 + k * 0.4);
  // coin binoculars
  for (const x of [-2.2, 2.2]) {
    b.cyl(0.07, 1.1, 0x2c5a3a, x, Y + 0.6, -D / 2 + 0.6, 0, 0, 0, 6);
    b.m = 'metal';
    b.box(0.45, 0.28, 0.32, 0x2c5a3a, x, Y + 1.25, -D / 2 + 0.6);
    b.cyl(0.08, 0.3, 0x1f2224, x - 0.11, Y + 1.3, -D / 2 + 0.35, PI / 2, 0, 0, 8);
    b.cyl(0.08, 0.3, 0x1f2224, x + 0.11, Y + 1.3, -D / 2 + 0.35, PI / 2, 0, 0, 8);
    b.m = 'flat';
  }
  const g = b.build();
  const sign = signMesh(textTexture(['MONSTER WATCH', 'deck open dawn to dusk · $5'], { w: 512, h: 256, bg: '#f2e7cb', fg: '#173c42', sizes: [78, 32], colors: ['#c43d1f'] }), 2, 1);
  sign.position.set(-W / 2 + 0.8, Y + 2.1, D / 2 + 0.1); sign.rotation.y = 0;
  const post = new Builder(); post.box(0.1, 2.6, 0.1, WOOD_D, -W / 2 + 0.05, Y + 1.0, D / 2 + 0.05); post.box(0.1, 2.6, 0.1, WOOD_D, -W / 2 + 1.55, Y + 1.0, D / 2 + 0.05);
  g.add(post.build(), sign);
  g.userData.floorY = Y + 0.11;
  return g;
}

export function giftShopModel() {
  const b = new Builder();
  b.box(4, 0.25, 3.4, 0x8b8a84, 0, 0.12, 0);
  b.box(3.6, 2.6, 3, 0xe8dcc0, 0, 1.55, 0);
  b.roof(3.8, 3.2, 1, 0x2f5d6a, 0, 2.85, 0, 0, 0.3, 0.12);
  b.box(2.6, 1.1, 0.1, 0x2a2a2a, 0, 1.6, -1.52);
  for (let k = 0; k < 6; k++) b.box(0.62, 0.08, 1.2, k % 2 ? 0xffffff : 0xe2483a, -1.55 + k * 0.62, 2.55, -1.95, -0.35, 0, 0);
  b.box(3.4, 0.9, 0.5, 0x7b5a3a, 0, 0.7, -1.8);
  // a plush monster on the roof
  b.ball(0.5, 0.35, 0.6, 0x5c8b4e, 0, 3.95, 0.2);
  for (let k = 0; k < 4; k++) b.ball(0.22 - k * 0.03, 0.22 - k * 0.03, 0.22 - k * 0.03, 0x5c8b4e, 0, 4.1 + k * 0.22, -0.35 - k * 0.12);
  b.ball(0.28, 0.24, 0.34, 0x5c8b4e, 0, 5.0, -0.85);
  b.ball(0.07, 0.07, 0.07, 0xffffff, -0.13, 5.08, -1.1); b.ball(0.07, 0.07, 0.07, 0xffffff, 0.13, 5.08, -1.1);
  const g = b.build();
  const sign = signMesh(textTexture(['GIFTS'], { w: 256, h: 128, bg: '#f2e7cb', fg: '#c43d1f', sizes: [80] }), 1.4, 0.7);
  sign.position.set(0, 3.3, -1.75); sign.rotation.y = PI;
  g.add(sign);
  return g;
}

export function museumModel() {
  const b = new Builder();
  b.box(12, 0.6, 9, 0xb9b4a6, 0, 0.3, 0);
  b.box(11, 5, 7, 0xe7dfcc, 0, 3.1, 0.8);
  b.prism(11.4, 7.4, 2, 0xcfc6b0, 0, 5.6, 0.8, PI / 2 * 0);
  b.roof(11.4, 7.4, 2, 0x5b4a3a, 0, 5.6, 0.8, 0, 0.3, 0.15);
  for (let k = 0; k < 6; k++) b.cyl(0.32, 4.6, 0xf1ebdd, -4.5 + k * 1.8, 2.9, -3.4, 0, 0, 0, 10);
  b.box(11.4, 0.5, 1.2, 0xe7dfcc, 0, 5.4, -3.3);
  b.prism(11.4, 1.6, 1.2, 0xe7dfcc, 0, 5.65, -3.3);
  for (let k = 0; k < 4; k++) b.box(6, 0.2, 0.6, 0xb9b4a6, 0, 0.1 + k * 0.2 - 0.6, -4.2 - k * 0.5);
  b.box(1.8, 3, 0.1, 0x3a2f24, 0, 2.1, -2.75);
  const g = b.build();
  const sign = signMesh(textTexture(['HOLLOWMERE', 'MONSTER MUSEUM'], { w: 1024, h: 256, bg: '#173c42', fg: '#f6efe0', sizes: [96, 64], colors: ['#f6efe0', '#ffd35c'] }), 6, 1.5);
  sign.position.set(0, 4.6, -4.05); sign.rotation.y = PI;
  g.add(sign);
  return g;
}

// ---------- pumps ----------
export const PUMP_SIZE = [0.5, 1.0, 1.6, 2.0, 2.8, 4.0, 5.0, 6.2];   // spacing radius
export function pumpModel(t) {
  const b = new Builder();
  let lightY = 0.6, smoke = null;
  if (t === 0) {
    b.cyl(0.4, 0.2, 0xf2c230, 0, 0.02, 0, 0, 0, 0, 12);
    b.cyl(0.13, 0.28, 0x1f1f1f, 0, 0.25, 0, 0, 0, 0, 8);
    b.torus(0.18, 0.025, 0x2b5fa8, 0.12, 0.13, 0.1, PI / 2, 0, 0, 4, 10);
    lightY = 0.5;
  } else if (t === 1) {
    for (const s of [-1, 1]) b.cyl(0.28, 1.4, 0x2b62a8, s * 0.45, 0, 0, PI / 2, 0, 0, 10);
    for (let k = 0; k < 4; k++) b.box(1.5, 0.06, 0.28, WOOD_L, 0, 0.3, -0.45 + k * 0.3);
    b.m = 'metal';
    b.box(0.08, 0.6, 0.9, 0xd9452b, -0.45, 0.62, 0); b.box(0.08, 0.6, 0.9, 0xd9452b, 0.45, 0.62, 0);
    b.box(0.6, 0.45, 0.55, 0x2d2d2d, 0, 0.58, 0);
    b.box(0.5, 0.22, 0.35, 0xd9452b, 0, 0.92, 0.1);
    b.cyl(0.08, 0.4, 0x777777, 0, 0.5, -0.45, PI / 2, 0, 0, 8);
    b.m = 'flat';
    lightY = 1.2;
  } else if (t === 2) {
    for (const s of [-1, 1]) { b.cyl(0.38, 2.6, 0x9aa1a5, s * 0.85, 0, 0, PI / 2, 0, 0, 10); b.cone(0.38, 0.5, 0x9aa1a5, s * 0.85, 0, -1.55, -PI / 2, 0, 0, 10); }
    b.box(2.4, 0.12, 2.6, 0x5a5f61, 0, 0.38, 0);
    b.m = 'metal';
    b.box(1.4, 0.9, 1.3, 0x3d8b4f, 0, 0.9, 0.2);
    b.box(1.45, 0.12, 1.35, 0x2f6b3d, 0, 1.4, 0.2);
    b.cyl(0.09, 1.2, 0x333333, 0.5, 1.9, 0.5, 0, 0, 0, 8);
    b.cyl(0.18, 0.6, 0x777777, 0, 0.7, -0.75, PI / 2, 0, 0, 10);
    b.m = 'flat';
    b.box(0.5, 0.3, 0.3, 0xb83a2a, -0.8, 0.6, 0.9);
    lightY = 1.8; smoke = new THREE.Vector3(0.5, 2.5, 0.5);
  } else if (t === 3) {
    b.box(2.6, 0.6, 3.6, 0x3b4246, 0, 0.05, 0);
    b.m = 'metal';
    b.box(2.0, 0.9, 2.2, 0xc8202a, 0, 0.8, 0.3);
    b.cyl(0.5, 1.4, 0xc9cfd2, 0, 1.0, -0.9, PI / 2, 0, 0, 12);
    b.torus(0.55, 0.12, 0x9a1b22, -0.9, 1.45, 0.9, 0, PI / 2, 0, 6, 14);
    b.cyl(0.07, 0.4, 0xffd35c, 0.7, 1.45, -0.2, 0, 0, 0, 8);
    b.cyl(0.22, 1.2, 0x9aa1a5, 0, 0.6, -1.9, PI / 2, 0, 0, 10);
    b.m = 'flat';
    for (const x of [-1.2, 1.2]) b.box(0.05, 0.5, 3.4, 0xd9d9d9, x, 0.6, 0);
    lightY = 2.0;
  } else if (t === 4) {
    b.box(3.6, 0.9, 5, 0xf08a1c, 0, 0.1, 0);
    b.box(3.6, 0.12, 5, 0x3a3a3a, 0, 0.6, 0);
    b.m = 'metal';
    b.box(2.2, 1.6, 2.4, 0xe2e2dc, 0, 1.45, 0.6);
    b.box(2.25, 0.15, 2.45, 0xf08a1c, 0, 2.3, 0.6);
    b.cyl(0.4, 2.6, 0x6c7377, 0, 0.2, -1.8, 0.3, 0, 0, 12);
    b.cyl(0.25, 1.4, 0x6c7377, 1.2, 1.6, -1, 0, 0, PI / 2, 10);
    b.m = 'flat';
    for (const x of [-1.75, 1.75]) b.box(0.05, 0.6, 4.8, 0xffd35c, x, 1.0, 0);
    b.cyl(0.06, 1.6, 0x333333, -1.3, 2.4, 1.8, 0, 0, 0, 6);
    lightY = 3.3; smoke = new THREE.Vector3(-1.3, 3.2, 1.8);
  } else if (t === 6) {
    // Quarry Mole: a yellow tracked dredge on a steel pontoon
    const Y = 0xe8b923;
    b.box(6.4, 1.2, 9, 0x4a5054, 0, 0.1, 0);
    b.box(6.4, 0.16, 9, 0x2e3336, 0, 0.78, 0);
    for (const x of [-2.4, 2.4]) b.box(1.1, 1.1, 7, 0x222222, x, 1.4, 0.2);
    b.m = 'metal';
    b.box(3.6, 2.4, 4.4, Y, 0, 2.2, 1.0);
    b.box(3.7, 0.2, 4.5, 0x3a3a3a, 0, 3.5, 1.0);
    b.cyl(0.9, 4.6, 0xc9cfd2, 0, 1.6, -3.3, PI / 2, 0, 0, 14);
    b.cone(1.0, 1.4, 0x8a8f92, 0, 1.6, -6.2, -PI / 2, 0, 0, 12);
    b.cyl(0.45, 2.6, 0x6c7377, 1.7, 3.2, 1.8, 0, 0, PI / 2, 10);
    b.m = 'glow'; b.box(2.4, 0.8, 0.08, 0x223344, 0, 2.8, -1.25); b.m = 'flat';
    b.cyl(0.1, 2.2, 0x333333, -1.4, 4.4, 2.6, 0, 0, 0, 8);
    for (const x of [-3.15, 3.15]) b.box(0.08, 0.8, 8.8, 0x1d1d1d, x, 1.3, 0);
    for (let k = 0; k < 6; k++) b.box(0.6, 0.3, 0.1, k % 2 ? Y : 0x1d1d1d, -1.5 + k * 0.6, 0.6, -4.52);
    lightY = 4.4; smoke = new THREE.Vector3(-1.4, 5.6, 2.6);
  } else if (t === 7) {
    // Glacier Breaker: a red icebreaker hull with a house-sized pump inside
    const R = 0xd23b2f, W = 0xf2f2ee;
    b.box(7.6, 1.8, 11.5, R, 0, 0.3, 0.6);
    b.prism(3.6, 7.6, 1.8, R, 0, -0.6, -6.9, 0);
    b.box(7.6, 0.2, 13, 0x2a2e31, 0, 1.25, 0);
    b.box(5.2, 3.2, 4.8, W, 0, 2.9, 2.4);
    b.box(4.2, 1.6, 3.2, W, 0, 5.2, 2.6);
    b.m = 'glow'; b.box(3.8, 0.7, 0.1, 0x223344, 0, 5.4, 0.98); b.m = 'flat';
    b.m = 'metal';
    for (const x of [-1.9, 1.9]) { b.cyl(1.1, 5, 0xc9cfd2, x, 2.2, -3.1, PI / 2, 0, 0, 14); b.cone(1.1, 1.2, 0xa8afb3, x, 2.2, -6.2, -PI / 2, 0, 0, 14); }
    b.cyl(0.55, 2.4, 0x2a2a2a, 0, 7.0, 3.4, 0, 0, 0, 12);
    b.cyl(0.6, 0.5, R, 0, 8.1, 3.4, 0, 0, 0, 12);
    b.m = 'flat';
    for (const x of [-3.85, 3.85]) b.box(0.08, 0.9, 11, 0xffd35c, x, 1.5, 0.6);
    lightY = 6.4; smoke = new THREE.Vector3(0, 8.6, 3.4);
  } else {
    b.box(5, 1.1, 7.5, 0x2a66c9, 0, 0.1, 0);
    b.box(5, 0.14, 7.5, 0x343a3e, 0, 0.72, 0);
    b.m = 'metal';
    for (const x of [-1.3, 1.3]) {
      b.cyl(0.9, 3.2, 0xd8dde0, x, 1.7, 0.4, PI / 2, 0, 0, 14);
      b.cone(0.9, 0.9, 0xb9c0c4, x, 1.7, -1.65, -PI / 2, 0, 0, 14);
      b.cyl(0.6, 0.6, 0x2a66c9, x, 1.7, 2.3, PI / 2, 0, 0, 14);
    }
    b.box(1.8, 1.6, 1.6, 0xf2f2ee, 0, 1.6, 2.9);
    b.m = 'glow'; b.box(1.6, 0.5, 0.1, 0x223344, 0, 2.0, 2.08); b.m = 'flat';
    b.cyl(0.6, 3.4, 0x6c7377, 0, 0.4, -3.6, 0.25, 0, 0, 12);
    b.cyl(0.05, 1.2, 0x333333, 0, 3.0, 3.2, 0, 0, 0, 6);
    for (const x of [-2.45, 2.45]) b.box(0.06, 0.7, 7.2, 0xffd35c, x, 1.1, 0);
    lightY = 3.8;
  }
  const g = b.build();
  const light = new THREE.Mesh(new THREE.SphereGeometry(t === 0 ? 0.06 : 0.1, 8, 6), MAT.on);
  light.position.y = lightY;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 4), MAT.flat);
  pole.position.y = lightY - 0.18;
  g.add(light);
  if (t > 0) g.add(pole);
  g.userData.light = light;
  g.userData.smoke = smoke;
  return g;
}

// ---------- people ----------
const SHIRTS = [0xd9583b, 0x3d7fb0, 0xe0b23a, 0x5b9a54, 0x9a5ab0, 0xe57fa0, 0x3aa39a, 0xf08a3c, 0x6b6fbf, 0xc9c2b0];
const SKINS = [0xf1c8a4, 0xd9a47c, 0xa8704a, 0x7a4a2c, 0xe8b894, 0x5c3a24];
const PANTS = [0x2e3d5c, 0x4a3b2e, 0x3d4a3a, 0x2b2b30, 0x6b5a46];
export function personModel(seed, withBucket = true, camera = false) {
  const shirt = SHIRTS[seed % SHIRTS.length], skin = SKINS[(seed * 7 + 3) % SKINS.length], pants = PANTS[(seed * 5 + 1) % PANTS.length];
  const hat = seed % 3 === 0 ? 0x8a6a3a : seed % 3 === 1 ? 0x2b2b2b : shirt;
  const root = new THREE.Group();
  const body = new Builder();
  body.box(0.44, 0.58, 0.26, shirt, 0, 1.14, 0);
  body.box(0.12, 0.08, 0.12, skin, 0, 1.47, 0);
  body.ball(0.17, 0.19, 0.17, skin, 0, 1.64, 0);
  if (seed % 4 === 3) body.ball(0.18, 0.12, 0.18, 0x4a3020, 0, 1.73, 0.02);
  else { body.cyl(0.19, 0.08, hat, 0, 1.77, 0, 0, 0, 0, 8); body.cyl(0.14, 0.14, hat, 0, 1.84, 0, 0, 0, 0, 8); }
  body.ball(0.025, 0.025, 0.025, 0x1a1a1a, -0.06, 1.67, -0.16, 0, 0, 0, 0);
  body.ball(0.025, 0.025, 0.025, 0x1a1a1a, 0.06, 1.67, -0.16, 0, 0, 0, 0);
  root.add(body.build());
  const limb = (w, h, col, extra) => {
    const g = new THREE.Group();
    const b = new Builder();
    b.box(w, h, w, col, 0, -h / 2, 0);
    if (extra) extra(b, h);
    g.add(b.build());
    return g;
  };
  const legL = limb(0.16, 0.86, pants), legR = limb(0.16, 0.86, pants);
  legL.position.set(-0.11, 0.86, 0); legR.position.set(0.11, 0.86, 0);
  const armL = limb(0.12, 0.6, shirt, (b, h) => b.box(0.1, 0.1, 0.1, skin, 0, -h - 0.03, 0));
  const armR = limb(0.12, 0.6, shirt, (b, h) => {
    b.box(0.1, 0.1, 0.1, skin, 0, -h - 0.03, 0);
    if (withBucket) { b.m = 'metal'; b.cyl(0.15, 0.26, 0xa2a9ad, 0, -h - 0.22, 0, 0, 0, 0, 10, 1.15); b.m = 'flat'; }
    if (camera) b.box(0.14, 0.1, 0.08, 0x1a1a1a, 0, -h - 0.05, -0.08);
  });
  armL.position.set(-0.29, 1.4, 0); armR.position.set(0.29, 1.4, 0);
  root.add(legL, legR, armL, armR);
  return { root, legL, legR, armL, armR };
}

// ---------- relics, set pieces and junk ----------
export function relicModel(kind) {
  const b = new Builder();
  let r = 0.6;   // interaction radius
  switch (kind) {
    case 'rod':
      b.cyl(0.02, 1.3, 0x2a2a2a, 0, 0.05, 0, 0, 0.3, PI / 2 - 0.05, 5);
      b.cyl(0.018, 0.9, 0x6b4a2c, 0.95, 0.05, 0.5, 0, -0.5, PI / 2, 5);
      b.m = 'metal'; b.cyl(0.07, 0.06, 0x9aa1a5, -0.45, 0.08, -0.1, 0, 0, PI / 2, 8); b.m = 'flat';
      r = 0.8; break;
    case 'tackle':
      b.box(0.55, 0.25, 0.32, 0x3f6e4a, 0, 0.12, 0, 0, 0.3, 0.08);
      b.box(0.3, 0.05, 0.04, 0x7a4a2a, 0, 0.27, 0, 0, 0.3, 0);
      for (let k = 0; k < 5; k++) b.ball(0.04, 0.03, 0.06, [0xff5a3a, 0xffd35c, 0x5ad1ff, 0xffffff, 0xff5aa0][k], 0.35 + k * 0.08, 0.03, 0.2 - k * 0.05);
      break;
    case 'camera':
      b.box(0.32, 0.22, 0.16, 0xe0b23a, 0, 0.11, 0, 0, 0.6, 0.1);
      b.cyl(0.07, 0.1, 0x1a1a1a, -0.1, 0.12, -0.12, PI / 2, 0.6, 0, 10);
      break;
    case 'rowboat':
      b.box(3.6, 0.12, 1.15, 0x4f7f9e, 0, 0.15, 0, 0, 0, 0.25);
      for (const s of [-1, 1]) b.box(3.8, 0.5, 0.1, 0x4f7f9e, 0, 0.42, s * 0.62, s * 0.35, 0, 0.25);
      b.box(0.1, 0.55, 1.3, 0xf1ebe0, 1.9, 0.42, 0, 0, 0, 0.25);
      b.box(0.9, 0.5, 0.1, 0x4f7f9e, -2.1, 0.5, 0.25, 0.35, 0.5, 0.25);
      b.box(0.9, 0.5, 0.1, 0x4f7f9e, -2.1, 0.5, -0.25, -0.35, -0.5, 0.25);
      for (const x of [-0.6, 0.8]) b.box(0.3, 0.06, 1.1, WOOD_L, x, 0.48, 0, 0, 0, 0.25);
      b.box(2.4, 0.05, 0.12, WOOD_L, 0.4, 0.2, 1.2, 0, 0.3, 0);
      r = 2.2; break;
    case 'scale':
      b.m = 'metal';
      b.ball(0.46, 0.05, 0.38, 0x4fa88a, 0, 0.05, 0, 0.1, 0.4, 0.05);
      for (let k = 0; k < 3; k++) b.ball(0.38 - k * 0.1, 0.06, 0.3 - k * 0.08, 0x6fd0aa, 0.04 * k, 0.07, 0, 0.1, 0.4, 0.05);
      b.m = 'flat'; break;
    case 'sedan':
      b.box(4.4, 0.75, 1.9, 0x8b5a3a, 0, 0.55, 0);
      b.box(2.3, 0.65, 1.7, 0x7a4e33, 0.2, 1.25, 0);
      b.m = 'glow'; b.box(2.0, 0.45, 1.72, 0x1d2a30, 0.2, 1.28, 0); b.m = 'flat';
      for (const [x, z] of [[-1.4, -0.95], [1.4, -0.95], [-1.4, 0.95], [1.4, 0.95]]) b.cyl(0.38, 0.28, 0x1d1d1d, x, 0.3, z, PI / 2, 0, 0, 10);
      b.box(4.5, 0.18, 1.95, 0x8f8f8f, 0, 0.3, 0);
      r = 2.6; break;
    case 'strongbox':
      b.box(0.7, 0.45, 0.5, 0x46524a, 0, 0.22, 0, 0, 0.4, 0);
      b.m = 'metal';
      for (const x of [-0.2, 0.2]) b.box(0.06, 0.47, 0.52, 0x6a6f72, x * Math.cos(0.4), 0.22, -x * Math.sin(0.4), 0, 0.4, 0);
      b.m = 'flat';
      for (let k = 0; k < 6; k++) b.cyl(0.05, 0.015, 0xd8b04a, 0.5 + (k % 3) * 0.1, 0.01, 0.2 + Math.floor(k / 3) * 0.12, 0, 0, 0, 8);
      break;
    case 'bottle':
      b.cyl(0.07, 0.3, 0x3d8f6a, 0, 0.07, 0, PI / 2, 0.4, 0, 8);
      b.cyl(0.03, 0.1, 0x3d8f6a, 0.17 * Math.cos(0.4), 0.07, -0.17 * Math.sin(0.4), 0, 0.4, PI / 2, 6);
      b.box(0.15, 0.04, 0.05, 0xf1e9d4, 0, 0.07, 0, 0, 0.4, 0);
      break;
    case 'hut':
      b.box(2.2, 2.2, 2.0, 0x8a3b2b, 0, 1.0, 0, 0.12, 0.3, 0.18);
      b.box(2.5, 0.12, 2.3, 0x9aa1a5, 0.1, 2.2, 0, 0.3, 0.3, 0.18);
      b.box(0.8, 1.5, 0.08, 0x5a2a20, -0.2, 0.8, -1.02, 0.12, 0.3, 0.18);
      b.cyl(0.08, 0.9, IRON, 0.6, 2.6, 0.5, 0.12, 0, 0.18, 6);
      r = 1.8; break;
    case 'bell':
      b.m = 'metal';
      b.cyl(0.3, 0.45, 0xb8863a, 0, 0.28, 0, 0.3, 0, 1.3, 12, 0.6);
      b.torus(0.32, 0.04, 0xa0742e, -0.2, 0.15, 0, 0, PI / 2, 1.3, 4, 12);
      b.m = 'flat';
      b.box(1.2, 0.18, 0.18, WOOD_D, 0.3, 0.1, 0.3, 0, 0.7, 0);
      r = 0.8; break;
    case 'wreck': {
      const hull = 0x5a2e24, deck = 0xc9bea2;
      b.base = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.1, 0, 0.2));
      b.box(8, 2.2, 4.2, hull, -4.4, 1, 0, 0, 0, 0.12);
      b.box(7.5, 2.2, 4.2, hull, 4.2, 1, 0.4, 0, 0.25, -0.1);
      b.prism(2.6, 4.2, 2.2, hull, 8.6, 0, 1.3, PI / 2);
      b.box(4, 1.8, 3, deck, -4, 2.9, 0, 0, 0, 0.12);
      b.box(3.5, 1.4, 3, deck, 4, 2.7, 0.5, 0, 0.25, -0.1);
      b.cyl(0.55, 4.5, 0x222222, -3.5, 5.2, 0, 0.2, 0, 0.3, 10);
      b.cyl(0.58, 0.6, 0xb83a2a, -3.85, 6.6, 0, 0.2, 0, 0.3, 10);
      b.torus(2.1, 0.18, WOOD_D, 0.2, 1.8, 2.7, 0, 0, 0, 5, 16);
      for (let k = 0; k < 8; k++) b.box(0.15, 4.0, 0.25, WOOD_D, 0.2, 1.8, 2.7, 0, 0, (k / 8) * PI);
      b.base = null;
      r = 7; break;
    }
    case 'circle': {
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * PI * 2;
        const h = 2.2 + (k % 3) * 0.7;
        b.box(0.9, h, 0.6, 0x8a877e - (k % 2) * 0x0a0a0a, Math.cos(a) * 5, h / 2 - 0.2, Math.sin(a) * 5, (k % 2 ? 0.08 : -0.05), -a, 0.04 * (k % 3));
      }
      b.box(2.2, 1.1, 1.3, 0x7a776f, 0, 0.45, 0);
      r = 6; break;
    }
    case 'sub': {
      b.base = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.15, 0.4, -0.25));
      b.cyl(1.1, 5, 0xe8b82a, 0, 1.0, 0, PI / 2, 0, 0, 14);
      b.ball(1.1, 1.1, 1.1, 0xe8b82a, 0, 1.0, -2.5, 0, 0, 0, 1);
      b.ball(1.1, 1.1, 1.4, 0xe8b82a, 0, 1.0, 2.5, 0, 0, 0, 1);
      b.box(1.0, 1.0, 1.6, 0xe8b82a, 0, 2.3, 0.3);
      b.m = 'glow';
      for (const z of [-1.5, 0, 1.4]) { b.cyl(0.25, 0.1, 0x1d2a30, 1.08, 1.1, z, 0, 0, PI / 2, 10); b.cyl(0.25, 0.1, 0x1d2a30, -1.08, 1.1, z, 0, 0, PI / 2, 10); }
      b.m = 'metal';
      b.cone(0.4, 0.7, 0x777777, 0, 1.0, 3.9, PI / 2, 0, 0, 8);
      for (let k = 0; k < 3; k++) b.box(0.1, 0.9, 0.2, 0x8a8a8a, 0, 1.0, 4.1, 0, 0, (k / 3) * PI * 2);
      b.m = 'flat';
      b.base = null;
      r = 3.6; break;
    }
    case 'lookout':
      b.box(0.5, 0.05, 0.5, 0x2f6b3d, 0, 0.45, 0);
      b.box(0.5, 0.55, 0.05, 0x2f6b3d, 0, 0.72, 0.25, 0.2, 0, 0);
      for (const [x, z] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) b.box(0.03, 0.45, 0.03, IRON, x, 0.22, z);
      b.cyl(0.06, 5, 0xd8d8d0, 1.4, 2.5, 0.6, 0, 0, 0, 6);
      b.box(1.1, 0.7, 0.04, 0xff6a2a, 1.95, 4.55, 0.6);
      for (const a of [0, 2.1, 4.2]) b.box(0.03, 1.2, 0.03, IRON, -0.8 + Math.cos(a) * 0.2, 0.55, -0.5 + Math.sin(a) * 0.2, Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2);
      b.box(0.24, 0.12, 0.16, 0x1f1f1f, -0.8, 1.2, -0.5);
      b.box(0.6, 0.35, 0.4, 0x7a5a3a, 0.5, 0.18, -0.6);
      r = 1.6; break;
    case 'helmet':
      b.m = 'metal';
      b.ball(0.36, 0.38, 0.36, 0xb08a4a, 0, 0.36, 0);
      b.cyl(0.42, 0.12, 0x9a7a3e, 0, 0.06, 0, 0, 0, 0, 12);
      b.m = 'glow';
      b.cyl(0.13, 0.08, 0x1d2a30, 0, 0.4, -0.34, PI / 2, 0, 0, 10);
      b.cyl(0.09, 0.08, 0x1d2a30, 0.32, 0.4, -0.08, 0, 0, PI / 2, 10);
      b.m = 'flat';
      break;
    case 'bellIcon': break;
    case 'egg':
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * PI * 2;
        b.ball(1.0, 1.5, 0.15, k % 2 ? 0xefe6cf : 0xe5dbc0, Math.cos(a) * 1.45, 1.1, Math.sin(a) * 1.45, -0.25, -a + PI / 2, 0);
      }
      b.ball(1.5, 0.6, 1.5, 0xe9dfc4, 0, 0.2, 0);
      b.ball(1.3, 0.2, 1.3, 0x6e8f4a, 0, 0.62, 0);
      for (let k = 0; k < 5; k++) b.ball(0.5, 0.1, 0.4, 0xe9dfc4, 2.4 + k * 0.4, 0.05, -1 + k * 0.6, 0, k, 0);
      r = 2.6; break;
    case 'paintings': {
      b.box(5, 3.4, 0.8, 0x6e665c, 0, 1.6, 0.3);
      const g0 = b.build();
      const tex = textTexture([], {
        w: 1024, h: 680, bg: '#7a6e5e', border: false,
        draw(ctx, w, h) {
          ctx.fillStyle = '#7a6e5e'; ctx.fillRect(0, 0, w, h);
          for (let k = 0; k < 400; k++) { ctx.fillStyle = `rgba(${60 + Math.random() * 40},${55 + Math.random() * 30},${45},0.25)`; ctx.fillRect(Math.random() * w, Math.random() * h, 6, 6); }
          ctx.strokeStyle = '#b5532e'; ctx.fillStyle = '#b5532e'; ctx.lineWidth = 14; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.ellipse(w / 2, h * 0.62, 150, 70, 0, 0, PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(w / 2 - 90, h * 0.55); ctx.quadraticCurveTo(w / 2 - 170, h * 0.2, w / 2 - 70, h * 0.18); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(w / 2 - 55, h * 0.18, 34, 22, 0, 0, PI * 2); ctx.fill();
          ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.arc(w / 2 - 45, h * 0.16, 6, 0, PI * 2); ctx.fill();
          ctx.strokeStyle = '#d9c9a0'; ctx.lineWidth = 7;
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * PI * 2, cx = w / 2 + Math.cos(a) * 330, cy = h * 0.6 + Math.sin(a) * 200;
            ctx.beginPath(); ctx.arc(cx, cy - 28, 10, 0, PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx, cy - 18); ctx.lineTo(cx, cy + 14); ctx.moveTo(cx - 16, cy - 8 - (k % 2) * 10); ctx.lineTo(cx, cy - 4); ctx.lineTo(cx + 16, cy - 8 - ((k + 1) % 2) * 10);
            ctx.moveTo(cx, cy + 14); ctx.lineTo(cx - 10, cy + 32); ctx.moveTo(cx, cy + 14); ctx.lineTo(cx + 10, cy + 32); ctx.stroke();
          }
        },
      });
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.05), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
      panel.position.set(0, 1.65, -0.11); panel.rotation.y = PI;
      g0.add(panel);
      g0.userData.r = 3;
      return g0;
    }
    case 'lure': {
      b.ball(0.5, 0.35, 0.5, 0x6e665c, 0, 0.15, 0);
      const g0 = b.build();
      const lure = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), MAT.gold); body.scale.set(1, 0.6, 2.2);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 8), MAT.gold); tail.rotation.x = -PI / 2; tail.position.z = 0.42;
      lure.add(body, tail);
      lure.position.y = 0.62; lure.rotation.y = 0.6;
      g0.add(lure);
      g0.userData.r = 0.8;
      g0.userData.spin = lure;
      return g0;
    }
    case 'skin': {
      const g0 = new THREE.Group();
      for (let k = 0; k < 14; k++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), MAT.skin);
        const t = k / 13;
        const rad = 0.95 - Math.abs(t - 0.35) * 0.9;
        s.scale.set(rad, rad * 0.45, 0.8);
        s.position.set(Math.sin(t * 4) * 1.6, rad * 0.3, -6 + t * 12);
        g0.add(s);
      }
      g0.userData.r = 6;
      return g0;
    }
    case 'prints': {
      const g0 = new THREE.Group();
      g0.userData.r = 3;
      g0.userData.prints = true;
      return g0;
    }
    default: {
      const m = relicModel2(kind);
      if (m) return m;
    }
  }
  const g = b.build();
  g.userData.r = r;
  return g;
}

export function footprintGeo() {
  const b = new Builder();
  b.ball(0.75, 0.04, 1.1, 0x2a2a22, 0, 0, 0, 0, 0, 0, 1);
  for (const a of [-0.45, 0, 0.45]) b.ball(0.24, 0.04, 0.42, 0x2a2a22, Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.25, 0, a, 0, 1);
  return b.single();
}

export function junkModel(kind) {
  const b = new Builder();
  switch (kind) {
    case 'tire': b.torus(0.38, 0.14, 0x1d1d1d, 0, 0.13, 0, PI / 2 - 0.2, 0, 0, 6, 14); break;
    case 'boot': b.box(0.14, 0.32, 0.14, 0x5a3a22, 0, 0.16, 0, 0, 0, 0.4); b.box(0.15, 0.12, 0.32, 0x5a3a22, 0.12, 0.06, -0.08, 0, 0, 0.1); break;
    case 'can': b.m = 'metal'; b.cyl(0.07, 0.24, 0xc23a2a, 0, 0.07, 0, PI / 2, 0.5, 0, 10); b.m = 'flat'; break;
    case 'bike':
      b.m = 'metal';
      b.torus(0.34, 0.03, 0x222222, -0.55, 0.04, 0, PI / 2, 0, 0, 4, 14); b.torus(0.34, 0.03, 0x222222, 0.55, 0.04, 0.1, PI / 2, 0, 0, 4, 14);
      b.box(1.1, 0.05, 0.05, 0x2b6fb0, 0, 0.06, 0.05, 0, -0.1, 0); b.box(0.05, 0.05, 0.6, 0x2b6fb0, 0.1, 0.06, 0.25);
      b.m = 'flat'; break;
    case 'cart':
      b.m = 'metal';
      b.box(0.9, 0.04, 0.6, 0x9aa1a5, 0, 0.45, 0, 0.2, 0, 0.5); b.box(0.04, 0.5, 0.6, 0x9aa1a5, -0.45, 0.6, 0, 0.2, 0, 0.5);
      b.box(0.9, 0.5, 0.04, 0x9aa1a5, 0, 0.6, 0.3, 0.2, 0, 0.5); b.box(0.9, 0.5, 0.04, 0x9aa1a5, 0, 0.6, -0.3, 0.2, 0, 0.5);
      b.m = 'flat'; break;
    case 'chair': b.box(0.5, 0.05, 0.5, 0xf2f2ee, 0, 0.1, 0, 1.2, 0, 0.2); b.box(0.5, 0.5, 0.05, 0xf2f2ee, 0, 0.3, 0.3, 1.2, 0, 0.2); break;
    case 'cone': b.cone(0.22, 0.6, 0xff6a2a, 0, 0.2, 0, 0, 0, 1.3, 8); b.cyl(0.14, 0.08, 0xffffff, 0.1, 0.2, 0, 0, 0, 1.3, 8); break;
    case 'tv': b.box(0.6, 0.45, 0.45, 0x5a4a3a, 0, 0.22, 0, 0, 0.3, 0.15); b.box(0.45, 0.33, 0.04, 0x2a3036, -0.05, 0.24, -0.22, 0, 0.3, 0.15); break;
    case 'duck': b.ball(0.15, 0.12, 0.2, 0xffd22a, 0, 0.1, 0); b.ball(0.09, 0.09, 0.09, 0xffd22a, 0, 0.25, -0.1); b.cone(0.04, 0.08, 0xff7a2f, 0, 0.24, -0.2, -PI / 2, 0, 0, 6); break;
    case 'anchor':
      b.m = 'metal';
      b.cyl(0.05, 1.0, 0x4a4d50, 0, 0.06, 0, 0, 0, PI / 2 - 0.1, 6);
      b.torus(0.3, 0.05, 0x4a4d50, 0.45, 0.06, 0, PI / 2, 0, 0, 4, 10, PI);
      b.torus(0.1, 0.03, 0x4a4d50, -0.55, 0.06, 0, PI / 2, 0, 0, 4, 8);
      b.m = 'flat'; break;
    default: b.box(0.3, 0.3, 0.3, 0x777777, 0, 0.15, 0);
  }
  const g = b.build();
  g.userData.r = 0.55;
  return g;
}

// ---------- springs ----------
const rockG = rockGeo(3);
export function springModel() {
  const g = new THREE.Group();
  const ring = new Builder();
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * PI * 2;
    ring.add(rockG, 0x6b665e, Math.cos(a) * 1.1, 0.1, Math.sin(a) * 1.1, 0, a, 0, 0.35, 0.3, 0.35);
  }
  ring.box(1.2, 0.02, 1.2, 0x1e2a28, 0, 0.02, 0, 0, PI / 4, 0);
  g.add(ring.build());
  return g;
}
export function capModel() {
  const b = new Builder();
  b.cyl(0.75, 0.5, 0x9a9890, 0, 0.25, 0, 0, 0, 0, 14);
  b.m = 'metal';
  b.cyl(0.08, 0.35, 0x6a6f72, 0, 0.6, 0, 0, 0, 0, 8);
  b.torus(0.28, 0.04, 0xc03a2b, 0, 0.8, 0, PI / 2, 0, 0, 4, 12);
  for (let k = 0; k < 3; k++) b.box(0.56, 0.03, 0.03, 0xc03a2b, 0, 0.8, 0, 0, (k / 3) * PI, 0);
  b.m = 'flat';
  return b.build();
}

// ---------- the creature ----------
export function creatureModel(pal = {}) {
  const root = new THREE.Group();
  const GREEN = pal.body ?? 0x5c8b4e, DARK = pal.dark ?? 0x4a7741, BELLY = pal.belly ?? 0xd3c88e;
  const MOSS1 = pal.moss1 ?? 0x6d9a45, MOSS2 = pal.moss2 ?? 0x3f6a34, NECK2 = pal.neck2 ?? 0x5a874c, SNOUT = pal.snout ?? 0x6a9a58;
  const b = new Builder();
  b.ball(2.4, 1.5, 3.2, GREEN, 0, 1.3, 0.4, 0, 0, 0, 2);
  b.ball(2.0, 1.0, 2.7, BELLY, 0, 0.95, 0.1, 0, 0, 0, 1);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * PI * 2;
    b.ball(0.7 + (k % 3) * 0.2, 0.25, 0.8, k % 2 ? MOSS1 : MOSS2, Math.cos(a) * 1.2, 2.45 + Math.sin(k) * 0.1, 0.4 + Math.sin(a) * 1.8, 0.2 * Math.cos(a), a, 0, 0);
  }
  for (let k = 0; k < 6; k++) b.cone(0.22, 0.6, DARK, 0, 2.75 - Math.abs(k - 2.5) * 0.12, -1.4 + k * 0.85, -0.2, 0, 0, 5);
  for (const [x, z, a] of [[-2.2, -1.4, 0.5], [2.2, -1.4, -0.5], [-2.0, 2.0, -0.4], [2.0, 2.0, 0.4]]) b.ball(1.2, 0.2, 0.65, DARK, x, 0.4, z, 0, a, x > 0 ? -0.2 : 0.2);
  b.cone(1.0, 3.4, GREEN, 0, 1.0, 4.6, PI / 2 + 0.15, 0, 0, 8);
  b.ball(0.35, 0.3, 0.35, DARK, 0, 0.55, 6.3);
  root.add(b.build());
  // neck: 9 balls, positioned by pose()
  const neck = [];
  for (let k = 0; k < 9; k++) {
    const r = 0.8 - k * 0.04;
    const m = new THREE.Mesh(G.sph(1), MAT.flat);
    const nb = new Builder(); nb.ball(r, r, r, k % 2 ? GREEN : NECK2, 0, 0, 0, 0, 0, 0, 1);
    m.geometry = nb.single();
    m.castShadow = true;
    root.add(m);
    neck.push(m);
  }
  const head = new THREE.Group();
  const hb = new Builder();
  hb.ball(0.8, 0.65, 1.0, GREEN, 0, 0, 0, 0, 0, 0, 2);
  hb.ball(0.6, 0.45, 0.65, SNOUT, 0, -0.12, -0.75, 0, 0, 0, 1);
  hb.ball(0.07, 0.05, 0.05, 0x1a1a1a, -0.18, -0.02, -1.35, 0, 0, 0, 0); hb.ball(0.07, 0.05, 0.05, 0x1a1a1a, 0.18, -0.02, -1.35, 0, 0, 0, 0);
  hb.cone(0.12, 0.35, DARK, -0.3, 0.62, 0.15, -0.3, 0, -0.3, 5); hb.cone(0.12, 0.35, DARK, 0.3, 0.62, 0.15, -0.3, 0, 0.3, 5);
  hb.torus(0.32, 0.03, 0x2a3a24, 0, -0.32, -0.95, 0.4, 0, PI, 3, 10, PI);
  head.add(hb.build());
  const eyes = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    const e = new Builder(); e.ball(0.24, 0.24, 0.2, 0xf4f1e6, 0, 0, 0, 0, 0, 0, 1); e.ball(0.12, 0.13, 0.1, 0x161616, 0, 0.01, -0.13, 0, 0, 0, 1); e.ball(0.04, 0.04, 0.03, 0xffffff, 0.04, 0.06, -0.21, 0, 0, 0, 0);
    eye.add(e.build());
    eye.position.set(s * 0.42, 0.25, -0.45);
    head.add(eye);
    eyes.push(eye);
  }
  head.scale.setScalar(1.35);
  root.add(head);
  const creature = { root, neck, head, eyes, raise: 0, look: 0, blink: 0 };
  poseCreature(creature, 0, 0);
  return creature;
}

// raise: 0 = asleep with the head on the ground, 1 = neck up. look: head turn.
export function poseCreature(c, raise, t, look = 0) {
  const p0 = new THREE.Vector3(0, 1.9, -2.2);
  const restTip = new THREE.Vector3(0.6, 0.55, -7.0), upTip = new THREE.Vector3(0, 6.2, -5.0);
  const tip = restTip.clone().lerp(upTip, raise);
  tip.x += Math.sin(t * 0.7) * 0.25 * raise + look * 1.2;
  tip.y += Math.sin(t * 1.3) * 0.12 * raise;
  const ctrl = new THREE.Vector3(0, 2.2 + raise * 3.4, -4.2 + raise * 0.4);
  for (let k = 0; k < c.neck.length; k++) {
    const u = (k + 1) / (c.neck.length + 1);
    const a = p0.clone().lerp(ctrl, u), bb = ctrl.clone().lerp(tip, u);
    c.neck[k].position.copy(a.lerp(bb, u));
  }
  c.head.position.copy(tip);
  c.head.rotation.set(-0.15 + (1 - raise) * 0.1, look * 0.6 + Math.sin(t * 0.5) * 0.15 * raise, (1 - raise) * 0.35);
  const open = 1 - c.blink;
  for (const e of c.eyes) e.scale.set(1, Math.max(0.08, open * (0.15 + raise * 0.85)), 1);
}

// ---------- first-person held items ----------
export function heldModel(kind) {
  const b = new Builder();
  const sleeve = 0x55708a, skin = 0xe3b08a;
  const arm = (x, y, z, rx = 0.2) => { b.cyl(0.055, 0.42, sleeve, x, y - 0.12, z + 0.2, PI / 2 - rx, 0, 0, 7); b.box(0.09, 0.1, 0.12, skin, x, y - 0.06, z - 0.02); };
  let water = null;
  switch (kind) {
    case 'mug':
      arm(0.02, 0, 0.05);
      b.cup(0.05, 0.11, 0xe9e5da, 0, 0.02, -0.03, 0, 0, 0, 12, 0.12, 0.12);
      b.torus(0.05, 0.006, 0x2f5d8a, 0, 0.075, -0.03, PI / 2, 0, 0, 3, 14);
      b.torus(0.03, 0.009, 0xe9e5da, 0.06, 0.02, -0.03, 0, 0, 0, 4, 10, PI);
      water = { r: 0.044, y0: -0.02, y1: 0.066, x: 0, z: -0.03 };
      break;
    case 'pan':
      arm(0.13, 0, -0.07);
      b.m = 'metal';
      b.cup(0.12, 0.08, 0xbfc3c6, -0.1, 0.0, -0.1, 0, 0, 0, 16, 0.08, 0.12);
      b.box(0.05, 0.02, 0.025, 0x9ea3a6, 0.035, 0.025, -0.1);
      b.m = 'flat';
      b.box(0.15, 0.024, 0.032, 0x1f1f1f, 0.13, 0.03, -0.095, 0, 0, 0.12);
      water = { r: 0.108, y0: -0.028, y1: 0.034, x: -0.1, z: -0.1 };
      break;
    case 'bucket':
      arm(0, 0.21, -0.03, -0.3);
      b.m = 'metal';
      b.cup(0.15, 0.24, 0xa2a9ad, 0, -0.12, -0.05, 0, 0, 0, 14, 0.07, 0.08);
      b.torus(0.18, 0.008, 0x8a9195, 0, -0.01, -0.05, PI / 2, 0, 0, 3, 16);
      b.torus(0.16, 0.007, 0x6a7175, 0, 0.0, -0.05, 0, 0, 0, 3, 12, PI);
      b.m = 'flat';
      water = { r: 0.138, y0: -0.215, y1: -0.015, x: 0, z: -0.05 };
      break;
    case 'yoke':
      b.box(1.3, 0.05, 0.06, WOOD_L, 0, 0.2, 0.35);
      for (const s of [-1, 1]) {
        b.m = 'metal';
        b.cup(0.17, 0.26, 0xa2a9ad, s * 0.5, -0.32, 0.0, 0, 0, 0, 14, 0.07, 0.08);
        b.m = 'flat';
        b.box(0.01, 0.55, 0.01, 0x4a3a2a, s * 0.5, -0.02, 0.17);
      }
      arm(0.25, 0.12, 0.25, 0.6);
      water = { r: 0.157, y0: -0.43, y1: -0.2, x: 0.5, z: 0.0, twin: true };
      break;
    case 'barrel':
      for (const x of [-0.25, 0.25]) b.box(0.04, 0.04, 0.6, 0x9a1f1f, x, -0.05, 0.2, -0.5, 0, 0);
      b.cup(0.26, 0.62, 0x2e6fa3, 0, -0.42, -0.2, 0.25, 0, 0, 14, 0.06, 0.05);
      b.m = 'metal'; for (const y of [-0.62, -0.25]) b.torus(0.265, 0.012, 0x24323c, 0, y, -0.2 - (y + 0.42) * 0.25, PI / 2 + 0.25, 0, 0, 3, 16); b.m = 'flat';
      arm(-0.25, 0.0, 0.2, 0.5); arm(0.25, 0.0, 0.2, 0.5);
      water = { r: 0.24, y0: -0.7, y1: -0.13, x: 0, z: -0.2 - 0.07, tilt: 0.25 };
      break;
    case 'tank':
      b.m = 'metal';
      b.cyl(0.03, 0.7, 0x9aa1a5, 0, -0.02, -0.25, PI / 2 - 0.25, 0, 0, 8);
      b.cyl(0.06, 0.12, 0x3a3d40, 0, -0.1, 0.05, PI / 2 - 0.25, 0, 0, 8);
      b.m = 'flat';
      b.box(0.05, 0.12, 0.05, 0xf08a1c, 0, -0.17, 0.08);
      b.torus(0.25, 0.02, 0x26332f, 0.28, -0.18, 0.25, 0.3, 0.4, 0, 4, 10, PI * 1.2);
      arm(0, -0.05, 0.12, 0.3);
      break;
    case 'cap':
      arm(0.02, 0.05, 0.08);
      b.cyl(0.18, 0.12, 0x9a9890, 0, -0.08, -0.08, 0, 0, 0, 14);
      b.m = 'metal'; b.torus(0.08, 0.012, 0xc03a2b, 0, 0.0, -0.08, PI / 2, 0, 0, 3, 10); b.m = 'flat';
      break;
    default:
      arm(0.02, 0.05, 0.08);
  }
  const g = b.build(false);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  if (water) {
    const make = (x) => {
      const w = new THREE.Mesh(new THREE.CircleGeometry(water.r, 16), MAT.water);
      w.rotation.x = -PI / 2 + (water.tilt || 0);
      w.position.set(x, water.y0, water.z);
      g.add(w);
      return w;
    };
    g.userData.water = [make(water.x)];
    if (water.twin) g.userData.water.push(make(-water.x));
    g.userData.wy = [water.y0, water.y1];
  }
  return g;
}

export function heldPump(t) {
  const g = new THREE.Group();
  const m = pumpModel(t);
  const s = [0.32, 0.18, 0.11, 0.085, 0.06, 0.042, 0.033, 0.027][t];
  m.scale.setScalar(s);
  m.position.set(0, -0.12, -0.08);
  m.rotation.y = 0.5;
  m.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  g.add(m);
  const arm = heldModel('none');
  g.add(arm);
  return g;
}
