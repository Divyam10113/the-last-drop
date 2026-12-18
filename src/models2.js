// Models for Cinder Quarry and Frostjaw Tarn: discoveries, set pieces and the two endings.
// Same conventions as models.js: local +y is up, models face -z.
import * as THREE from 'three';
import { Builder, MAT } from './build.js';

const PI = Math.PI;
const WOOD = 0x7b5a3a, WOOD_D = 0x5e4229, WOOD_L = 0x9b7a52, IRON = 0x3a3d40, RUST = 0x8a4a2a, RUST_D = 0x6b3a22;

// returns a Group, or null if the kind isn't one of these
export function relicModel2(kind) {
  const b = new Builder();
  let r = 0.6;
  switch (kind) {
    // ---------------- Cinder Quarry ----------------
    case 'hardhat':
      b.ball(0.2, 0.15, 0.24, 0xe8b923, 0, 0.1, 0, 0.1, 0.4, 0.2, 1);
      b.cyl(0.27, 0.025, 0xd9a91c, 0, 0.02, 0, 0.1, 0, 0.2, 12);
      b.box(0.06, 0.06, 0.06, 0xf6efe0, 0, 0.2, -0.17, 0.1, 0.4, 0.2);
      break;
    case 'pickaxe':
      b.cyl(0.03, 0.95, WOOD_L, 0, 0.04, 0, 0, 0.6, PI / 2 - 0.05, 6);
      b.m = 'metal';
      b.box(0.7, 0.06, 0.07, 0x6a6f72, -0.44, 0.06, 0.26, 0, 0.6 + PI / 2, 0.1);
      b.m = 'flat';
      r = 0.7; break;
    case 'lamp':
      b.m = 'metal';
      b.cyl(0.08, 0.22, 0xb08a4a, 0, 0.11, 0, 0, 0, 0, 10);
      b.cyl(0.11, 0.05, 0xb08a4a, 0, 0.25, -0.06, PI / 2, 0, 0, 12);
      b.cyl(0.015, 0.12, 0x6a6f72, 0, 0.3, 0.06, 0, 0, 0, 5);
      b.m = 'glow'; b.cyl(0.08, 0.02, 0x4a3a20, 0, 0.25, -0.09, PI / 2, 0, 0, 12); b.m = 'flat';
      break;
    case 'watch':
      b.m = 'metal';
      b.cyl(0.08, 0.025, 0xd8b04a, 0, 0.015, 0, 0, 0, 0, 14);
      b.torus(0.03, 0.008, 0xd8b04a, 0, 0.015, -0.1, PI / 2, 0, 0, 4, 8);
      b.m = 'flat';
      b.cyl(0.066, 0.005, 0xf3ecd8, 0, 0.03, 0, 0, 0, 0, 14);
      b.box(0.004, 0.003, 0.045, 0x1a1a1a, 0.01, 0.034, -0.015, 0, 0.6, 0);
      r = 0.45; break;
    case 'railcart': {
      // a short twisted rail, with a tipped ore cart full of granite
      for (let k = 0; k < 9; k++) {
        const t = k / 8, a = t * PI;
        const x = -3 + Math.sin(a) * 1.8 * t, z = -2.5 + t * 5;
        b.box(1.5, 0.1, 0.22, WOOD_D, x, 0.05, z, 0, a * 0.7, 0);
      }
      b.m = 'metal';
      for (const s of [-0.5, 0.5]) for (let k = 0; k < 8; k++) {
        const t0 = k / 8, t1 = (k + 1) / 8;
        const x0 = -3 + Math.sin(t0 * PI) * 1.8 * t0 + s, z0 = -2.5 + t0 * 5, x1 = -3 + Math.sin(t1 * PI) * 1.8 * t1 + s, z1 = -2.5 + t1 * 5;
        b.box(0.08, 0.1, Math.hypot(x1 - x0, z1 - z0) + 0.05, 0x55585a, (x0 + x1) / 2, 0.14, (z0 + z1) / 2, 0, Math.atan2(x1 - x0, z1 - z0), 0);
      }
      b.m = 'flat';
      b.base = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, 0.3, 0.35));
      b.box(1.6, 0.9, 1.1, RUST, 0.6, 0.8, 0.5);
      b.box(1.4, 0.12, 0.95, RUST_D, 0.6, 1.2, 0.5);
      for (const [x, z] of [[0.1, 0.05], [1.1, 0.05], [0.1, 0.95], [1.1, 0.95]]) b.cyl(0.2, 0.1, IRON, x, 0.25, z, PI / 2, 0, 0, 10);
      for (let k = 0; k < 6; k++) b.ball(0.25 + (k % 3) * 0.06, 0.2, 0.25, 0x9c958a, 0.2 + (k % 3) * 0.4, 1.35, 0.2 + Math.floor(k / 3) * 0.5, k, k, 0, 0);
      b.base = null;
      r = 2.2; break;
    }
    case 'fossil': {
      // an ammonite spiral standing in a slab of rock
      b.box(4, 3.4, 1.2, 0x8a8278, 0, 1.6, 0.3);
      for (let k = 0; k < 26; k++) {
        const a = k * 0.42, rr = 0.15 + k * 0.055;
        b.ball(0.12 + k * 0.012, 0.12 + k * 0.012, 0.1, 0xd8c8a8, Math.cos(a) * rr, 1.7 + Math.sin(a) * rr, -0.32, 0, 0, a, 0);
      }
      r = 2.4; break;
    }
    case 'shovel': {
      // Old Ironjaw: a tracked steam shovel with a long boom
      const Y = 0xb8862a;
      b.box(3.2, 0.8, 4.4, IRON, 0, 0.4, 0);
      for (const s of [-1.5, 1.5]) b.box(0.7, 0.9, 4.8, 0x2a2a2a, s, 0.45, 0);
      b.box(3.4, 2.4, 3.4, Y, 0, 2.0, 0.4);
      b.box(3.5, 0.2, 3.5, RUST_D, 0, 3.3, 0.4);
      b.cyl(0.3, 1.8, 0x2a2a2a, 0.8, 4.1, 1.5, 0, 0, 0, 10);
      b.m = 'glow'; b.box(1.2, 0.7, 0.05, 0x1d2a30, -0.6, 2.4, -1.32); b.m = 'flat';
      b.box(0.5, 0.5, 6, RUST, 0, 3.6, -3.6, -0.55, 0, 0);
      b.box(0.35, 0.35, 3, RUST, 0, 4.5, -6.6, 0.9, 0, 0);
      b.box(1.5, 1.2, 1.3, RUST_D, 0, 2.6, -7.6, 0.4, 0, 0);
      for (let k = 0; k < 4; k++) b.cone(0.12, 0.4, 0x6a6f72, -0.55 + k * 0.37, 2.0, -8.1, PI / 2 + 0.4, 0, 0, 5);
      r = 4.5; break;
    }
    case 'loco': {
      const G = 0x2f5d4a;
      b.box(1.6, 0.3, 5, IRON, 0, 0.55, 0);
      b.cyl(0.75, 3, G, 0, 1.45, -0.6, PI / 2, 0, 0, 14);
      b.cyl(0.78, 0.15, 0xb08a4a, 0, 1.45, -2.1, PI / 2, 0, 0, 14);
      b.box(1.7, 1.9, 1.5, G, 0, 1.6, 1.6);
      b.box(1.8, 0.15, 1.7, 0x222222, 0, 2.6, 1.6);
      b.cyl(0.22, 0.9, 0x222222, 0, 2.5, -1.6, 0, 0, 0, 10);
      b.cyl(0.32, 0.25, 0x222222, 0, 3.0, -1.6, 0, 0, 0, 10, 1.4);
      b.m = 'metal';
      for (const z of [-1.6, -0.3, 1.0]) for (const s of [-1, 1]) b.cyl(0.42, 0.1, 0x8a1f1f, s * 0.82, 0.45, z, 0, 0, PI / 2, 12);
      b.m = 'flat';
      b.cyl(0.5, 0.02, 0xf3ecd8, 0, 1.45, -2.19, PI / 2, 0, 0, 14);
      b.box(0.08, 0.08, 0.01, 0x1a1a1a, -0.15, 1.55, -2.21); b.box(0.08, 0.08, 0.01, 0x1a1a1a, 0.15, 1.55, -2.21);
      b.torus(0.18, 0.025, 0x1a1a1a, 0, 1.38, -2.21, 0, 0, PI, 3, 8, PI);
      r = 3; break;
    }
    case 'nugget':
      b.m = 'metal';
      b.ball(0.16, 0.11, 0.13, 0xe8b923, 0, 0.09, 0, 0.3, 0.8, 0.2, 0);
      b.ball(0.09, 0.08, 0.1, 0xd9a91c, 0.1, 0.12, 0.05, 0.5, 0.1, 0.4, 0);
      b.m = 'flat';
      r = 0.45; break;
    case 'geode': {
      const g0 = new THREE.Group();
      for (let k = 0; k < 2; k++) {
        const half = new Builder();
        half.ball(1.6, 1.3, 1.6, 0x7a7266, 0, 1.2, 0, 0, 0, 0, 1);
        const m = half.build();
        m.position.set(k ? 1.4 : -1.4, 0, 0); m.rotation.z = k ? -0.9 : 0.9;
        g0.add(m);
      }
      const cry = new Builder();
      cry.m = 'glow';
      for (let k = 0; k < 22; k++) {
        const a = k * 1.7, s = k % 2 ? 1 : -1;
        cry.cone(0.14, 0.6 + (k % 4) * 0.15, k % 3 ? 0x9a5ad8 : 0xc28af0, s * (0.9 + Math.sin(a) * 0.35), 1.0 + Math.cos(a) * 0.6, Math.sin(a * 1.3) * 0.9, Math.cos(a), 0, s * 1.2, 5);
      }
      const cm = cry.build();
      g0.add(cm);
      g0.userData.r = 3;
      return g0;
    }
    case 'mapplate':
      b.m = 'metal';
      b.box(0.6, 0.03, 0.42, 0xb8863a, 0, 0.03, 0, 0.05, 0.3, 0.03);
      b.m = 'flat';
      for (let k = 0; k < 7; k++) b.box(0.08 + (k % 3) * 0.04, 0.005, 0.015, 0x6b4a1e, -0.2 + k * 0.06, 0.05, -0.1 + Math.sin(k) * 0.1, 0.05, 0.3 + k * 0.3, 0.03);
      r = 0.55; break;
    case 'wellies':
      for (const sx of [-0.12, 0.12]) {
        b.box(0.13, 0.36, 0.14, 0x2f5a3a, sx, 0.18, 0, 0, 0.3 + sx, sx * 0.4);
        b.box(0.14, 0.1, 0.28, 0x2f5a3a, sx + 0.04, 0.05, -0.08, 0, 0.3 + sx, sx * 0.4);
      }
      r = 0.5; break;
    case 'lunchpail':
      b.m = 'metal';
      b.cyl(0.14, 0.22, 0x8a8f92, 0, 0.11, 0, 0, 0, 0, 12);
      b.cyl(0.15, 0.04, 0x6a6f72, 0, 0.24, 0, 0, 0, 0, 12);
      b.torus(0.13, 0.012, 0x55585a, 0, 0.27, 0, 0, 0.4, 0, 4, 10, PI);
      b.m = 'flat';
      r = 0.5; break;
    case 'dynamite':
      b.box(0.8, 0.45, 0.5, WOOD_L, 0, 0.22, 0, 0, 0.5, 0);
      b.box(0.82, 0.08, 0.52, WOOD_D, 0, 0.12, 0, 0, 0.5, 0);
      b.box(0.5, 0.18, 0.01, 0xc23a2a, 0.06, 0.3, -0.26 * Math.cos(0.5), 0, 0.5, 0);
      b.box(0.85, 0.05, 0.55, WOOD, 0.1, 0.5, 0.1, 0.25, 0.5, 0.05);
      r = 0.7; break;
    case 'canary':
      b.m = 'metal';
      b.cyl(0.2, 0.03, 0xb08a4a, 0, 0.02, 0, 0, 0, 0, 12);
      for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; b.box(0.012, 0.38, 0.012, 0xc8a050, Math.cos(a) * 0.19, 0.21, Math.sin(a) * 0.19); }
      b.ball(0.2, 0.12, 0.2, 0xb08a4a, 0, 0.4, 0, 0, 0, 0, 1);
      b.torus(0.06, 0.012, 0xb08a4a, 0, 0.55, 0, 0, 0, 0, 4, 8);
      b.m = 'flat';
      b.box(0.004, 0.14, 0.1, 0xc8a050, 0.19, 0.18, 0, 0, 0, 0.6);
      r = 0.5; break;
    case 'handcar': {
      b.base = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, 0, 0.08));
      b.box(1.5, 0.12, 2.4, WOOD_D, 0, 0.6, 0);
      b.m = 'metal';
      for (const [x, z] of [[-0.6, -0.8], [0.6, -0.8], [-0.6, 0.8], [0.6, 0.8]]) b.cyl(0.3, 0.08, 0x3a3d40, x, 0.32, z, 0, 0, PI / 2, 12);
      b.box(0.12, 1.1, 0.12, 0x55585a, 0, 1.2, 0);
      b.box(0.08, 0.08, 1.8, 0x55585a, 0, 1.78, 0, 0.25, 0, 0);
      for (const z of [-0.88, 0.88]) b.box(0.6, 0.06, 0.06, 0x55585a, 0, 1.78 + (z > 0 ? 0.22 : -0.22), z);
      b.m = 'flat';
      for (const x of [-0.6, 0.6]) b.box(0.08, 0.1, 4, 0x55585a, x, 0.05, 0);
      b.base = null;
      r = 1.5; break;
    }
    case 'dumptruck': {
      const Y = 0xd89a2a;
      b.base = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.05, 0, -0.06));
      b.box(2.2, 0.4, 5.6, 0x2a2a2a, 0, 0.75, 0);
      b.box(2.2, 1.6, 1.6, Y, 0, 1.75, -2.0);
      b.m = 'glow'; b.box(2.0, 0.6, 0.05, 0x1d2a30, 0, 2.2, -2.81); b.m = 'flat';
      b.box(2.4, 1.3, 3.4, RUST, 0, 1.7, 1.0, -0.18, 0, 0);
      b.box(2.2, 0.1, 3.2, RUST_D, 0, 2.3, 0.9, -0.18, 0, 0);
      for (const [x, z] of [[-1.05, -2], [1.05, -2], [-1.05, 1.4], [1.05, 1.4], [-1.05, 2.3], [1.05, 2.3]]) b.cyl(0.55, 0.4, 0x1d1d1d, x, 0.55, z, 0, 0, PI / 2, 12);
      b.base = null;
      r = 3; break;
    }
    case 'crane': {
      b.box(2.4, 0.5, 2.4, WOOD_D, 0, 0.25, 0);
      b.box(0.4, 7, 0.4, WOOD, 0, 3.7, 0);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1]]) b.box(0.18, 5, 0.18, WOOD_D, x * 0.6, 2.4, z * 0.6, z * 0.22, 0, -x * 0.22);
      b.box(0.3, 0.3, 9, WOOD, 0, 2.6, -3.8, -0.55, 0, 0);
      b.cyl(0.02, 3.5, 0x2a2a2a, 0, 4.1, -8.0, 0, 0, 0, 4);
      b.m = 'metal'; b.torus(0.22, 0.05, 0x55585a, 0, 2.35, -8.0, 0, 0, 0, 4, 10, PI); b.m = 'flat';
      b.box(1.6, 1.1, 1.3, 0x9c958a, 0, 0.5, -8.0, 0, 0.3, 0);
      r = 3.5; break;
    }
    case 'mitten':
      b.ball(0.11, 0.05, 0.15, 0xc23a2a, 0, 0.04, 0, 0, 0.6, 0, 1);
      b.ball(0.04, 0.035, 0.07, 0xc23a2a, 0.1, 0.035, -0.05, 0, 1.2, 0, 0);
      b.box(0.17, 0.05, 0.06, 0xf3ecd8, -0.05, 0.04, 0.13, 0, 0.6, 0);
      r = 0.45; break;
    case 'kettle':
      b.m = 'metal';
      b.ball(0.18, 0.15, 0.18, 0x2a2a2a, 0, 0.13, 0, 0, 0, 0, 1);
      b.cyl(0.07, 0.04, 0x2a2a2a, 0, 0.27, 0, 0, 0, 0, 8);
      b.cyl(0.03, 0.2, 0x2a2a2a, 0.2, 0.18, 0, 0, 0, -0.8, 6);
      b.torus(0.11, 0.012, 0x3a3a3a, 0, 0.3, 0, 0, 0.3, 0, 4, 10, PI);
      b.m = 'flat';
      r = 0.5; break;
    case 'snowcat': {
      const O = 0xe8762a;
      for (const x of [-1, 1]) b.box(0.6, 0.7, 3.6, 0x2a2a2a, x, 0.35, 0);
      b.box(1.8, 0.8, 3.2, O, 0, 1.05, 0.1);
      b.box(1.7, 1.0, 1.6, O, 0, 1.95, -0.4);
      b.m = 'glow'; b.box(1.5, 0.55, 0.05, 0x1d2a30, 0, 2.05, -1.22); b.m = 'flat';
      b.box(2.0, 0.6, 0.1, 0x9aa1a5, 0, 0.7, -1.95, -0.3, 0, 0);
      for (let k = 0; k < 3; k++) b.ball(0.7, 0.25, 0.6, 0xf3f6f8, -0.4 + k * 0.4, 2.5, -0.4 + k * 0.3, 0, k, 0, 0);
      r = 2.2; break;
    }
    case 'sardines':
      b.box(0.7, 0.4, 0.5, WOOD_L, 0, 0.2, 0, 0, 0.3, 0);
      b.m = 'metal';
      for (let k = 0; k < 6; k++) b.box(0.18, 0.03, 0.1, 0xa8b0b4, -0.4 + (k % 3) * 0.18 + 0.75, 0.02, -0.15 + Math.floor(k / 3) * 0.14, 0, k * 0.4, 0);
      b.m = 'flat';
      b.box(0.5, 0.15, 0.01, 0x3a6fa8, 0, 0.25, -0.26, 0, 0.3, 0);
      r = 0.7; break;
    case 'flute':
      b.cyl(0.03, 0.45, 0xece4cf, 0, 0.03, 0, 0, 0.7, PI / 2, 6);
      for (let k = 0; k < 4; k++) b.cyl(0.012, 0.01, 0x3a3328, -0.12 + k * 0.08, 0.06, 0, 0, 0, 0, 5);
      r = 0.45; break;
    // ---------------- Frostjaw Tarn ----------------
    case 'snowshoe':
      b.torus(0.32, 0.025, WOOD_L, 0, 0.03, 0, PI / 2, 0.3, 0, 4, 12);
      b.box(0.5, 0.01, 0.04, 0xd8c8a0, 0, 0.03, 0, 0, 0.3, 0); b.box(0.04, 0.01, 0.5, 0xd8c8a0, 0, 0.03, 0, 0, 0.3, 0);
      r = 0.6; break;
    case 'thermos':
      b.m = 'metal';
      b.cyl(0.09, 0.42, 0x3a6fa8, 0, 0.09, 0, PI / 2, 0.5, 0, 10);
      b.cyl(0.095, 0.1, 0xc8cdd0, 0.2 * Math.cos(0.5), 0.09, -0.2 * Math.sin(0.5), 0, 0.5, PI / 2, 10);
      b.m = 'flat';
      break;
    case 'iceaxe':
      b.cyl(0.025, 0.85, WOOD_L, 0, 0.42, 0, 0.25, 0, 0.12, 6);
      b.m = 'metal';
      b.box(0.5, 0.05, 0.06, 0x8a8f92, 0.1, 0.85, -0.1, 0.25, 0, 0.12);
      b.cone(0.03, 0.12, 0x8a8f92, -0.06, 0.0, 0.04, PI, 0, 0, 5);
      b.m = 'flat';
      r = 0.6; break;
    case 'flag':
      for (let k = 0; k < 9; k++) b.ball(0.35, 0.28, 0.35, 0x8a8f94, Math.cos(k) * 0.4, 0.15 + Math.floor(k / 3) * 0.32, Math.sin(k) * 0.4, k, k, 0, 0);
      b.cyl(0.04, 3.2, 0xd8d8d0, 0, 1.9, 0, 0, 0, 0, 6);
      b.box(1.0, 0.65, 0.03, 0xd23b2f, 0.52, 3.1, 0, 0, 0, 0.05);
      b.box(0.3, 0.3, 0.035, 0xf3ecd8, 0.45, 3.12, 0, 0, 0, 0.05);
      r = 1.4; break;
    case 'sled':
      for (const s of [-0.5, 0.5]) { b.box(0.06, 0.06, 2.6, WOOD_D, s, 0.06, 0); b.box(0.06, 0.3, 0.06, WOOD_D, s, 0.25, -1.3, -0.6, 0, 0); }
      b.box(1.1, 0.06, 2.3, WOOD_L, 0, 0.3, 0.1);
      for (let k = 0; k < 5; k++) b.box(0.45, 0.32, 0.38, k % 2 ? 0x8a6a3a : 0x7a5a32, (k % 2 ? 0.24 : -0.24), 0.5 + Math.floor(k / 4) * 0.34, -0.6 + (k % 4) * 0.45, 0, k * 0.2, 0);
      b.m = 'metal'; for (let k = 0; k < 6; k++) b.cyl(0.06, 0.03, 0xb8bec2, 0.8 + (k % 3) * 0.15, 0.02, 0.6 + Math.floor(k / 3) * 0.14, 0, 0, 0, 8); b.m = 'flat';
      r = 1.6; break;
    case 'skis':
      for (const s of [-1, 1]) b.box(0.09, 0.03, 2.0, 0xa83a2a, 0, 0.9, 0, 0.1, s * 0.45, PI / 2 - 0.25);
      for (const s of [-1, 1]) b.cyl(0.015, 1.3, 0x2a2a2a, s * 0.5, 0.6, 0.3, 0.2, 0, s * 0.15, 5);
      r = 1.1; break;
    case 'tent': {
      b.prism(2.6, 2.2, 1.7, 0xd86a2a, 0, 0, 0, PI / 2);
      b.box(0.05, 1.8, 0.05, WOOD_D, 0, 0.9, -1.3); b.box(0.05, 1.8, 0.05, WOOD_D, 0, 0.9, 1.3);
      b.box(0.9, 1.2, 0.04, 0x3a2a1a, 0, 0.55, -1.32);
      for (let k = 0; k < 4; k++) b.ball(0.5, 0.18, 0.4, 0xf3f6f8, -0.9 + k * 0.6, 0.1, 1.3 + (k % 2) * 0.4, 0, k, 0, 0);
      r = 1.8; break;
    }
    case 'photo':
      b.box(0.22, 0.01, 0.16, 0xf3ecd8, 0, 0.02, 0, 0.04, 0.5, 0.02);
      b.box(0.18, 0.012, 0.12, 0x6a6258, 0, 0.022, 0, 0.04, 0.5, 0.02);
      b.box(0.03, 0.013, 0.06, 0x3a3328, 0.02, 0.024, 0, 0.04, 0.9, 0.02);
      r = 0.45; break;
    case 'plane': {
      b.base = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.12, 0.5, -0.18));
      const R = 0xc23a2a, W = 0xe8e2d0;
      b.cyl(0.55, 5.2, R, 0, 1.1, 0, PI / 2, 0, 0, 10, 0.6);
      b.box(9, 0.12, 1.5, W, 0, 1.75, -0.6);
      b.box(3.2, 0.1, 0.9, W, 0, 1.3, 2.4);
      b.box(0.1, 1.1, 0.9, R, 0, 1.8, 2.5);
      b.m = 'metal'; b.cyl(0.08, 0.5, 0x555555, 0, 1.1, -2.75, PI / 2, 0, 0, 8);
      for (let k = 0; k < 2; k++) b.box(0.12, 1.6, 0.18, 0x8a8f92, 0, 1.1, -3.0, 0, 0, k * PI / 2);
      b.m = 'flat';
      for (const s of [-1, 1]) { b.box(0.35, 0.12, 2.4, 0x2a2a2a, s * 1.1, 0.1, -0.3); b.box(0.06, 0.9, 0.06, IRON, s * 1.0, 0.55, -0.3, 0, 0, s * 0.3); }
      b.base = null;
      r = 4.5; break;
    }
    case 'tooth':
      b.cone(0.12, 0.5, 0xf3eedc, 0, 0.1, 0, PI / 2 - 0.15, 0.6, 0, 6);
      b.ball(0.13, 0.1, 0.14, 0xefe8d2, -0.16, 0.1, 0.2, 0, 0.6, 0, 0);
      r = 0.5; break;
    case 'crystal': {
      const g0 = new THREE.Group();
      const ice = new THREE.MeshStandardMaterial({ color: 0x9fd8f0, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.78, emissive: 0x2a6a8a, emissiveIntensity: 0.35 });
      for (let k = 0; k < 13; k++) {
        const h = 1.6 + (k % 4) * 1.1, a = k * 2.4, d = 0.6 + (k % 5) * 0.55;
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.35 + (k % 3) * 0.1, h, 6), ice);
        m.position.set(Math.cos(a) * d, h / 2 - 0.1, Math.sin(a) * d);
        m.rotation.set(Math.sin(a) * 0.18, a, Math.cos(a) * 0.18);
        m.castShadow = true;
        g0.add(m);
      }
      g0.userData.r = 2.5;
      return g0;
    }
    case 'notebook':
      b.box(0.3, 0.05, 0.4, 0x4a6a3a, 0, 0.03, 0, 0.03, 0.4, 0);
      b.box(0.28, 0.04, 0.38, 0xf1e9d4, 0.01, 0.035, 0, 0.03, 0.4, 0);
      b.box(0.31, 0.012, 0.05, 0xc23a2a, 0, 0.065, 0.1, 0.03, 0.4, 0);
      r = 0.45; break;
    default:
      return null;
  }
  const g = b.build();
  g.userData.r = r;
  return g;
}

