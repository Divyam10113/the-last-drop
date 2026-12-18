// The valley: renderer, sky, light, terrain, lake surface, forests and day/night.
import * as THREE from 'three';
import { N, SIZE, HALF, CELL, L0, mulberry32, makeNoise, sstep } from './terrain.js';
import { SKY_VERT, SKY_FRAG, WATER_VERT, WATER_FRAG, patchTerrain, patchSway } from './shaders.js';
import { MAT, pineGeo, roundTreeGeo, bushGeo, rockGeo, tuftGeo, flowerGeo, reedGeo, stumpGeo, logGeo } from './build.js';
import { Particles } from './fx.js';
import { floeGeo } from './models2.js';

export const DAY_LEN = 600;   // seconds per in-game day

const C = (h) => new THREE.Color(h);

// Each site's season: ground colours, foliage, water, haze and weather.
export const THEMES = {
  summer: {
    ground: { GRASS: 0x5d8a3b, GRASS2: 0x86a94c, DIRT: 0x8a7352, ROCK: 0x7b756a, SNOW: 0xe8edf0, SAND: 0xb7a47d, PEBBLE: 0x958a76,
      SILT: 0x8d8263, SILT2: 0x6c684e, DEEP: 0x5a5946, PIT_W: 0x57534c, PIT_F: 0x4b4b41, LEAF: 0x4e4837 },
    snowLine: [62, 75], rockLine: [26, 46], dirt: 0.68,
    pine: {}, round: {}, bush: {}, tuft: {}, reed: {},
    trees: 1150, pineShare: 0.72, grass: 7000, flowerShare: 0.1, flowers: [0xffffff, 0xffe066, 0xc9a2ff, 0xff9fb8, 0xffb35c],
    reeds: 700, drowned: 120, lakeRocks: 1, water: [0x0e4b5e, 0x3aa39a],
    mtn: { forest: 0x3b5c37, rock: 0x6c6a64, snow: 0xe6ecf0, far: 0x52627a, snowAt: [150, 190], rockAt: [70, 140] },
    fog: 0.0024, haze: 0, weather: null,
  },
  autumn: {
    ground: { GRASS: 0x8c8b43, GRASS2: 0xb39b4b, DIRT: 0x8a6a48, ROCK: 0x8f857b, SNOW: 0xe8edf0, SAND: 0xa59c8a, PEBBLE: 0x8e8679,
      SILT: 0x857d6e, SILT2: 0x6e675d, DEEP: 0x615a52, PIT_W: 0x8a7f76, PIT_F: 0x6a6056, LEAF: 0x8a5a2a },
    snowLine: [80, 95], rockLine: [18, 36], dirt: 0.6,
    pine: { cones: [0x2c4f33, 0x31573a, 0x375f40] }, round: { leaves: [0xd9822b, 0xe0b23a, 0xc4532a] }, bush: { bush: [0xb0602a, 0xc98a34] },
    tuft: { grass: [0xb8a050, 0x9c8a42] }, reed: { reed: 0xa08a52 },
    trees: 950, pineShare: 0.35, grass: 5000, flowerShare: 0.02, flowers: [0xffe066, 0xffb35c],
    reeds: 250, drowned: 0, lakeRocks: 1.6, water: [0x0c4a48, 0x2f8f7a],
    mtn: { forest: 0x6a5a30, rock: 0x7a7068, snow: 0xe6ecf0, far: 0x5a5f72, snowAt: [165, 200], rockAt: [60, 120] },
    fog: 0.0026, haze: 0.08, weather: 'leaves',
  },
  snow: {
    ground: { GRASS: 0xe6edf2, GRASS2: 0xf2f6f9, DIRT: 0xa9a49a, ROCK: 0x6f7378, SNOW: 0xf4f8fa, SAND: 0x9c9c98, PEBBLE: 0x85878b,
      SILT: 0x6e7680, SILT2: 0x5a626e, DEEP: 0x4a5260, PIT_W: 0x6a8fa6, PIT_F: 0x86b4cc, LEAF: 0x5a5a60 },
    snowLine: [999, 1000], rockLine: [30, 60], dirt: 0.8,
    pine: { cones: [0x24412f, 0x284834, 0x2d4f39], snow: true }, round: { leaves: [0x24412f, 0x284834, 0x2d4f39] }, bush: { bush: [0xe8eef2, 0xdbe4ea] },
    tuft: { grass: [0xb8a878, 0xa89868] }, reed: { reed: 0x9a9078 },
    trees: 520, pineShare: 1, grass: 1400, flowerShare: 0, flowers: [0xffffff],
    reeds: 0, drowned: 0, lakeRocks: 1.3, water: [0x0b3f6a, 0x4fb0cf],
    mtn: { forest: 0x3a4a46, rock: 0x6c7076, snow: 0xf0f4f7, far: 0x6a7a92, snowAt: [60, 110], rockAt: [40, 90] },
    fog: 0.0031, haze: 0.22, weather: 'snow',
  },
};
const KEYS = [
  { e: -0.4, top: C(0x040918), hor: C(0x0c1730), fog: C(0x0b1526), sun: C(0x8ea2d8), sunI: 0.38, hs: C(0x26344f), hg: C(0x0f0f0e), hI: 0.5 },
  { e: -0.07, top: C(0x18264a), hor: C(0x4c4060), fog: C(0x332f45), sun: C(0xff9a60), sunI: 0.25, hs: C(0x48486a), hg: C(0x1f1d18), hI: 0.6 },
  { e: 0.05, top: C(0x34609e), hor: C(0xf0a066), fog: C(0xcf9f82), sun: C(0xffa860), sunI: 1.4, hs: C(0xb5c0d4), hg: C(0x4a3f2e), hI: 0.85 },
  { e: 0.22, top: C(0x3a7ecf), hor: C(0xb2d2ea), fog: C(0xb6cfe0), sun: C(0xfff0d6), sunI: 2.6, hs: C(0xcfe3f7), hg: C(0x5d563f), hI: 1.05 },
  { e: 1.0, top: C(0x2f70ca), hor: C(0xa7cfec), fog: C(0xb0cde2), sun: C(0xfff6e8), sunI: 2.9, hs: C(0xd6e8fa), hg: C(0x66604a), hI: 1.1 },
];