// colliders for the bigger set pieces: [lx, lz, radius]
export const SET_COLLIDERS = {
  railcart: [[0.6, 0.5, 0.9]], fossil: [[-1.4, 0.3, 0.7], [0, 0.3, 0.7], [1.4, 0.3, 0.7]],
  shovel: [[0, 0, 2.2], [0, -1.5, 1.6]], loco: [[0, -1.6, 0.9], [0, 0, 0.9], [0, 1.6, 0.9]], geode: [[-1.4, 0, 1.3], [1.4, 0, 1.3]],
  handcar: [[0, 0, 1.0]], dumptruck: [[0, -1.6, 1.2], [0, 1.2, 1.3]], crane: [[0, 0, 1.3], [0, -8, 1.1]], snowcat: [[0, 0, 1.4]],
    flag: [[0, 0, 0.6]], sled: [[0, 0, 0.7]], tent: [[0, -0.6, 0.9], [0, 0.6, 0.9]], plane: [[0, -0.8, 0.9], [0, 0.8, 0.9]],
};

// Big Bertha: the 1931 drill stuck in the floor of the Sump
export function drillModel() {
  const root = new THREE.Group();
  const b = new Builder();
  // derrick
  const legs = [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]];
  for (const [x, z] of legs) b.box(0.28, 9.5, 0.28, RUST_D, x * 0.62, 4.6, z * 0.62, z * 0.055, 0, -x * 0.055);
  for (let k = 0; k < 5; k++) {
    const y = 1.2 + k * 1.8, w = 2.9 - k * 0.32;
    for (const s of [-1, 1]) { b.box(w, 0.16, 0.16, RUST, 0, y, s * w / 2); b.box(0.16, 0.16, w, RUST, s * w / 2, y, 0); }
  }
  b.box(1.4, 0.5, 1.4, RUST_D, 0, 9.4, 0);
  // engine house
  b.box(3.4, 2.6, 2.4, 0x6b3f2a, 3.6, 1.3, 1.6, 0, -0.2, 0);
  b.box(3.6, 0.2, 2.6, 0x3a2a22, 3.6, 2.7, 1.6, 0, -0.2, 0);
  b.cyl(0.32, 3, 0x2a2a2a, 4.6, 3.8, 2.0, 0, 0, 0.06, 10);
  b.m = 'metal';
  b.cyl(1.1, 0.4, 0x5a5f61, 2.0, 1.4, 1.0, PI / 2, 0, 0, 14);
  // the lever
  b.box(0.15, 1.5, 0.15, 0x8a1f1f, 1.6, 1.0, -1.6, 0, 0, 0.5);
  b.ball(0.16, 0.16, 0.16, 0xc23a2a, 1.25, 1.7, -1.6, 0, 0, 0, 0);
  b.m = 'flat';
  root.add(b.build());
  // the drill string and bit, which the ending pulls out of the ground
  const bit = new Builder();
  bit.m = 'metal';
  bit.cyl(0.35, 10, 0x6a6f72, 0, 4, 0, 0, 0, 0, 10);
  for (let k = 0; k < 6; k++) bit.torus(0.42, 0.06, 0x8a8f92, 0, -0.6 + k * 0.4, 0, PI / 2, 0, 0, 4, 12);
  bit.cone(0.55, 1.2, 0x8a8f92, 0, -1.4, 0, PI, 0, 0, 8);
  bit.m = 'flat';
  const string = bit.build();
  root.add(string);
  root.userData.string = string;
  root.userData.r = 5;
  return root;
}