export class World {
  constructor(canvas, T, L, settings, theme = 'summer') {
    this.T = T; this.L = L; this.settings = settings;
    this.th = THEMES[theme] || THEMES.summer;
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.autoClear = false;
    this.renderer = r;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(72, 1, 0.08, 2600);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);
    this.viewScene = new THREE.Scene();
    this.viewCam = new THREE.PerspectiveCamera(60, 1, 0.01, 10);
    this.U = {
      time: { value: 0 }, level: { value: L0 },
      sunDir: { value: new THREE.Vector3(0.3, 0.8, -0.4).normalize() }, sunCol: { value: new THREE.Color(1, 1, 1) },
      sunAmt: { value: 1 }, night: { value: 0 },
    };
    this.fog = new THREE.FogExp2(0xb6cfe0, 0.0027);
    this.scene.fog = this.fog;
    this.trees = [];
    this.tod = 0.33;
    this.cloud = 0.5;
    this.lampOn = false;
    this.buildLights();
    this.buildSky();
    this.buildTerrain();
    this.buildWater();
    this.buildMountains();
    this.scatter();
    this.buildFloes();
    this.fx = new Particles(this.scene, 5000, false);
    this.weatherAcc = 0;
    this.glow = new Particles(this.scene, 2000, true);
    this.applyQuality(settings.quality);
    this.resize();
  }

  applyQuality(q) {
    const pr = Math.min(window.devicePixelRatio || 1, q === 'high' ? 2 : q === 'mid' ? 1.5 : 1);
    this.renderer.setPixelRatio(pr);
    this.renderer.shadowMap.enabled = q !== 'low';
    const size = q === 'high' ? 4096 : 2048;
    if (this.sun.shadow.mapSize.x !== size) {
      this.sun.shadow.mapSize.set(size, size);
      if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; }
    }
    this.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
    this.quality = q;
    this.resize();
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.viewCam.aspect = w / h; this.viewCam.updateProjectionMatrix();
    const scale = (h * this.renderer.getPixelRatio()) / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    if (this.fx) { this.fx.mat.uniforms.uScale.value = scale; this.glow.mat.uniforms.uScale.value = scale; }
  }

  buildLights() {
    this.hemi = new THREE.HemisphereLight(0xcfe3f7, 0x5d563f, 1.05);
    this.scene.add(this.hemi);
    const s = new THREE.DirectionalLight(0xfff0d6, 2.6);
    s.castShadow = true;
    s.shadow.mapSize.set(2048, 2048);
    const sc = s.shadow.camera;
    sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.near = 1; sc.far = 400;
    s.shadow.bias = -0.0004;
    s.shadow.normalBias = 0.35;
    this.scene.add(s, s.target);
    this.sun = s;
    this.vHemi = new THREE.HemisphereLight(0xcfe3f7, 0x5d563f, 1.2);
    this.vSun = new THREE.DirectionalLight(0xffffff, 2.2);
    this.vSun.position.set(0.4, 1, 0.3);
    this.viewScene.add(this.vHemi, this.vSun);
    this.porchLight = new THREE.PointLight(0xffc07a, 0, 16, 1.6);
    this.depotLight = new THREE.PointLight(0xffc07a, 0, 18, 1.6);
    this.headlamp = new THREE.SpotLight(0xfff2d8, 0, 40, 0.5, 0.5, 1.2);
    this.camera.add(this.headlamp, this.headlamp.target);
    this.headlamp.position.set(0, 0.1, 0);
    this.headlamp.target.position.set(0, 0, -5);
    this.scene.add(this.porchLight, this.depotLight);
  }

  buildSky() {
    this.skyU = {
      uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGround: { value: new THREE.Color(0x29312a) },
      uSunDir: this.U.sunDir, uSunCol: { value: new THREE.Color() }, uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
      uTime: this.U.time, uNight: this.U.night, uCloud: { value: 0.5 },
    };
    const m = new THREE.ShaderMaterial({ uniforms: this.skyU, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), m);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);
  }

  buildTerrain() {
    const { T } = this;
    const H = T.H;
    const pos = new Float32Array(N * N * 3);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i;
      pos[k * 3] = -HALF + i * CELL; pos[k * 3 + 1] = H[k]; pos[k * 3 + 2] = -HALF + j * CELL;
    }
    const idx = new Uint32Array((N - 1) * (N - 1) * 6);
    let p = 0;
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
      const a = j * N + i, b = a + 1, c = a + N, d = c + 1;
      idx[p++] = a; idx[p++] = c; idx[p++] = b;
      idx[p++] = c; idx[p++] = d; idx[p++] = b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals();
    const nor = g.attributes.normal.array;
    const col = new Float32Array(N * N * 3);
    const nz = makeNoise(5), nz2 = makeNoise(9);
    const c = new THREE.Color(), t = new THREE.Color();
    const th = this.th, gc = th.ground;
    const GRASS = C(gc.GRASS), GRASS2 = C(gc.GRASS2), DIRT = C(gc.DIRT), ROCK = C(gc.ROCK), SNOW = C(gc.SNOW),
      SAND = C(gc.SAND), PEBBLE = C(gc.PEBBLE), SILT = C(gc.SILT), SILT2 = C(gc.SILT2), DEEP = C(gc.DEEP), CRATER_W = C(gc.PIT_W), CRATER_F = C(gc.PIT_F), LEAF = C(gc.LEAF);
    const road = T.road, homeZ = T.home.z, PIT = T.pit;
    const floorD = -T.bottom - (PIT ? PIT.depth : 0);
    for (let k = 0; k < N * N; k++) {
      const x = pos[k * 3], h = pos[k * 3 + 1], z = pos[k * 3 + 2];
      const ny = nor[k * 3 + 1];
      const n1 = nz(x * 0.045, z * 0.045) * 0.5 + 0.5, n2 = nz2(x * 0.12, z * 0.12) * 0.5 + 0.5, n3 = nz(x * 0.4 + 7, z * 0.4) * 0.5 + 0.5;
      if (h > L0 + 0.55) {
        c.copy(GRASS).lerp(GRASS2, n1 * 0.8 + n3 * 0.2);
        if (n2 > th.dirt) c.lerp(DIRT, (n2 - th.dirt) * 2.2);
        if (z > homeZ + 10) {
          const rd = Math.abs(x - road.x - Math.sin(z * 0.03) * 6);
          if (rd < 4.5) c.lerp(DIRT, (1 - rd / 4.5) * 0.9);
        }
        if (h > th.rockLine[0]) c.lerp(ROCK, sstep(th.rockLine[0], th.rockLine[1], h) * 0.8);
        if (ny < 0.82) c.lerp(ROCK, sstep(0.82, 0.66, ny));
        if (h > th.snowLine[0]) c.lerp(SNOW, sstep(th.snowLine[0], th.snowLine[1], h));
        if (h < L0 + 1.0) c.lerp(SAND, sstep(L0 + 1.0, L0 + 0.55, h) * 0.8);
      } else if (h > L0 - 0.6) {
        c.copy(SAND).lerp(PEBBLE, n3 * 0.7);
      } else {
        const d = -h;
        c.copy(SILT).lerp(SILT2, sstep(1.5, 9, d)).lerp(DEEP, sstep(9, Math.max(13, floorD * 0.6), d));
        const dc = PIT ? Math.hypot(x - PIT.x, z - PIT.z) / PIT.r : 9;
        if (dc < 1.05 && d > floorD - 1) c.copy(ny < 0.75 ? CRATER_W : CRATER_F).lerp(CRATER_W, sstep(0.9, 0.6, ny));
        if (ny < 0.7) c.lerp(CRATER_W, 0.6);
        if (n2 > 0.62) c.lerp(LEAF, (n2 - 0.62) * 1.6);
        t.setRGB(n3, n3, n3); c.lerp(t, 0.06);
      }
      const v = 0.92 + n3 * 0.16;
      col[k * 3] = c.r * v; col[k * 3 + 1] = c.g * v; col[k * 3 + 2] = c.b * v;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0 });
    patchTerrain(mat, this.U);
    const mesh = new THREE.Mesh(g, mat);
    mesh.receiveShadow = true; mesh.castShadow = true;
    this.terrain = mesh;
    this.scene.add(mesh);
  }

  buildWater() {
    const { T } = this;
    const data = new Uint16Array(N * N);
    for (let k = 0; k < N * N; k++) data[k] = THREE.DataUtils.toHalfFloat(T.H[k]);
    const ht = new THREE.DataTexture(data, N, N, THREE.RedFormat, THREE.HalfFloatType);
    ht.minFilter = ht.magFilter = THREE.LinearFilter;
    ht.needsUpdate = true;
    const s = 1 / (N * CELL);
    this.waterU = {
      uTime: this.U.time, uLevel: this.U.level, uNight: this.U.night, uSunAmt: this.U.sunAmt,
      uHeight: { value: ht }, uNormals: { value: waterNormals() },
      uHM: { value: new THREE.Vector4(s, s, HALF * s + 0.5 / N, HALF * s + 0.5 / N) },
      uSunDir: this.U.sunDir, uSunCol: this.U.sunCol,
      uSkyTop: { value: new THREE.Color() }, uSkyHor: { value: new THREE.Color() },
      uDeep: { value: new THREE.Color(this.th.water[0]) }, uShallow: { value: new THREE.Color(this.th.water[1]) },
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    };
    const m = new THREE.ShaderMaterial({ uniforms: this.waterU, vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, transparent: true, depthWrite: true, fog: true });
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE, 1, 1), m);
    this.water.rotation.x = -Math.PI / 2;
    this.water.renderOrder = 1;
    this.scene.add(this.water);
  }

  buildMountains() {
    const nz = makeNoise(31);
    const seg = 160, rings = 14, r0 = 192, r1 = 1150;
    const pos = [], col = [], idx = [];
    const c = new THREE.Color();
    const M = this.th.mtn;
    const FOREST = C(M.forest), ROCK = C(M.rock), SNOW = C(M.snow), FAR = C(M.far);
    for (let j = 0; j <= rings; j++) {
      const u = j / rings;
      const r = r0 + (r1 - r0) * Math.pow(u, 1.5);
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        const ridge = 1 - Math.abs(nz(Math.cos(a) * 2.2 + u * 1.5, Math.sin(a) * 2.2 + u));
        let h = 18 + (r - r0) * 0.32 + ridge * ridge * 140 * sstep(0, 0.35, u) + nz(x * 0.01, z * 0.01) * 25;
        h *= 1 - sstep(0.75, 1, u) * 0.6;
        if (u === 0) h = 15;
        pos.push(x, h, z);
        c.copy(FOREST).lerp(ROCK, sstep(M.rockAt[0], M.rockAt[1], h)).lerp(SNOW, sstep(M.snowAt[0], M.snowAt[1], h)).lerp(FAR, sstep(0.35, 0.95, u) * 0.6);
        col.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a = j * (seg + 1) + i, b = a + 1, cc = a + seg + 1, d = cc + 1;
      idx.push(a, b, cc, b, d, cc);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    const ng = g.toNonIndexed(); ng.computeVertexNormals();
    const m = new THREE.Mesh(ng, MAT.flat);
    m.receiveShadow = false;
    this.scene.add(m);
  }

  // forests, rocks, grass, reeds, drowned stumps
  scatter() {
    const { T, L } = this, th = this.th;
    const rnd = mulberry32(99);
    const nz = makeNoise(17);
    const keepOut = [
      [L.cabin.x, L.cabin.z, 12], [L.tank.x, L.tank.z, 8], [L.trough.x, L.trough.z, 6], [L.bottler.x + 4, L.bottler.z + 3, 11],
      [L.booster.x, L.booster.z, 7], [L.deck.x, L.deck.z, 9], [L.gift.x, L.gift.z, 7], [L.museum.x, L.museum.z, 12],
      [L.truck.x, L.truck.z, 6], [L.dock.x, L.dock.z0, 6], [L.cabin.x - 8, L.cabin.z - 10, 9],
    ];
    const free = (x, z, pad = 0) => {
      for (const [kx, kz, kr] of keepOut) if (Math.hypot(x - kx, z - kz) < kr + pad) return false;
      if (z > L.shoreZ + 8) {
        const rd = Math.abs(x - T.road.x - Math.sin(z * 0.03) * 6);
        if (rd < 6 + pad) return false;
      }
      return true;
    };
    const slopeAt = (x, z) => Math.hypot(T.heightAt(x + 1, z) - T.heightAt(x - 1, z), T.heightAt(x, z + 1) - T.heightAt(x, z - 1)) / 2;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const inst = (geo, mat, list, colors, shadow = true) => {
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((t, i) => {
        dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0); dummy.scale.setScalar(t.s);
        if (t.sy) dummy.scale.y = t.sy;
        dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
        if (colors) im.setColorAt(i, col.set(colors(t, i)));
      });
      im.castShadow = shadow; im.receiveShadow = true;
      im.instanceMatrix.needsUpdate = true;
      this.scene.add(im);
      return im;
    };
    // trees
    const pines = [], rounds = [], bushes = [];
    let tries = 0;
    while (pines.length + rounds.length < th.trees && tries++ < 60000) {
      const x = (rnd() * 2 - 1) * 205, z = (rnd() * 2 - 1) * 205;
      const h = T.heightAt(x, z);
      if (h < L0 + 1.1 || !free(x, z, 3)) continue;
      if (slopeAt(x, z) > 0.75) continue;
      const dens = nz(x * 0.018, z * 0.018) * 0.5 + 0.5;
      const nearHome = Math.hypot(x - L.trough.x, z - L.trough.z) < 45;
      if (rnd() > dens * 1.4 - (nearHome ? 0.6 : 0.15)) continue;
      const s = 0.9 + rnd() * 0.8;
      const t = { x, y: h - 0.2, z, s, ry: rnd() * 6.28 };
      (rnd() < th.pineShare ? pines : rounds).push(t);
      this.trees.push([x, z, 0.35 * s + 0.15]);
      if (rnd() < 0.25) bushes.push({ x: x + rnd() * 4 - 2, y: T.heightAt(x, z) - 0.1, z: z + rnd() * 4 - 2, s: 0.6 + rnd() * 0.8, ry: rnd() * 6.28 });
    }
    // a few trees on the island
    const ISLAND = T.island;
    for (let k = 0; ISLAND && k < 9; k++) {
      const a = k * 2.4, d = 3 + (k % 3) * 2.2;
      const x = ISLAND.x + Math.cos(a) * d, z = ISLAND.z + Math.sin(a) * d;
      const h = T.heightAt(x, z);
      if (h < 1.2) continue;
      pines.push({ x, y: h - 0.2, z, s: 0.8 + (k % 3) * 0.2, ry: a });
      this.trees.push([x, z, 0.4]);
    }
    const leafMat = MAT.flat.clone();
    patchSway(leafMat, this.U, 'tree', 0.006);
    inst(pineGeo(th.pine), leafMat, pines, () => {
      const v = 0.82 + rnd() * 0.3; return col.setRGB(v, v * (0.95 + rnd() * 0.1), v * 0.95).getHex();
    });
    inst(roundTreeGeo(th.round), leafMat, rounds, () => {
      const v = 0.8 + rnd() * 0.35; return col.setRGB(v * (0.95 + rnd() * 0.2), v, v * 0.85).getHex();
    });
    inst(bushGeo(th.bush), leafMat, bushes, () => 0xffffff);
    // tree collision grid
    this.treeGrid = new Map();
    for (const t of this.trees) {
      const key = Math.floor(t[0] / 8) + ',' + Math.floor(t[1] / 8);
      if (!this.treeGrid.has(key)) this.treeGrid.set(key, []);
      this.treeGrid.get(key).push(t);
    }
    // rocks
    const rocks = [];
    for (let k = 0; k < 1400 && rocks.length < 760; k++) {
      const x = (rnd() * 2 - 1) * 200, z = (rnd() * 2 - 1) * 200;
      const h = T.heightAt(x, z);
      if (!free(x, z, 1)) continue;
      const inLake = h < L0 - 0.2;
      if (!inLake && rnd() < 0.55) continue;
      let s = 0.25 + Math.pow(rnd(), 2.5) * (inLake ? 1.8 * th.lakeRocks : 1.6);
      if (inLake && -h > 9 && rnd() < 0.15) s += 1.2;
      rocks.push({ x, y: h - s * 0.25, z, s, ry: rnd() * 6.28, rx: rnd() * 0.3 });
    }
    inst(rockGeo(7), MAT.flat, rocks, (t) => {
      const v = 0.42 + rnd() * 0.18; return col.setRGB(v * 1.04, v, v * 0.92).getHex();
    });
    // grass and flowers near home and on the meadows
    const grass = [], flowers = [];
    for (let k = 0; k < 40000 && grass.length < th.grass; k++) {
      const near = rnd() < 0.65;
      const x = near ? L.trough.x + (rnd() * 2 - 1) * 90 : (rnd() * 2 - 1) * 200;
      const z = near ? L.trough.z + (rnd() * 2 - 1) * 70 + 20 : (rnd() * 2 - 1) * 200;
      const h = T.heightAt(x, z);
      if (h < L0 + 0.75 || h > L0 + 24 || !free(x, z, -2)) continue;
      if (Math.hypot(x - L.trough.x, z - L.trough.z) < 5) continue;
      const t = { x, y: h - 0.05, z, s: 0.7 + rnd() * 0.8, ry: rnd() * 6.28 };
      if (rnd() < th.flowerShare) flowers.push(t); else grass.push(t);
    }
    const grassMat = MAT.flat.clone();
    patchSway(grassMat, this.U, 'grass', 0.25);
    inst(tuftGeo(th.tuft), grassMat, grass, () => { const v = 0.75 + rnd() * 0.4; return col.setRGB(v * (0.9 + rnd() * 0.2), v, v * 0.8).getHex(); }, false);
    const FL = th.flowers;
    if (flowers.length) inst(flowerGeo(), grassMat, flowers, () => FL[Math.floor(rnd() * FL.length)], false);
    // reeds along the old shoreline
    const reeds = [];
    for (let k = 0; k < 20000 && reeds.length < th.reeds; k++) {
      const a = rnd() * Math.PI * 2, rr = T.shoreR(a) + (rnd() * 2 - 1) * 9;
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const h = T.heightAt(x, z);
      if (h < L0 - 0.75 || h > L0 + 0.2) continue;
      if (Math.hypot(x - L.trough.x, z - L.trough.z) < 24 || Math.abs(x - L.dock.x) < 4 && z > L.dock.z1 - 2) continue;
      reeds.push({ x, y: h - 0.05, z, s: 0.8 + rnd() * 0.6, ry: rnd() * 6.28 });
    }
    const reedMat = MAT.flat.clone();
    patchSway(reedMat, this.U, 'reed', 0.05);
    if (reeds.length) inst(reedGeo(th.reed), reedMat, reeds, () => { const v = 0.85 + rnd() * 0.3; return col.setRGB(v, v, v * 0.9).getHex(); }, false);
    // the drowned forest on the lakebed
    const stumps = [], logs = [];
    for (let k = 0; k < 6000 && stumps.length + logs.length < th.drowned; k++) {
      const x = (rnd() * 2 - 1) * 110, z = (rnd() * 2 - 1) * 110;
      const h = T.heightAt(x, z);
      if (h > L0 - 1.4 || h < L0 - 14) continue;
      if (slopeAt(x, z) > 0.5) continue;
      const t = { x, y: h - 0.1, z, s: 0.8 + rnd() * 0.7, ry: rnd() * 6.28 };
      (rnd() < 0.7 ? stumps : logs).push(t);
    }
    if (stumps.length) inst(stumpGeo(), MAT.flat, stumps, () => 0xffffff);
    if (logs.length) inst(logGeo(), MAT.flat, logs, () => 0xffffff);
  }

  // drifting ice on the tarn
  buildFloes() {
    this.floes = null;
    if (this.th.weather !== 'snow') return;
    const rnd = mulberry32(5150), T = this.T, list = [];
    for (let k = 0; k < 4000 && list.length < 70; k++) {
      const x = (rnd() * 2 - 1) * 120, z = (rnd() * 2 - 1) * 90;
      if (T.heightAt(x, z) > L0 - 1.5) continue;
      if (Math.hypot(x - this.L.trough.x, z - this.L.trough.z) < 18) continue;
      list.push({ x, z, s: 0.8 + rnd() * 2.6, ry: rnd() * 6.28, ph: rnd() * 10 });
    }
    const im = new THREE.InstancedMesh(floeGeo(), MAT.flat, list.length);
    im.castShadow = false; im.receiveShadow = true;
    im.frustumCulled = false;
    this.scene.add(im);
    this.floes = { im, list, dummy: new THREE.Object3D() };
  }
  updateFloes(dt) {
    const F = this.floes;
    if (!F) return;
    const lv = this.U.level.value, t = this.U.time.value, T = this.T, d = F.dummy;
    F.list.forEach((f, i) => {
      // drift in a slow circle around the tarn
      const a = dt * 0.004;
      const x = f.x * Math.cos(a) - f.z * Math.sin(a), z = f.x * Math.sin(a) + f.z * Math.cos(a);
      if (lv - T.heightAt(x, z) > 0.35) { f.x = x; f.z = z; }
      const deep = lv - T.heightAt(f.x, f.z);
      const s = deep > 0.25 ? f.s : 0.0001;
      d.position.set(f.x, lv - 0.08 + Math.sin(t * 0.8 + f.ph) * 0.03, f.z);
      d.rotation.set(Math.sin(t * 0.5 + f.ph) * 0.02, f.ry + t * 0.01, 0);
      d.scale.set(s, 1, s * 0.8);
      d.updateMatrix(); F.im.setMatrixAt(i, d.matrix);
    });
    F.im.instanceMatrix.needsUpdate = true;
  }

  // falling snow or leaves around the camera
  updateWeather(dt, focus) {
    const w = this.th.weather;
    if (!w || w === 'none') return;
    const rate = w === 'snow' ? 110 : 7;
    this.weatherAcc += dt * rate;
    const cam = this.camera.position;
    while (this.weatherAcc >= 1) {
      this.weatherAcc -= 1;
      const a = Math.random() * Math.PI * 2, r = 2 + Math.random() * 26;
      const x = cam.x + Math.cos(a) * r, z = cam.z + Math.sin(a) * r, y = cam.y + 4 + Math.random() * 10;
      if (w === 'snow') this.fx.emit(x, y, z, 0.4 + Math.random() * 0.4, -1.3 - Math.random() * 0.6, 0.2, 9, 0.05 + Math.random() * 0.04, 0.97, 0.98, 1, 0.9, 0);
      else {
        const c = [[0.85, 0.5, 0.17], [0.9, 0.7, 0.23], [0.77, 0.33, 0.16]][Math.floor(Math.random() * 3)];
        this.fx.emit(x, y, z, 0.6 + Math.random() * 0.6, -0.8 - Math.random() * 0.4, (Math.random() - 0.5) * 0.6, 10, 0.09, c[0], c[1], c[2], 1, 0);
      }
    }
  }

  // trees near (x,z), for collisions
  treesNear(x, z) {
    const out = [];
    const ci = Math.floor(x / 8), cj = Math.floor(z / 8);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const l = this.treeGrid.get((ci + a) + ',' + (cj + b));
      if (l) out.push(...l);
    }
    return out;
  }

  setLevel(level) {
    this.U.level.value = level;
    this.water.position.y = level;
  }

  // time of day 0..1 (0 = midnight)
  setTime(tod) {
    this.tod = tod;
    const a = (tod - 0.25) * Math.PI * 2;
    const sd = this.U.sunDir.value.set(Math.cos(a), Math.sin(a) * 0.93, -Math.sin(a) * 0.42 - 0.12).normalize();
    const e = sd.y;
    let k = 0;
    while (k < KEYS.length - 2 && e > KEYS[k + 1].e) k++;
    const A = KEYS[k], B = KEYS[k + 1];
    const f = Math.min(1, Math.max(0, (e - A.e) / (B.e - A.e)));
    const lerp = (key, out) => out.copy(A[key]).lerp(B[key], f);
    lerp('top', this.skyU.uTop.value); lerp('hor', this.skyU.uHor.value);
    lerp('fog', this.fog.color); lerp('sun', this.skyU.uSunCol.value);
    lerp('hs', this.hemi.color); lerp('hg', this.hemi.groundColor);
    this.hemi.intensity = A.hI + (B.hI - A.hI) * f;
    const night = 1 - sstep(-0.2, 0.02, e);
    this.U.night.value = night;
    this.U.sunAmt.value = Math.max(0.08, sstep(-0.12, 0.3, e));
    this.U.sunCol.value.copy(this.skyU.uSunCol.value);
    this.waterU.uSkyTop.value.copy(this.skyU.uTop.value);
    this.waterU.uSkyHor.value.copy(this.skyU.uHor.value);
    const moon = this.skyU.uMoonDir.value.set(-sd.x, Math.abs(sd.y) * 0.8 + 0.25, -sd.z).normalize();
    const sunI = A.sunI + (B.sunI - A.sunI) * f;
    if (e > -0.03) {
      this.lightDir = sd;
      this.sun.color.copy(this.skyU.uSunCol.value);
      this.sun.intensity = sunI * sstep(-0.03, 0.04, e);
    } else {
      this.lightDir = moon;
      this.sun.color.set(0x9fb4e6);
      this.sun.intensity = 0.42 * sstep(-0.03, -0.14, e);
    }
    this.vHemi.color.copy(this.hemi.color); this.vHemi.groundColor.copy(this.hemi.groundColor); this.vHemi.intensity = this.hemi.intensity * 1.1;
    this.vSun.color.copy(this.sun.color); this.vSun.intensity = this.sun.intensity * 0.8 + 0.2;
    if (this.th.haze) this.fog.color.lerp(C(0xf2f5f7), this.th.haze * (1 - night));
    this.fog.density = this.th.fog + night * 0.0016;
    this.renderer.toneMappingExposure = 1.0 + night * 0.25;
    const lights = sstep(0.0, -0.12, e);
    MAT.glow.emissiveIntensity = 0.04 + lights * 2.2;
    MAT.lamp.color.setRGB(1, 0.85 + lights * 0.1, 0.6 + lights * 0.1);
    this.porchLight.intensity = lights * 22;
    this.depotLight.intensity = lights * 18;
    this.night = night;
  }

  update(dt, focus) {
    this.U.time.value += dt;
    this.cloud += (Math.sin(this.U.time.value * 0.01) * 0.5 + 0.5 - this.cloud) * dt * 0.02;
    this.skyU.uCloud.value = this.cloud;
    this.sky.position.copy(this.camera.position);
    // shadow camera follows the player, snapped to texels to stop shimmering
    const texel = 120 / this.sun.shadow.mapSize.x;
    const fx = Math.round(focus.x / texel) * texel, fz = Math.round(focus.z / texel) * texel;
    this.sun.target.position.set(fx, focus.y, fz);
    this.sun.position.set(fx + this.lightDir.x * 160, focus.y + this.lightDir.y * 160, fz + this.lightDir.z * 160);
    this.headlamp.intensity = this.lampOn ? 60 : 0;
    this.updateFloes(dt);
    this.updateWeather(dt, focus);
    this.fx.update(dt);
    this.glow.update(dt);
  }

  render() {
    const r = this.renderer;
    r.clear();
    r.render(this.scene, this.camera);
    r.clearDepth();
    r.render(this.viewScene, this.viewCam);
  }
}

function waterNormals(size = 256) {
  const rnd = mulberry32(77);
  const waves = [];
  for (let k = 0; k < 32; k++) {
    const sc = 1.5 + k * 0.55;
    const fx = Math.round((rnd() * 2 - 1) * sc), fy = Math.round((rnd() * 2 - 1) * sc);
    if (!fx && !fy) continue;
    waves.push([fx, fy, rnd() * Math.PI * 2, 1 / (1 + Math.hypot(fx, fy) * 0.5)]);
  }
  const H = new Float32Array(size * size);
  let lo = Infinity, hi = -Infinity;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let h = 0;
    for (const [fx, fy, ph, a] of waves) h += a * Math.sin(((fx * x + fy * y) / size) * Math.PI * 2 + ph);
    H[y * size + x] = h; lo = Math.min(lo, h); hi = Math.max(hi, h);
  }
  const data = new Uint8Array(size * size * 4);
  const at = (x, y) => H[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * 2.2, dy = (at(x, y + 1) - at(x, y - 1)) * 2.2;
    const l = Math.hypot(dx, dy, 1);
    const i = (y * size + x) * 4;
    data[i] = (-dx / l * 0.5 + 0.5) * 255;
    data[i + 1] = (-dy / l * 0.5 + 0.5) * 255;
    data[i + 2] = ((H[y * size + x] - lo) / (hi - lo)) * 255;
    data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