// a block of blue glacier ice with a sleeping creature inside
export function iceBlockModel() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xa8dcf0, roughness: 0.06, metalness: 0.05, transparent: true, opacity: 0.55, emissive: 0x1f5a78, emissiveIntensity: 0.3, depthWrite: false });
  const pieces = [];
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * PI * 2;
    const m = new THREE.Mesh(new THREE.BoxGeometry(5.5, 7 + (k % 3) * 1.5, 4.5), mat);
    m.position.set(Math.cos(a) * 5.2, 3 + (k % 2) * 0.6, Math.sin(a) * 6.2);
    m.rotation.set(Math.sin(k) * 0.12, -a, Math.cos(k * 1.3) * 0.1);
    m.renderOrder = 2;
    g.add(m);
    pieces.push({ m, a, v: new THREE.Vector3() });
  }
  const cap = new THREE.Mesh(new THREE.BoxGeometry(12, 2.2, 13), mat);
  cap.position.y = 7.2; cap.renderOrder = 2;
  g.add(cap);
  pieces.push({ m: cap, a: 0, v: new THREE.Vector3() });
  g.userData.pieces = pieces;
  return g;
}

// floating ice for the tarn: one instanced mesh of flat, irregular slabs
export function floeGeo() {
  const b = new Builder();
  b.cyl(1, 0.22, 0xeef6fa, 0, 0.02, 0, 0, 0, 0, 7);
  b.cyl(0.85, 0.06, 0xffffff, 0.05, 0.15, 0.04, 0, 0, 0, 7);
  return b.single();
}

// the steam that rises from the quarry once it is a hot spring
export const STEAM_COLOR = [0.92, 0.94, 0.95];
