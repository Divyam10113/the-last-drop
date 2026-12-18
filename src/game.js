// The game: state, the economy tick, everything placed in the valley, interactions and the ending.
import * as THREE from 'three';
import { ECON, CONTAINERS, PUMPS, HELPERS, UPGRADES } from './data.js';
import { SITES, SITE } from './sites.js';
import {
  UP, DEPOT_Y, REACH, effects, pumpCost, helperCost, liftAt, pumpEff, price, incomeFor, helperTrip,
  springInflow, unlocked, reqText, fmtMoney, fmtBig, fmtL, fmtRate, setEconSite, upLevel, upMaxed, upCost, pumpUnlocked, siteUnlocked, siteEnded, relicCount,
} from './economy.js';
import { N, HALF, CELL, L0, mulberry32 } from './terrain.js';
import { MAT, Builder } from './build.js';
import {
  cabinModel, tankModel, troughModel, troughSign, manifoldModel, dockModel, gaugePost, signPost, truckModel, mailboxModel,
  bottlerModel, boosterModel, deckModel, giftShopModel, museumModel, pumpModel, PUMP_SIZE, personModel, relicModel,
  footprintGeo, junkModel, springModel, capModel, creatureModel, poseCreature, heldModel, heldPump,
} from './models.js';
import { drillModel, iceBlockModel, SET_COLLIDERS } from './models2.js';
import { Player } from './player.js';
import { DAY_LEN } from './world.js';
import { icon } from './ui.js';

// The site being played. Set once at boot (travelling reloads the page).
let HERE = SITES[0], V = HERE.volume, SPRINGS = HERE.springs, RELICS = HERE.relics, OBJECTIVES = HERE.objectives, MESSAGES = HERE.messages;
export function setSite(site) {
  HERE = site; V = site.volume; SPRINGS = site.springs; RELICS = site.relics; OBJECTIVES = site.objectives; MESSAGES = site.messages;
  setEconSite(site);
}
// what belongs to a site (everything else - money, upgrades, crew, pumps - travels with you)
const SITE_KEYS = ['water', 'springs', 'caps', 'relics', 'junk', 'done', 'msgs', 'finale', 'ended', 'player', 'intro'];
function freshSite(id) {
  return { water: SITE[id].volume, springs: [0, 0, 0], caps: [0, 0, 0], relics: [], junk: [], done: {}, msgs: {}, finale: false, ended: false, player: null, intro: false };
}
const PI = Math.PI;
const MIN_PLACE = [0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.2, 1.4];
const DRAFT = [0.04, 0.12, 0.2, 0.3, 0.38, 0.5, 0.6, 0.7];
const NT = PUMPS.length;
const JUNK_NAME = { tire: 'an old tyre', boot: 'a boot', can: 'a soda can', bike: 'a bicycle', cart: 'a shopping cart', chair: 'a patio chair', cone: 'a traffic cone', tv: 'a television', duck: 'a rubber duck', anchor: 'an anchor' };
const JUNK_PAY = [[0, 2], [0.5, 10], [1, 40], [2, 180], [3, 450], [5, 1500], [8, 3000], [12, 5000], [20, 8000], [35, 12000]];
const UP_ICON = { shoes: 'shoe', phone: 'phone', waders: 'waders', headlamp: 'lamp', crew1: 'crew', crew2: 'crew', crew3: 'crew', crew4: 'crew', boots: 'shoe', bunk: 'crew', relay: 'crew', stand: 'market', tune: 'hose', shack: 'gift', ads: 'market', qboots: 'shoe', qbike: 'shoe', tcleats: 'shoe', tsled: 'shoe', qforeman: 'crew', qbunk: 'crew', tguides: 'crew', tbunk: 'crew', qfilter: 'hose', qcomp: 'boost', theat: 'hose', tcomp: 'boost', qgift: 'gift', tgift: 'gift', qmarket1: 'market', qmarket2: 'market', qmarket3: 'market', tmarket1: 'market', tmarket2: 'market', tmarket3: 'market', qbottle: 'bottle', tbottle: 'bottle', qtours: 'deck', qcafe: 'gift', tcocoa: 'gift', tlodge: 'museum', crew5: 'crew', crew6: 'crew', overhaul: 'hose', overdrive: 'boost', training: 'crew', reputation: 'market', fitness: 'shoe', boost4: 'boost', boost5: 'boost', hose4: 'hose', hose5: 'hose', hose1: 'hose', hose2: 'hose', hose3: 'hose', boost1: 'boost', boost2: 'boost', boost3: 'boost', crawler: 'crawler', autodeploy: 'drop', market1: 'market', market2: 'market', market3: 'market', market4: 'market', bottle1: 'bottle', bottle2: 'bottle', bottle3: 'bottle', deck: 'deck', gift: 'gift', museum: 'museum' };
const HELD_POS = { mug: [0.25, -0.25, -0.5], pan: [0.3, -0.28, -0.55], bucket: [0.3, -0.2, -0.55], yoke: [0, -0.1, -0.62], barrel: [0, 0.06, -0.48], tank: [0.24, -0.12, -0.5], pump: [0.24, -0.2, -0.55], cap: [0.26, -0.18, -0.55] };

export function newState(ngPlus = 0) {
  return {
    v: 2, site: 'hollow', unlocked: ['hollow'], sites: {}, arrived: { hollow: 0 }, intro: false,
    money: 0, water: SITE.hollow.volume, container: 0, carried: 0, helpers: 0, up: {},
    pumps: [], nextId: 1, inv: new Array(NT).fill(0), pumpsBought: new Array(NT).fill(0), caps: [0, 0, 0],
    springs: [0, 0, 0], relics: [], junk: [], done: {}, msgs: {}, hype: 0,
    tod: 0.33, day: 1, ngPlus, finale: false, ended: false, seenStory: false,
    slot: 'c', player: null, saved: Date.now(),
    stats: { earned: 0, hand: 0, pumped: 0, helped: 0, play: 0, scoops: 0, pours: 0, placed: 0, junk: 0, walked: 0 },
  };
}

// fill in anything an older save is missing
function upgradeState(s) {
  const old = !s.v || s.v < 2;
  const d = newState(s.ngPlus || 0);
  for (const k in d) if (s[k] === undefined) s[k] = d[k];
  for (const k in d.stats) if (s.stats[k] === undefined) s.stats[k] = 0;
  while (s.inv.length < NT) s.inv.push(0);
  while (s.pumpsBought.length < NT) s.pumpsBought.push(0);
  if (!SITE[s.site]) s.site = 'hollow';
  if (old) {
    s.v = 2;
    s.intro = !!s.seenStory;
    if (s.ended) {
      if (!s.unlocked.includes('quarry')) s.unlocked.push('quarry');
      // the first version threw your pumps away at the end; Mayor Pike fished them out
      if (!s.pumps.length && s.inv.every((n) => !n)) s.inv = s.pumpsBought.slice();
    }
  }
  s.pumps = s.pumps.filter((p) => p && PUMPS[p.t]).map((p) => ({ t: p.t, x: p.x, z: p.z, rot: p.rot || 0, id: p.id || s.nextId++ }));
  return s;
}

function rayHit(o, d, cx, cy, cz, r) {
  const lx = cx - o.x, ly = cy - o.y, lz = cz - o.z;
  const t = lx * d.x + ly * d.y + lz * d.z;
  if (t < 0) return -1;
  const qx = lx - d.x * t, qy = ly - d.y * t, qz = lz - d.z * t;
  const d2 = qx * qx + qy * qy + qz * qz;
  if (d2 > r * r) return -1;
  return Math.max(0, t - Math.sqrt(r * r - d2));
}
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const yawTo = (dx, dz) => Math.atan2(-dx, -dz);   // rotation.y that points local -z along (dx,dz)

export class Game {
  constructor(world, T, L, ui, audio, settings) {
    this.world = world; this.T = T; this.L = L; this.ui = ui; this.audio = audio; this.settings = settings;
    this.site = HERE;
    this.scene = world.scene;
    this.player = new Player(world.camera, T, world);
    this.player.onStep = (wet) => this.audio.play(wet ? 'wstep' : 'step');
    this.player.onSplash = () => { this.audio.play('splash'); const p = this.player.pos; this.world.fx.splash(p.x, this.level, p.z, 24, 3); };
    this.s = newState();
    this.e = effects(this.s);
    this.level = L0;
    this.r = { pump: 0, helper: 0, drain: 0, inflow: 0, inc: 0, bottled: 0 };
    this.puddleWater = V * T.volumeFrac(T.bottom + 0.55);
    this.hooks = {};
    this.staticColliders = []; this.staticFloors = [];
    this.dynColliders = []; this.dynFloors = [];
    this.pumpObjs = new Map();
    this.helperObjs = []; this.tourists = [];
    this.buildings = {};
    this.manual = [];
    this.simAcc = 0; this.hudAcc = 0; this.objAcc = 0; this.saveAcc = 0; this.fxAcc = 0; this.envAcc = 0;
    this.time = 0;
    this.ghostRot = 0;
    this.anim = null;
    this.aim = null;
    this.cine = null;
    this.teaser = { on: false, t: 0, next: 60 };
    this.envState = { height: 0, shore: 0, pump: 0, pumpTier: 0, night: 0 };
    this.buildStatic();
    this.buildRelics();
    this.buildJunk();
    this.buildSprings();
    this.buildCreature();
    this.ghosts = PUMPS.map((_, t) => {
      const g = pumpModel(t);
      g.traverse((o) => { if (o.isMesh) { o.material = MAT.ghostOk; o.castShadow = false; o.receiveShadow = false; } });
      g.visible = false;
      this.scene.add(g);
      return g;
    });
    this.heldGroup = new THREE.Group();
    this.heldGroup.scale.setScalar(0.72);
    world.viewScene.add(this.heldGroup);
    this.heldKey = '';
  }

  // ------------------------------------------------------------------ building the valley
  addStatic(obj, x, z, ry = 0, y) {
    obj.position.set(x, y ?? this.T.heightAt(x, z), z);
    obj.rotation.y = ry;
    this.scene.add(obj);
    return obj;
  }
  // colliders/floors given in an object's local frame
  localBox(list, o, lx, lz, hw, hd, extra = {}) {
    const c = Math.cos(o.rotation.y), s = Math.sin(o.rotation.y);
    list.push({ x: o.position.x + lx * c + lz * s, z: o.position.z - lx * s + lz * c, hw, hd, rot: o.rotation.y, ...extra });
  }
  localCircle(list, o, lx, lz, r, extra = {}) {
    const c = Math.cos(o.rotation.y), s = Math.sin(o.rotation.y);
    list.push({ c: true, x: o.position.x + lx * c + lz * s, z: o.position.z - lx * s + lz * c, r, ...extra });
  }
  toWorld(o, lx, ly, lz) {
    const c = Math.cos(o.rotation.y), s = Math.sin(o.rotation.y);
    return new THREE.Vector3(o.position.x + lx * c + lz * s, o.position.y + ly, o.position.z - lx * s + lz * c);
  }

  buildStatic() {
    const { T, L } = this, C = this.staticColliders, F = this.staticFloors;
    // cabin
    const cab = cabinModel();
    const cw = L.cabin.w / 2, cd = L.cabin.d / 2;
    const cy = T.heightAt(L.cabin.x, L.cabin.z - cd - 1.5);
    this.addStatic(cab, L.cabin.x, L.cabin.z, 0, cy - 0.05);
    this.cabin = cab;
    const Fh = 0.55 - 0.05;
    this.localBox(C, cab, 0, 0, cw + 0.35, cd + 0.35);
    this.localBox(F, cab, 0, -cd - 1.55, cw + 0.3, 1.55, { y: cy + Fh + 0.03 });
    this.localBox(F, cab, 1.1, -cd - 3.35, 1.1, 0.25, { y: cy + Fh - 0.16 });
    this.localBox(F, cab, 1.1, -cd - 3.8, 1.1, 0.25, { y: cy + Fh - 0.34 });
    for (const x of [-cw, -0.3, cw]) this.localCircle(C, cab, x, -cd - 2.95, 0.14);
    this.localBox(C, cab, (-cw - 0.4) / 2, -cd - 2.95, (cw - 0.4) / 2, 0.06, { top: cy + 1.6 });
    this.localBox(C, cab, (2.6 + cw) / 2, -cd - 2.95, (cw - 2.6) / 2, 0.06, { top: cy + 1.6 });
    const tbl = cab.userData.table;
    this.localBox(C, cab, tbl.x, tbl.z, 0.75, 0.43, { top: cy + 1.4 });
    this.tablePos = this.toWorld(cab, tbl.x, Fh + 0.95, tbl.z);
    this.world.porchLight.position.copy(this.toWorld(cab, 0, Fh + 2.4, -cd - 1.5));
    // co-op tank, trough, manifold
    const tank = this.addStatic(tankModel(), L.tank.x, L.tank.z, 0);
    C.push({ c: true, x: L.tank.x, z: L.tank.z, r: 3.4 });
    this.spout = this.toWorld(tank, tank.userData.spout.x, tank.userData.spout.y, tank.userData.spout.z);
    const tr = this.addStatic(troughModel(), L.trough.x, L.trough.z, 0);
    this.trough = tr;
    C.push({ x: L.trough.x, z: L.trough.z, hw: 1.65, hd: 0.6, rot: 0, top: tr.position.y + 1.0 });
    this.localCircle(C, tr, 1.9, -0.2, 0.08);
    this.troughPos = new THREE.Vector3(L.trough.x, tr.position.y + 0.85, L.trough.z);
    this.world.depotLight.position.set(L.trough.x - 3, tr.position.y + 4, L.trough.z + 1);
    const man = this.addStatic(manifoldModel(), L.manifold.x, L.manifold.z, 0);
    this.manifold = man;
    C.push({ x: L.manifold.x, z: L.manifold.z, hw: 3.7, hd: 0.35, rot: 0, top: man.position.y + 0.9 });
    // dock
    this.scene.add(dockModel(L, T));
    const dk = L.dock;
    F.push({ x: dk.x, z: (dk.z0 + dk.z1) / 2, hw: dk.w / 2, hd: (dk.z0 - dk.z1) / 2, rot: 0, y: dk.y + 0.04 });
    C.push({ c: true, x: dk.x - dk.w / 2 + 0.15, z: dk.z0 - 1.2, r: 0.1 });
    // keep you from stepping off the end of the dock into deep water by accident
    // staff gauges: one board per 2 m, marching out from the shore beside the dock
    const gx0 = dk.x + 5, gz0 = dk.z0, gx1 = T.pit.x, gz1 = T.pit.z;
    for (let k = 0; k < this.site.gauges; k++) {
      const top = -this.site.gaugeStep * k, want = top - 2.2;
      let px = gx0, pz = gz0;
      for (let t = 0; t <= 1; t += 0.002) {
        px = gx0 + (gx1 - gx0) * t; pz = gz0 + (gz1 - gz0) * t;
        if (T.heightAt(px, pz) <= want) break;
      }
      const gp = gaugePost(top);
      this.addStatic(gp, px, pz, Math.atan2(L.trough.x - px, L.trough.z - pz), T.heightAt(px, pz));
      C.push({ c: true, x: px, z: pz, r: 0.25 });
    }
    // truck, mailbox, signs
    const truck = this.addStatic(truckModel(), L.truck.x, L.truck.z, 0.35);
    this.localBox(C, truck, 0, 0, 1.0, 2.45);
    this.truckPos = new THREE.Vector3(L.truck.x, truck.position.y + 1.3, L.truck.z);
    const mb = this.addStatic(mailboxModel(), L.cabin.x - 7, L.cabin.z + 2, 0);
    C.push({ c: true, x: mb.position.x, z: mb.position.z, r: 0.25 });
    const wx = T.road.x + Math.sin((L.shoreZ + 40) * 0.03) * 6 - 6.5, wz = L.shoreZ + 40;
    const welcome = signPost(this.site.welcome, { w: 2.8, h: 1.2, y: 1.7, tex: { w: 768, h: 330, bg: '#2f5a3a', fg: '#f6efe0', sizes: [92, 34], colors: ['#f6efe0', '#ffd35c'] } });
    this.addStatic(welcome, wx, wz, PI * 0.85);
    C.push({ c: true, x: wx, z: wz, r: 0.6 });
    const coop = signPost(['CO-OP DEPOT', this.site.coop], { w: 1.8, h: 0.8, y: 1.6, tex: { w: 512, h: 228, bg: '#efe4c9', fg: '#1d3a3a' } });
    this.addStatic(coop, L.trough.x + 4, L.trough.z + 1, 0);
    C.push({ c: true, x: L.trough.x + 4, z: L.trough.z + 1, r: 0.3 });
    this.refreshTroughSign();
    this.player.colliders = C;
    this.player.floors = F;
  }

  refreshTroughSign() {
    if (this.troughSignMesh) { this.trough.remove(this.troughSignMesh); this.troughSignMesh.material.map.dispose(); }
    const p = price(this.e);
    const txt = p < 1 ? `${(p * 100).toFixed(p * 100 < 10 ? 1 : 0)}¢ a litre · paid on the spot` : `${fmtMoney(p)} a litre · paid on the spot`;
    const sgn = new THREE.Group();
    const front = troughSign(txt), back = troughSign(txt);
    front.position.set(0, 0, -0.07); front.rotation.y = PI;
    back.position.set(0, 0, 0.07);
    sgn.add(front, back);
    sgn.position.set(1.9, 1.85, -0.2);
    sgn.material = front.material;
    this.trough.add(sgn);
    this.troughSignMesh = sgn;
    this.troughPrice = p;
  }

  buildRelics() {
    const rnd = mulberry32(321);
    this.relicObjs = RELICS.map((r, i) => {
      const p = this.L.relics[i];
      const m = relicModel(r.model);
      let ry = rnd() * PI * 2;
      if (r.model === 'paintings' || r.model === 'fossil') ry = yawTo(this.T.pit.x - p.x, this.T.pit.z - p.z) + PI;
      m.position.set(p.x, p.y, p.z);
      m.rotation.y = ry;
      this.scene.add(m);
      if (m.userData.prints) {
        const geo = footprintGeo();
        const dx = -p.x, dz = -p.z, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len;
        for (let k = 0; k < 14; k++) {
          const side = k % 2 ? 1 : -1;
          const fx = p.x + ux * k * 2.6 - uz * side * 0.9, fz = p.z + uz * k * 2.6 + ux * side * 0.9;
          const fp = new THREE.Mesh(geo, MAT.decal);
          fp.position.set(fx - p.x, this.T.heightAt(fx, fz) + 0.03 - p.y, fz - p.z);
          fp.rotation.y = yawTo(ux, uz) - ry;
          fp.receiveShadow = true;
          m.add(fp);
        }
      }
      // big set pieces get solid colliders
      const cols = {
        wreck: [[-8, 0, 2.2], [-4.5, 0, 2.4], [-1, 0, 2.4], [2.5, 0.3, 2.4], [6, 0.8, 2.2], [8.5, 1.2, 1.6]],
        sedan: [[-1.4, 0, 1], [0, 0, 1], [1.4, 0, 1]], hut: [[0, 0, 1.3]], sub: [[-1, -2.2, 1.2], [0, 0, 1.2], [1, 2.2, 1.2]],
        paintings: [[-1.8, 0.3, 0.6], [0, 0.3, 0.6], [1.8, 0.3, 0.6]], strongbox: [[0, 0, 0.35]], bell: [[0, 0, 0.4]],
      }[r.model] || SET_COLLIDERS[r.model];
      if (cols) for (const [lx, lz, rr] of cols) this.localCircle(this.staticColliders, m, lx, lz, rr, { top: p.y + 3 });
      if (r.model === 'circle') for (let k = 0; k < 9; k++) { const a = (k / 9) * PI * 2; this.localCircle(this.staticColliders, m, Math.cos(a) * 5, Math.sin(a) * 5, 0.55); }
      return { def: r, obj: m, pos: new THREE.Vector3(p.x, p.y, p.z), r: m.userData.r || 0.6 };
    });
  }

  buildJunk() {
    this.junkObjs = this.L.junk.map((j) => {
      const m = junkModel(j.kind);
      m.position.set(j.x, j.y, j.z); m.rotation.y = j.rot;
      this.scene.add(m);
      return { def: j, obj: m };
    });
  }

  buildSprings() {
    this.springObjs = SPRINGS.map((sp, i) => {
      const p = this.L.springs[i];
      const m = springModel();
      m.position.set(p.x, p.y, p.z);
      this.scene.add(m);
      const cap = capModel();
      cap.position.set(p.x, p.y, p.z);
      cap.visible = false;
      this.scene.add(cap);
      return { def: sp, obj: m, cap, pos: new THREE.Vector3(p.x, p.y, p.z) };
    });
  }

  buildCreature() {
    const L = this.L, kind = this.site.finale.kind;
    const rx = Math.cos(this.T.pit.ramp), rz = Math.sin(this.T.pit.ramp);
    this.creature = null; this.drill = null; this.ice = null; this.teaserC = null; this.jar = null;
    if (kind === 'drill') {
      const d = drillModel();
      d.position.set(L.creature.x, L.creature.y - 0.1, L.creature.z);
      d.rotation.y = yawTo(rx, rz);
      this.scene.add(d);
      this.drill = d;
      this.localCircle(this.staticColliders, d, 0, 0, 1.4, { top: L.creature.y + 9 });
      this.localCircle(this.staticColliders, d, 3.6, 1.6, 2.0, { top: L.creature.y + 3 });
      return;
    }
    const c = kind === 'thaw'
      ? creatureModel({ body: 0x5e7f8a, dark: 0x46646e, belly: 0xc9d6c8, moss1: 0x7d9aa2, moss2: 0x3f5a62, neck2: 0x56757f, snout: 0x6f8f98 })
      : creatureModel();
    c.root.scale.setScalar(kind === 'thaw' ? 1.75 : 1.2);
    c.root.position.set(L.creature.x, L.creature.y - 0.25, L.creature.z);
    c.root.rotation.y = yawTo(rx, rz);
    c.blink = 1;
    this.scene.add(c.root);
    this.creature = c;
    // Grandpa's jam jar, waiting at the foot of the ramp
    const jx = L.creature.x + rx * 9, jz = L.creature.z + rz * 9;
    const b = new Builder();
    b.box(0.6, 0.3, 0.5, 0x6b665e, 0, 0.12, 0, 0, 0.4, 0);
    b.cyl(0.1, 0.05, 0xc03a2b, 0, 0.53, 0, 0, 0, 0, 10);
    b.box(0.08, 0.12, 0.01, 0xf1e9d4, 0, 0.38, 0, 0, 0.3, 0);
    const jar = b.build();
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 12), new THREE.MeshStandardMaterial({ color: 0xcfeef0, transparent: true, opacity: 0.35, roughness: 0.05 }));
    glass.position.y = 0.4;
    jar.add(glass);
    jar.position.set(jx, this.T.heightAt(jx, jz), jz);
    if (kind === 'thaw') {
      const ice = iceBlockModel();
      ice.position.set(L.creature.x, L.creature.y - 0.4, L.creature.z);
      ice.scale.setScalar(1.15);
      this.scene.add(ice);
      this.ice = ice;
      return;
    }
    this.scene.add(jar);
    this.jar = jar;
    // the night-time visitor (only her neck ever shows)
    const t = creatureModel();
    t.root.visible = false;
    t.root.scale.setScalar(1.1);
    t.root.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    this.scene.add(t.root);
    this.teaserC = t;
  }

  // ------------------------------------------------------------------ state
  load(state, offline = true) {
    const s = upgradeState(state);
    if (s.site !== this.site.id) { if (this.hooks.travel) this.hooks.travel(s); return null; }
    if (s.arrived[s.site] === undefined) s.arrived[s.site] = s.stats.play;
    this.s = s;
    this.e = effects(s);
    this.level = this.T.levelForFrac(s.water / V);
    s.stats.walkedBase = s.stats.walked || 0;
    this.player.walked = 0;
    // apply things that are already done
    this.relicObjs.forEach((ro) => {
      const found = s.relics.includes(ro.def.id);
      ro.obj.visible = !found || !!ro.def.set;
    });
    this.junkObjs.forEach((jo) => { jo.obj.visible = !s.junk.includes(jo.def.id); });
    this.springObjs.forEach((so, i) => { so.cap.visible = s.springs[i] === 2; });
    let away = null;
    if (offline && !s.ended && !s.finale && s.saved) {
      const secs = Math.min(7200, (Date.now() - s.saved) / 1000);
      if (secs > 60) {
        const m0 = s.money, l0 = this.level;
        let left = secs;
        while (left > 0) { const dt = Math.min(5, left); this.tick(dt, true, 0.5); left -= dt; }
        away = { secs, money: s.money - m0, drop: l0 - this.level };
      }
    }
    // pumps
    for (const o of this.pumpObjs.values()) this.removePumpObj(o);
    this.pumpObjs.clear();
    for (const p of s.pumps) this.makePumpObj(p);
    if (s.deployOnArrival) {
      delete s.deployOnArrival;
      if (this.e.autodeploy && !s.ended && !s.finale) {
        let n = 0;
        for (let t = PUMPS.length - 1; t >= 0; t--) while (s.inv[t] > 0 && this.autoPlace(t)) { s.inv[t]--; n++; }
        if (n) this.arrivalNote = `The pump drop service put ${n} of your pumps straight into ${this.site.short}.`;
      }
    }
    this.syncHelpers();
    this.syncBuildings();
    this.refreshTroughSign();
    if (s.player) this.player.place(s.player.x, s.player.z, s.player.yaw);
    else this.player.place(this.L.spawn.x, this.L.spawn.z, this.L.spawn.yaw);
    this.resetFinalePiece();
    if (s.ended) this.enterEpilogue(false);
    this.cine = null;
    this.ui.cine('');
    this.ui.fade(0);
    this.updateObjectives(true);
    this.world.setLevel(this.level);
    this.world.setTime(s.tod);
    return away;
  }

  snapshot() {
    const s = this.s;
    const p = this.player;
    s.player = { x: +p.pos.x.toFixed(2), z: +p.pos.z.toFixed(2), yaw: +p.yaw.toFixed(3) };
    s.saved = Date.now();
    s.stats.walked = Math.round(p.walked + (s.stats.walkedBase || 0));
    return JSON.parse(JSON.stringify(s, (k, v) => (k === 'st' || k === 'eff' || k === 'crawl' || k === 'noPath' ? undefined : v)));
  }

  // ------------------------------------------------------------------ economy
  tick(dt, offline = false, mult = 1) {
    const s = this.s, T = this.T, L = this.L;
    const e = this.e = effects(s);
    if (!offline) s.stats.play += dt;
    s.tod += dt / DAY_LEN;
    if (s.tod >= 1) { s.tod -= 1; s.day++; }
    if (s.ended) {
      const inc = e.deck * (1 + s.hype);
      s.money += inc * dt; s.stats.earned += inc * dt;
      this.r = { pump: 0, helper: 0, drain: 0, inflow: 0, inc, bottled: 0 };
      return;
    }
    const level = this.level = T.levelForFrac(s.water / V);
    const lift = liftAt(level);
    let pump = 0;
    for (const p of s.pumps) {
      if (p.crawl) { p.st = 'crawl'; p.eff = 0; continue; }
      const depth = level - T.heightAt(p.x, p.z);
      if (s.finale || depth < ECON.minPumpDepth) {
        p.st = 'dry'; p.eff = 0;
        if (e.crawler && !s.finale) this.startCrawl(p, offline);
        continue;
      }
      const eff = pumpEff(p.t, lift, e);
      p.eff = eff;
      p.st = eff <= 0.01 ? 'dead' : eff < 0.35 ? 'weak' : 'ok';
      pump += PUMPS[p.t].flow * e.hose * eff;
    }
    let helper = 0;
    if (s.helpers > 0 && !s.finale) {
      const nw = L.nearestWater(level);
      const ht = helperTrip(Math.max(0, nw.d - REACH) + 1.5, e);
      helper = (s.helpers * ht.cap) / ht.time;
    }
    pump *= mult; helper *= mult;
    let drain = pump + helper;
    const avail = Math.max(0, s.water - this.puddleWater);
    if (drain * dt > avail) { const k = avail / (drain * dt); drain *= k; pump *= k; helper *= k; }
    const inc = incomeFor(drain, s, e);
    const total = inc.total - inc.tourists * (1 - mult);
    s.money += total * dt;
    s.stats.earned += total * dt;
    s.stats.pumped += pump * dt;
    s.stats.helped += helper * dt;
    s.water -= drain * dt;
    const inflow = springInflow(s);
    s.water = Math.min(V, s.water + inflow * dt);
    this.r = { pump, helper, drain, inflow, inc: total, bottled: inc.bottled };
    if (!s.finale && s.water <= this.puddleWater + 0.5) {
      s.finale = true;
      if (!offline) this.onFinale();
    }
    SPRINGS.forEach((sp, i) => {
      if (s.springs[i] === 0 && level < -sp.depth + 0.6) { s.springs[i] = 1; if (!offline) this.onSpring(i); }
    });
    this.level = T.levelForFrac(s.water / V);
  }

  manualRate() {
    const now = this.time;
    this.manual = this.manual.filter((m) => now - m[0] < 30);
    const sum = this.manual.reduce((a, m) => a + m[1], 0);
    return { money: sum / 30 };
  }

  // ------------------------------------------------------------------ pumps
  makePumpObj(p) {
    const g = pumpModel(p.t);
    g.rotation.y = p.rot;
    const y0 = this.pumpTargetY(p);
    g.position.set(p.x, y0, p.z);
    this.scene.add(g);
    const o = { p, g, light: g.userData.light, smoke: g.userData.smoke, y: y0, hose: null, hoseLevel: -999, hoseDirty: true, fx: Math.random() };
    this.pumpObjs.set(p.id, o);
    return o;
  }
  removePumpObj(o) {
    this.scene.remove(o.g);
    if (o.hose) { this.scene.remove(o.hose); o.hose.geometry.dispose(); }
  }
  pumpTargetY(p) {
    const g = this.T.heightAt(p.x, p.z);
    return Math.max(g, this.level - DRAFT[p.t]);
  }
  spaceFree(x, z, t, self) {
    for (const q of this.s.pumps) {
      if (q === self) continue;
      // a pump on its way somewhere counts as being at its destination
      const [qx, qz] = q.crawl ? q.crawl.path[q.crawl.path.length - 1] : [q.x, q.z];
      if (Math.hypot(qx - x, qz - z) < (PUMP_SIZE[t] + PUMP_SIZE[q.t]) * 0.85) return false;
    }
    return true;
  }
  startCrawl(p, offline) {
    if (p.crawl || (p.noPath !== undefined && Math.abs(p.noPath - this.level) < 0.3)) return;
    const T = this.T;
    let i = Math.round((p.x + HALF) / CELL), j = Math.round((p.z + HALF) / CELL);
    i = Math.max(0, Math.min(N - 1, i)); j = Math.max(0, Math.min(N - 1, j));
    let k = j * N + i;
    const path = [];
    let ok = false;
    for (let n = 0; n < 4000; n++) {
      const pk = T.parent[k];
      if (pk === k || pk < 0) break;
      k = pk;
      const x = -HALF + (k % N) * CELL, z = -HALF + ((k / N) | 0) * CELL;
      if (n % 2 === 0) path.push([x, z]);
      if (this.level - T.H[k] >= 1.3 + DRAFT[p.t] && this.spaceFree(x, z, p.t, p)) { path.push([x, z]); ok = true; break; }
    }
    if (!path.length) { p.noPath = this.level; return; }
    if (!ok && this.level - T.H[k] < ECON.minPumpDepth) { p.noPath = this.level; return; }
    if (!ok) { const [lx, lz] = path[path.length - 1]; if (!this.spaceFree(lx, lz, p.t, p)) { p.noPath = this.level; return; } }
    if (offline) { const [x, z] = path[path.length - 1]; p.x = x; p.z = z; }
    else { p.crawl = { path, i: 0 }; p.st = 'crawl'; }
  }

  buildHose(o) {
    const { T } = this;
    const p = o.p;
    const inlet = this.toWorld(this.manifold, -3 + (p.id % 7), 0.6, -0.5);
    const start = new THREE.Vector3(p.x, o.y + 0.25 + DRAFT[p.t], p.z);
    const pts = [start];
    const dx = inlet.x - start.x, dz = inlet.z - start.z, len = Math.hypot(dx, dz);
    const n = Math.max(2, Math.ceil(len / 3));
    for (let k = 1; k < n; k++) {
      const t = k / n, x = start.x + dx * t, z = start.z + dz * t;
      const y = Math.max(T.heightAt(x, z) + 0.1, this.level + 0.03);
      pts.push(new THREE.Vector3(x, y, z));
    }
    pts.push(new THREE.Vector3(inlet.x, inlet.y, inlet.z - 0.3), inlet);
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, Math.min(160, pts.length * 3), 0.06 + p.t * 0.018, 5, false);
    if (o.hose) { o.hose.geometry.dispose(); o.hose.geometry = geo; }
    else { o.hose = new THREE.Mesh(geo, MAT.hose); o.hose.castShadow = false; o.hose.receiveShadow = true; this.scene.add(o.hose); }
    o.hoseLevel = this.level;
    o.hoseDirty = false;
  }

  updatePumps(dt) {
    let budget = 3;
    const pl = this.player.pos;
    for (const o of this.pumpObjs.values()) {
      const p = o.p;
      if (p.crawl) {
        let step = 3 * dt;
        while (step > 0 && p.crawl) {
          const [tx, tz] = p.crawl.path[p.crawl.i];
          const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
          if (d <= step) { p.x = tx; p.z = tz; step -= d; p.crawl.i++; if (p.crawl.i >= p.crawl.path.length) { p.crawl = null; o.hoseDirty = true; } }
          else { p.x += (dx / d) * step; p.z += (dz / d) * step; step = 0; o.g.rotation.y += (yawTo(dx, dz) - o.g.rotation.y) * 0.1; }
        }
        o.hoseDirty = true;
      }
      const ty = this.pumpTargetY(p);
      o.y += (ty - o.y) * Math.min(1, dt * 3);
      const floating = this.level - this.T.heightAt(p.x, p.z) > DRAFT[p.t] + 0.02;
      const bob = floating ? Math.sin(this.time * 1.6 + o.fx * 9) * 0.025 * (1 + (5 - p.t) * 0.2) : 0;
      o.g.position.set(p.x, o.y + bob, p.z);
      if (floating) { o.g.rotation.z = Math.sin(this.time * 1.1 + o.fx * 5) * 0.02; o.g.rotation.x = Math.sin(this.time * 0.9 + o.fx * 3) * 0.02; }
      const st = p.st || 'ok';
      o.light.material = st === 'ok' ? MAT.on : st === 'weak' || st === 'crawl' ? MAT.weak : MAT.off;
      if (o.hoseDirty || Math.abs(this.level - o.hoseLevel) > 0.25) {
        if (budget > 0 && !p.crawl) { this.buildHose(o); budget--; }
        else if (o.hose && p.crawl) o.hose.visible = false;
      }
      if (o.hose && !p.crawl) o.hose.visible = true;
      // ripples and exhaust near the player
      const d2 = (p.x - pl.x) ** 2 + (p.z - pl.z) ** 2;
      if (d2 < 90 * 90 && (st === 'ok' || st === 'weak')) {
        o.fxT = (o.fxT || 0) - dt;
        if (o.fxT <= 0) {
          o.fxT = 0.12 + p.t * 0.02;
          const a = Math.random() * PI * 2, sp = 0.6 + PUMP_SIZE[p.t] * 0.5;
          this.world.fx.emit(p.x + Math.cos(a) * PUMP_SIZE[p.t] * 0.6, this.level + 0.03, p.z + Math.sin(a) * PUMP_SIZE[p.t] * 0.6, Math.cos(a) * sp, 0.2, Math.sin(a) * sp, 0.7, 0.12 + p.t * 0.03, 0.85, 0.93, 0.95, 0.6, -1, 0.3, 1.5);
          if (o.smoke) {
            const w = this.toWorld(o.g, o.smoke.x, o.smoke.y, o.smoke.z);
            this.world.fx.emit(w.x, w.y, w.z, (Math.random() - 0.5) * 0.3, 1.1, (Math.random() - 0.5) * 0.3, 2.2, 0.3, 0.32, 0.32, 0.32, 0.45, 0.25, 0.9, 0.6);
          }
        }
      }
    }
  }

  placePump(t, x, z) {
    const s = this.s;
    const p = { t, x, z, rot: this.ghostRot, id: s.nextId++ };
    s.pumps.push(p);
    s.inv[t]--;
    s.stats.placed++;
    this.makePumpObj(p);
    this.audio.play('place');
    this.world.fx.splash(x, this.level, z, 20, 2.5, 0.15);
    if (s.inv[t] <= 0) s.slot = 'c';
    if (!s.msgs.firstPump) { s.msgs.firstPump = 1; this.say('firstPump'); }
    this.tick(0);
    this.updateObjectives();
    this.save();
  }
  pickUpPump(p) {
    const s = this.s;
    const o = this.pumpObjs.get(p.id);
    if (o) { this.removePumpObj(o); this.pumpObjs.delete(p.id); }
    s.pumps = s.pumps.filter((q) => q !== p);
    s.inv[p.t]++;
    s.slot = 'p' + p.t;
    this.ghostRot = p.rot;
    this.audio.play('pickup');
    this.save();
  }
  autoPlace(t) {
    const { T } = this, rnd = Math.random;
    for (let k = 0; k < 600; k++) {
      const a = rnd() * PI * 2, r = 20 + rnd() * 110;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const depth = this.level - T.heightAt(x, z);
      if (depth < 1.2 + DRAFT[t] || depth > 9) continue;
      if (!this.spaceFree(x, z, t, null)) continue;
      const p = { t, x, z, rot: rnd() * PI * 2, id: this.s.nextId++ };
      this.s.pumps.push(p);
      this.makePumpObj(p);
      return true;
    }
    return false;
  }

  // ------------------------------------------------------------------ helpers & tourists
  syncHelpers() {
    while (this.helperObjs.length > this.s.helpers) { const h = this.helperObjs.pop(); this.scene.remove(h.parts.root); }
    while (this.helperObjs.length < this.s.helpers) {
      const i = this.helperObjs.length;
      const parts = personModel(i * 3 + 1, true);
      this.scene.add(parts.root);
      const L = this.L;
      parts.root.position.set(L.trough.x, this.T.heightAt(L.trough.x, L.trough.z - 1.5), L.trough.z - 1.5);
      this.helperObjs.push({ parts, ph: (i * 0.37) % 1, i, walk: 0, poured: false });
    }
  }
  updateHelpers(dt) {
    if (!this.helperObjs.length) return;
    const { T, L } = this, e = this.e, s = this.s;
    const nw = L.nearestWater(this.level);
    const dist = Math.max(0, nw.d - REACH) + 1.5;
    const ht = helperTrip(dist, e);
    const lv = HELPERS.levels[e.helperLvl];
    const ax = L.trough.x, az = L.trough.z - 1.3;
    const bx0 = nw.x, bz0 = nw.z;
    const dd = Math.hypot(bx0 - ax, bz0 - az) || 1;
    const ux = (bx0 - ax) / dd, uz = (bz0 - az) / dd;
    const walkT = ht.walk, pauseT = (ht.time - 2 * walkT) / 2;
    for (const h of this.helperObjs) {
      const off = (h.i - (this.helperObjs.length - 1) / 2) * 1.3;
      const ox = -uz * off, oz = ux * off;
      const Ax = ax + ox * 0.5, Az = az + oz * 0.25;
      const Bx = ax + ux * Math.max(1, dd - REACH * 0.8) + ox, Bz = az + uz * Math.max(1, dd - REACH * 0.8) + oz;
      if (s.finale || s.ended) { h.ph = 0.999; }
      else h.ph = (h.ph + dt / ht.time) % 1;
      const t = h.ph * ht.time;
      let f, moving = false, dir = 1, action = 0;
      if (t < walkT) { f = t / walkT; moving = true; }
      else if (t < walkT + pauseT) { f = 1; action = (t - walkT) / pauseT; }
      else if (t < 2 * walkT + pauseT) { f = 1 - (t - walkT - pauseT) / walkT; moving = true; dir = -1; }
      else { f = 0; action = (t - 2 * walkT - pauseT) / pauseT; if (!h.poured && action > 0.4) { h.poured = true; if (this.player.pos.distanceTo(this.troughPos) < 40) this.world.fx.splash(this.troughPos.x + ox * 0.3, this.troughPos.y, this.troughPos.z, 8, 1.4, 0.1); } }
      if (t < walkT) h.poured = false;
      const x = Ax + (Bx - Ax) * f, z = Az + (Bz - Az) * f;
      const R = h.parts.root;
      R.position.set(x, T.heightAt(x, z), z);
      const face = moving ? yawTo((Bx - Ax) * dir, (Bz - Az) * dir) : f > 0.5 ? yawTo(Bx - Ax, Bz - Az) : yawTo(L.trough.x - x, L.trough.z - z);
      R.rotation.y = face;
      if (moving) h.walk += dt * lv.speed * 3.2;
      const sw = moving ? Math.sin(h.walk) * 0.65 : 0;
      h.parts.legL.rotation.x = sw; h.parts.legR.rotation.x = -sw;
      h.parts.armL.rotation.x = -sw * 0.8;
      h.parts.armR.rotation.x = action > 0 ? -Math.sin(action * PI) * 1.3 : sw * 0.3;
    }
  }

  syncBuildings() {
    const s = this.s, L = this.L, T = this.T;
    const want = {
      bottler: s.up.bottle3 ? 3 : s.up.bottle2 ? 2 : s.up.bottle1 ? 1 : 0,
      booster: s.up.boost3 ? 3 : s.up.boost2 ? 2 : s.up.boost1 ? 1 : 0,
      deck: s.up.deck ? 1 : 0, gift: s.up.gift ? 1 : 0, museum: s.up.museum ? 1 : 0,
    };
    let changed = false;
    for (const k in want) {
      const cur = this.buildings[k];
      if ((cur ? cur.tier : 0) === want[k]) continue;
      changed = true;
      if (cur) this.scene.remove(cur.obj);
      delete this.buildings[k];
      if (!want[k]) continue;
      const at = L[k];
      const make = { bottler: () => bottlerModel(want[k]), booster: () => boosterModel(want[k]), deck: deckModel, gift: giftShopModel, museum: museumModel }[k];
      const obj = make();
      const rot = k === 'museum' ? 0.25 : k === 'gift' ? -0.2 : 0;
      this.addStatic(obj, at.x, at.z, rot);
      this.buildings[k] = { tier: want[k], obj };
    }
    if (!changed && this.dynBuilt) return;
    this.dynBuilt = true;
    // colliders & floors for buildings
    const C = [], F = [];
    const b = this.buildings;
    if (b.bottler) {
      const o = b.bottler.obj;
      this.localBox(C, o, 0, 0, 1.35, 0.6, { top: o.position.y + 1.2 });
      if (b.bottler.tier >= 2) this.localBox(C, o, 5.5, 0, 3.6, 2.1);
      if (b.bottler.tier >= 3) { this.localBox(C, o, 5.5, 7, 4.1, 3.6); this.localCircle(C, o, -0.6, 8.5, 1.7); }
    }
    if (b.booster) {
      const o = b.booster.obj;
      this.localBox(C, o, 0, 0.4, 1.6, 1.4);
      this.localCircle(C, o, 2.8, -0.6, 0.8);
      if (b.booster.tier >= 2) this.localCircle(C, o, 2.8, -2.2, 0.8);
      if (b.booster.tier >= 3) this.localCircle(C, o, -2.8, -1, 1.3);
    }
    if (b.deck) {
      const o = b.deck.obj, y = o.position.y + o.userData.floorY;
      this.localBox(F, o, 0, 0, 4.5, 2.5, { y });
      this.localBox(C, o, 0, -2.5, 4.5, 0.06, { top: y + 1 });
      this.localBox(C, o, -4.5, -0.7, 0.06, 1.8, { top: y + 1 });
      this.localBox(C, o, 4.5, 0, 0.06, 2.5, { top: y + 1 });
    }
    if (b.gift) { const o = b.gift.obj; this.localBox(C, o, 0, 0, 1.9, 1.6); this.localBox(C, o, 0, -1.8, 1.7, 0.3); }
    if (b.museum) {
      const o = b.museum.obj;
      this.localBox(C, o, 0, 0.8, 5.6, 3.6);
      this.localBox(F, o, 0, 0, 6, 4.5, { y: o.position.y + 0.6 });
      for (let k = 0; k < 6; k++) this.localCircle(C, o, -4.5 + k * 1.8, -3.4, 0.34);
    }
    this.player.colliders = this.staticColliders.concat(C);
    this.player.floors = this.staticFloors.concat(F);
    this.syncTourists();
  }

  syncTourists() {
    for (const t of this.tourists) this.scene.remove(t.parts.root);
    this.tourists = [];
    const b = this.buildings, rnd = mulberry32(77);
    const spots = [];
    if (b.deck) { const o = b.deck.obj; for (let k = 0; k < 5; k++) spots.push({ p: this.toWorld(o, -3.4 + k * 1.7, o.userData.floorY, -1.7 + (k % 2) * 0.6), look: true }); }
    if (b.gift) { const o = b.gift.obj; for (let k = 0; k < 4; k++) spots.push({ p: this.toWorld(o, -1.5 + k, 0, -3 - (k % 2)), look: false }); }
    if (b.museum) { const o = b.museum.obj; for (let k = 0; k < 7; k++) spots.push({ p: this.toWorld(o, -5 + k * 1.6, 0, -6 - (k % 3) * 0.9), look: false }); }
    spots.forEach((sp, i) => {
      const parts = personModel(100 + i * 7, false, true);
      const y = sp.look ? sp.p.y : this.T.heightAt(sp.p.x, sp.p.z);
      parts.root.position.set(sp.p.x, y, sp.p.z);
      parts.root.rotation.y = sp.look ? yawTo(-sp.p.x, -sp.p.z) : rnd() * PI * 2;
      this.scene.add(parts.root);
      this.tourists.push({ parts, ph: rnd() * 10, base: parts.root.rotation.y });
    });
  }
  updateTourists(dt) {
    for (const t of this.tourists) {
      t.ph += dt;
      const photo = Math.sin(t.ph * 0.4) > 0.7;
      t.parts.armR.rotation.x += ((photo ? -1.5 : 0) - t.parts.armR.rotation.x) * Math.min(1, dt * 4);
      t.parts.root.rotation.y = t.base + Math.sin(t.ph * 0.25) * 0.5;
    }
    const bot = this.buildings.bottler;
    if (bot && bot.obj.userData.bottles) {
      const im = bot.obj.userData.bottles, belt = im.userData.belt, m = new THREE.Matrix4();
      const run = this.r.bottled > 0 ? 1 : 0;
      this.belt = (this.belt || 0) + dt * 0.6 * run;
      for (let k = 0; k < 16; k++) {
        const u = (k / 16 + this.belt * 0.1) % 1;
        m.makeTranslation(belt.x0 + (belt.x1 - belt.x0) * u, belt.y, belt.z);
        im.setMatrixAt(k, m);
      }
      im.instanceMatrix.needsUpdate = true;
    }
  }

  // ------------------------------------------------------------------ hotbar & held item
  hotItems() {
    const s = this.s, items = [];
    const c = CONTAINERS[s.container];
    items.push({ key: 'c', name: c.name, icon: icon(c.id), fill: s.carried / c.cap });
    PUMPS.forEach((p, t) => { if (s.inv[t] > 0) items.push({ key: 'p' + t, name: p.name, icon: icon('pump', p.color), n: s.inv[t] }); });
    SPRINGS.forEach((sp, i) => { if (s.caps[i] === 1) items.push({ key: 's' + i, name: 'Cap for the ' + sp.name, icon: icon('cap') }); });
    if (!items.find((i) => i.key === s.slot)) s.slot = 'c';
    return items;
  }
  selectIndex(i) {
    const items = this.hotItems();
    if (items[i]) { this.s.slot = items[i].key; this.audio.play('click'); }
  }
  cycle(d) {
    const items = this.hotItems();
    const k = items.findIndex((i) => i.key === this.s.slot);
    this.s.slot = items[(k + d + items.length) % items.length].key;
  }
  heldKind() {
    const sl = this.s.slot;
    if (this.cine && this.cine.stage >= 2) return 'mug';
    if (sl === 'c') return CONTAINERS[this.s.container].id;
    if (sl[0] === 'p') return 'pump' + sl.slice(1);
    return 'cap';
  }
  updateHeld(dt) {
    const kind = this.heldKind();
    if (kind !== this.heldKey) {
      this.heldKey = kind;
      this.heldGroup.clear();
      const m = kind.startsWith('pump') ? heldPump(+kind.slice(4)) : heldModel(kind);
      this.heldModel = m;
      this.heldGroup.add(m);
      this.swap = 1;
    }
    const base = HELD_POS[kind.startsWith('pump') ? 'pump' : kind] || HELD_POS.mug;
    const pl = this.player;
    const bob = pl.bobAmt;
    this.swap = Math.max(0, (this.swap || 0) - dt * 3);
    let ox = Math.cos(pl.bob) * 0.012 * bob, oy = -Math.abs(Math.sin(pl.bob)) * 0.02 * bob - this.swap * 0.4, rx = 0, rz = 0;
    if (this.anim) {
      const a = this.anim, f = Math.min(1, a.t / a.dur), w = Math.sin(f * PI);
      if (a.kind === 'scoop') { oy -= w * 0.28; rx = -w * 0.7; }
      if (a.kind === 'pour') { rz = w * 1.1; ox -= w * 0.08; oy += w * 0.06; rx = -w * 0.25; }
      if (a.kind === 'place') { oy -= w * 0.2; rx = -w * 0.5; }
    }
    this.heldGroup.position.set(base[0] + ox, base[1] + oy, base[2]);
    this.heldGroup.rotation.set(rx, 0, rz);
    const ud = this.heldModel.userData;
    if (ud.water) {
      const c = CONTAINERS[this.s.container];
      const fill = kind === CONTAINERS[this.s.container].id ? this.s.carried / c.cap : this.cine ? 1 : 0;
      for (const w of ud.water) { w.visible = fill > 0.02; w.position.y = ud.wy[0] + (ud.wy[1] - ud.wy[0]) * fill; }
    }
  }

  // ------------------------------------------------------------------ aiming & actions
  computeAim() {
    const s = this.s, cam = this.world.camera, pl = this.player;
    const o = cam.position, d = new THREE.Vector3();
    cam.getWorldDirection(d);
    let best = null;
    const consider = (t, a) => { if (t >= 0 && (!best || t < best.t)) best = { t, ...a }; };
    consider(rayHit(o, d, this.tablePos.x, this.tablePos.y, this.tablePos.z, 0.75), { kind: 'table', max: 3.8 });
    consider(rayHit(o, d, this.troughPos.x, this.troughPos.y, this.troughPos.z, 1.7), { kind: 'trough', max: 4.5 });
    consider(rayHit(o, d, this.truckPos.x, this.truckPos.y, this.truckPos.z, 2.3), { kind: 'truck', max: 5 });
    for (const p of s.pumps) {
      const r = PUMP_SIZE[p.t] * 0.9 + 0.25, oo = this.pumpObjs.get(p.id);
      if (!oo) continue;
      consider(rayHit(o, d, p.x, oo.y + r * 0.4, p.z, r), { kind: 'pump', p, max: 4 + r });
    }
    for (const ro of this.relicObjs) {
      if (s.relics.includes(ro.def.id)) continue;
      consider(rayHit(o, d, ro.pos.x, ro.pos.y + Math.min(1.2, ro.r * 0.4), ro.pos.z, ro.r), { kind: 'relic', ro, max: 3.5 + ro.r });
    }
    for (const jo of this.junkObjs) {
      if (!jo.obj.visible) continue;
      const j = jo.def;
      consider(rayHit(o, d, j.x, j.y + 0.25, j.z, 0.6), { kind: 'junk', jo, max: 3.5 });
    }
    this.springObjs.forEach((so, i) => {
      if (s.springs[i] !== 1) return;
      consider(rayHit(o, d, so.pos.x, Math.max(so.pos.y, this.level) + 0.3, so.pos.z, 1.8), { kind: 'spring', i, max: 9 });
    });
    if (best && best.t > best.max) best = null;
    // standing right next to the catalog or the trough counts, even without aiming exactly
    if (!best) {
      const pp = pl.pos;
      if (Math.hypot(pp.x - this.tablePos.x, pp.z - this.tablePos.z) < 2.3 && Math.abs(pp.y + 1 - this.tablePos.y) < 1.5) best = { t: 1, kind: 'table' };
      else if (s.slot === 'c' && s.carried > 0 && Math.hypot(pp.x - this.troughPos.x, pp.z - this.troughPos.z) < 2.8) best = { t: 1, kind: 'trough' };
    }
    const sl = s.slot;
    // water surface
    let water = null;
    if (d.y < -0.02) {
      const t = (this.level - o.y) / d.y;
      const hx = o.x + d.x * t, hz = o.z + d.z * t;
      const depth = this.level - this.T.heightAt(hx, hz);
      water = { t, x: hx, z: hz, depth };
    }
    if (sl[0] === 'p' && !best) {
      const tier = +sl.slice(1);
      if (water && water.t < 22) {
        let reason = '';
        if (s.finale || s.ended) reason = 'There is nothing left to pump';
        else if (water.depth < MIN_PLACE[tier]) reason = `Too shallow here (a ${PUMPS[tier].name} needs ${MIN_PLACE[tier]} m)`;
        else if (!this.spaceFree(water.x, water.z, tier, null)) reason = 'Too close to another pump';
        else if (Math.abs(water.x - this.L.dock.x) < this.L.dock.w / 2 + PUMP_SIZE[tier] && water.z < this.L.dock.z0 && water.z > this.L.dock.z1 - PUMP_SIZE[tier]) reason = "That's the dock";
        return { kind: 'place', tier, x: water.x, z: water.z, ok: !reason, reason };
      }
      return { kind: 'place', tier, none: true };
    }
    if (best) return best;
    if (sl === 'c') {
      // the beach shelves gently, so be generous: any wet surface within a long arm's reach counts
      const inWater = pl.depth > 0.06;
      // at the water's edge and looking out over it: that's close enough
      let atEdge = false;
      if (water && water.depth > 0.01 && water.t < 10) {
        const hl = Math.hypot(d.x, d.z) || 1;
        for (const k of [0.8, 1.8, 2.8, 3.8]) {
          if (this.level - this.T.heightAt(pl.pos.x + d.x / hl * k, pl.pos.z + d.z / hl * k) > 0.005) { atEdge = true; break; }
        }
      }
      if ((water && water.t < REACH + 2.2 && water.depth > 0.01) || inWater || atEdge) return { kind: 'water' };
      if (water && water.depth > 0.01 && water.t < 14) return { kind: 'waterfar' };
    }
    return null;
  }

  primary() {
    if (this.anim || this.cine) return;
    const a = this.aim, s = this.s;
    if (!a) return;
    const c = CONTAINERS[s.container];
    if (a.kind === 'water' && s.slot === 'c') {
      if (s.finale && !s.ended) { this.ui.toast('Leave the last puddle be. Something is sleeping in it.'); return; }
      if (s.carried >= c.cap - 1e-6) { this.ui.toast('Full! Pour it into the Co-op trough by the tank.'); this.audio.play('error'); return; }
      this.anim = { kind: 'scoop', t: 0, dur: 0.55 };
      this.audio.play('scoop');
      const cam = this.world.camera, d = new THREE.Vector3(); cam.getWorldDirection(d);
      const p = this.player.pos;
      this.world.fx.splash(p.x + d.x * 1.4, this.level, p.z + d.z * 1.4, 10, 1.6, 0.08);
      return;
    }
    if (a.kind === 'trough') {
      if (s.slot !== 'c') { s.slot = 'c'; return; }
      if (s.carried <= 0) { this.ui.toast(`Your ${c.name.toLowerCase()} is empty. Scoop some lake water first.`); return; }
      this.anim = { kind: 'pour', t: 0, dur: 0.75 };
      this.audio.play('pour');
      return;
    }
    if (a.kind === 'table') { this.openShop(); return; }
    if (a.kind === 'truck') { this.hooks.openMenu && this.hooks.openMenu('travel'); return; }
    if (a.kind === 'waterfar') { this.ui.toast('Too far to reach. Get closer or aim lower at the water.'); return; }
    if (a.kind === 'place') {
      if (a.none) { this.ui.toast('Aim at the water to place the pump.'); return; }
      if (!a.ok) { this.ui.toast(a.reason, 'bad'); this.audio.play('error'); return; }
      this.anim = { kind: 'place', t: 0, dur: 0.4 };
      this.placePump(a.tier, a.x, a.z);
      return;
    }
    if (a.kind === 'spring') {
      const i = a.i;
      if (s.slot === 's' + i) {
        s.springs[i] = 2; s.caps[i] = 0; s.slot = 'c';
        this.springObjs[i].cap.visible = true;
        this.audio.play('cap');
        this.ui.toast(`${SPRINGS[i].name} capped. ${this.site.short} stops refilling from it.`, 'good');
        this.save();
      } else this.ui.toast(`Buy a cap for the ${SPRINGS[i].name} in the catalog's Springs page.`);
      return;
    }
    if (a.kind === 'pump' || a.kind === 'relic' || a.kind === 'junk') this.ui.toast('Press E to pick it up.');
  }

  interact() {
    if (this.cine) return;
    const a = this.aim, s = this.s;
    if (!a) return;
    if (a.kind === 'table') { this.openShop(); return; }
    if (a.kind === 'truck') { this.hooks.openMenu && this.hooks.openMenu('travel'); return; }
    if (a.kind === 'pump') { this.pickUpPump(a.p); return; }
    if (a.kind === 'relic') { this.takeRelic(a.ro); return; }
    if (a.kind === 'junk') { this.takeJunk(a.jo); return; }
  }

  relicReachable(ro) {
    const r = ro.def;
    if (r.revealAt !== undefined) return this.level <= r.revealAt;
    return this.level - ro.pos.y < 0.45;
  }
  takeRelic(ro) {
    const s = this.s, r = ro.def;
    if (!this.relicReachable(ro)) {
      this.ui.toast(r.revealAt !== undefined ? 'Too far out. Lower the lake a bit more and walk over.' : 'Too deep to reach. Drain a bit more water.');
      return;
    }
    const reward = r.reward * (1 + 0.5 * s.ngPlus);
    s.relics.push(r.id);
    s.money += reward; s.stats.earned += reward;
    s.hype += r.hype;
    if (!r.set) ro.obj.visible = false;
    this.audio.play('discover');
    this.ui.discovery(r.name, r.lore, `+${fmtMoney(reward)}  ·  hype +${Math.round(r.hype * 100)}%`);
    this.ui.flashMoney();
    this.updateObjectives();
    this.save();
  }
  takeJunk(jo) {
    const s = this.s, j = jo.def;
    if (this.level - j.y > 0.4) { this.ui.toast('Too deep to reach.'); return; }
    const depth = -j.y;
    let k = 0;
    while (k < JUNK_PAY.length - 2 && JUNK_PAY[k + 1][0] < depth) k++;
    const [d0, p0] = JUNK_PAY[k], [d1, p1] = JUNK_PAY[k + 1];
    const f = Math.max(0, Math.min(1, (depth - d0) / (d1 - d0)));
    const pay = Math.exp(Math.log(p0) + (Math.log(p1) - Math.log(p0)) * f) * (1 + 0.5 * s.ngPlus) * this.site.junkMult;
    s.junk.push(j.id);
    s.money += pay; s.stats.earned += pay; s.stats.junk++;
    jo.obj.visible = false;
    this.audio.play('coin');
    this.ui.toast(`Cleaned up ${JUNK_NAME[j.kind] || 'some junk'}. ${this.site.town}'s scrapyard pays ${fmtMoney(pay)}.`);
    this.ui.flashMoney();
    this.save();
  }

  finishAnim() {
    const a = this.anim, s = this.s, c = CONTAINERS[s.container];
    if (a.fake) { this.anim = null; return; }
    if (a.kind === 'scoop') {
      const amt = c.cap - s.carried;
      s.carried = c.cap;
      if (!s.ended) s.water = Math.max(this.puddleWater, s.water - amt);
      s.stats.scoops++;
      this.updateObjectives();
    }
    if (a.kind === 'pour') {
      const amt = s.carried;
      const pay = amt * price(this.e);
      s.carried = 0;
      s.money += pay; s.stats.earned += pay; s.stats.hand += amt; s.stats.pours++;
      this.manual.push([this.time, pay]);
      this.audio.play('coin');
      this.ui.floater('+' + fmtMoney(pay));
      this.ui.flashMoney();
      this.world.fx.splash(this.troughPos.x, this.troughPos.y + 0.1, this.troughPos.z, 14, 1.8, 0.1);
      this.updateObjectives();
    }
    this.anim = null;
  }

  // ------------------------------------------------------------------ catalog
  openShop() {
    this.hooks.openMenu && this.hooks.openMenu('shop');
  }
  shopTabs() {
    const s = this.s;
    const tabs = [
      { id: 'containers', name: 'Containers' }, { id: 'crew', name: 'Crew' }, { id: 'pumps', name: 'Pumps' },
      { id: 'pumping', name: 'Pump upgrades' }, { id: 'gear', name: 'Gear' }, { id: 'business', name: 'Business' },
    ];
    if (s.springs.some((v) => v > 0)) tabs.push({ id: 'springs', name: 'Springs', badge: s.springs.some((v, i) => v === 1 && !s.caps[i]) ? '!' : '' });
    return tabs;
  }
  shopItems(tab) {
    const s = this.s, e = this.e, out = [];
    const p = price(e);
    if (tab === 'containers') {
      CONTAINERS.forEach((c, i) => {
        if (i === 0) return;
        const state = s.container >= i ? 'owned' : i > s.container + 1 ? 'locked' : 'buy';
        out.push({ key: 'c:' + i, icon: icon(c.id), name: c.name, desc: c.desc, cost: c.cost, state,
          stats: `Holds ${fmtL(c.cap)} · ${fmtMoney(c.cap * p)} a trip${c.speed < 1 ? ` · ${Math.round((1 - c.speed) * 100)}% slower walking` : ''}`,
          req: state === 'locked' ? `Get the ${CONTAINERS[i - 1].name.toLowerCase()} first` : '' });
      });
    } else if (tab === 'crew') {
      const n = s.helpers, full = n >= e.helperMax;
      const nw = this.L.nearestWater(this.level), ht = helperTrip(Math.max(0, nw.d - REACH) + 1.5, e);
      out.push({ key: 'h', icon: icon('person', 0x3d7fb0), name: full ? 'Your crew is complete' : `Hire ${HELPERS.names[n % HELPERS.names.length]}`, sub: `${n} / ${e.helperMax} hired`,
        desc: 'A local who carries water from the lake to the trough, all day, every day, wherever you take them. Pay is a sandwich and your gratitude.',
        stats: `Each carries ${HELPERS.levels[e.helperLvl].cap} L a trip · about ${fmtRate(ht.cap / ht.time)} L/s right now (trips get longer as the shore moves)`,
        cost: full ? 0 : helperCost(n), state: full ? 'owned' : 'buy', ownedText: 'Full crew' });
      this.upgradeItems('crew', out);
    } else if (tab === 'pumps') {
      const lift = liftAt(this.level);
      PUMPS.forEach((pm, t) => {
        const locked = !pumpUnlocked(s, t);
        if (locked && pm.site && !siteUnlocked(s, pm.site)) return;   // don't spoil pumps from places you haven't reached
        out.push({ key: 'p:' + t, icon: icon('pump', pm.color), name: pm.name, sub: `${s.pumpsBought[t]} bought`, desc: pm.desc,
          stats: `${fmtRate(pm.flow * e.hose)} L/s · lifts ${pm.lift + e.lift} m · power at today's depth: ${Math.round(pumpEff(t, lift, e) * 100)}%`,
          cost: pumpCost(t, s.pumpsBought[t]), state: locked ? 'locked' : 'buy', req: locked ? `Buy two ${PUMPS[t - 1].name}s first` : '' });
      });
    } else if (tab === 'springs') {
      SPRINGS.forEach((sp, i) => {
        if (!s.springs[i]) return;
        const st = s.springs[i] === 2 ? 'owned' : s.caps[i] ? 'owned' : 'buy';
        out.push({ key: 's:' + i, icon: icon('spring'), name: 'Cap for the ' + sp.name, sub: `${sp.depth} m down`,
          desc: s.springs[i] === 2 ? 'Capped. Nice work.' : `Pouring ${sp.inflow} L/s back into the lake. Buy the cap, walk out to the spring and click on it to seal it.`,
          stats: s.springs[i] === 1 ? `Refilling ${sp.inflow} L/s` : '', cost: sp.capCost, state: st, ownedText: s.springs[i] === 2 ? 'Capped' : 'In your pocket' });
      });
    } else this.upgradeItems(tab, out);
    return out;
  }
  upgradeItems(cat, out) {
    const s = this.s, start = out.length;
    for (const u of UPGRADES) {
      if (u.cat !== cat) continue;
      if (u.at && u.at !== this.site.id) continue;                       // another place's local business
      if (u.req && u.req.site && !siteUnlocked(s, u.req.site)) continue;  // no spoilers for places you haven't reached
      const owned = upMaxed(u, s), ok = unlocked(u, s), lv = upLevel(u, s);
      out.push({ key: 'u:' + u.id, icon: icon(UP_ICON[u.id] || 'market'), name: u.name, desc: u.desc, cost: upCost(u, s),
        sub: u.repeat ? `level ${lv}${lv >= u.repeat.max ? ' (max)' : ''}` : '', ownedText: u.repeat ? 'Maxed out' : undefined,
        state: owned ? 'owned' : ok ? 'buy' : 'locked', req: !owned && !ok ? reqText(u) : '' });
    }
    // what you can buy first, then what's coming, then what you already have
    const rank = { buy: 0, locked: 1, owned: 2 };
    const mine = out.splice(start).sort((a, b) => rank[a.state] - rank[b.state] || a.cost - b.cost);
    out.push(...mine);
  }
  buy(key) {
    const s = this.s;
    const [kind, arg] = key.split(':');
    let cost = 0, done = null;
    if (kind === 'c') {
      const i = +arg; if (i !== s.container + 1) return false;
      cost = CONTAINERS[i].cost;
      done = () => { s.container = i; s.slot = 'c'; this.ui.toast(`Got the ${CONTAINERS[i].name.toLowerCase()}!`, 'good'); };
    } else if (kind === 'h') {
      if (s.helpers >= this.e.helperMax) return false;
      cost = helperCost(s.helpers);
      done = () => { const nm = HELPERS.names[s.helpers % HELPERS.names.length]; s.helpers++; this.syncHelpers(); this.ui.toast(`${nm} joined the crew!`, 'good'); };
    } else if (kind === 'p') {
      const t = +arg;
      if (!PUMPS[t] || !pumpUnlocked(s, t)) return false;
      cost = pumpCost(t, s.pumpsBought[t]);
      done = () => {
        s.pumpsBought[t]++;
        if (this.e.autodeploy && !s.finale && this.autoPlace(t)) this.ui.toast(`A ${PUMPS[t].name} was dropped into the lake for you.`, 'good');
        else {
          s.inv[t]++; s.slot = 'p' + t;
          this.ui.toast(`${PUMPS[t].name} is in your hotbar. Aim at the water and click to place it.`, 'good');
        }
      };
    } else if (kind === 'u') {
      const u = UP[arg];
      if (!u || upMaxed(u, s) || !unlocked(u, s)) return false;
      cost = upCost(u, s);
      done = () => {
        s.up[arg] = u.repeat ? upLevel(u, s) + 1 : 1;
        this.e = effects(s);
        this.ui.toast(u.repeat ? `${u.name}: level ${s.up[arg]}!` : `${u.name}: done!`, 'good');
        if (UP[arg].effect.price) this.refreshTroughSign();
        if (arg === 'bottle1' && !s.msgs.bottling) { s.msgs.bottling = 1; this.say('bottling'); }
        if (arg === 'phone') this.ui.toast('Press B anywhere to open the catalog.');
        if (arg === 'headlamp') this.ui.toast('Press F to switch the headlamp on and off.');
        for (const p of s.pumps) p.noPath = undefined;
        this.syncBuildings();
      };
    } else if (kind === 's') {
      const i = +arg;
      if (s.springs[i] !== 1 || s.caps[i]) return false;
      cost = SPRINGS[i].capCost;
      done = () => { s.caps[i] = 1; s.slot = 's' + i; this.ui.toast('Spring cap is in your hotbar. Walk to the spring and click on it.', 'good'); };
    }
    if (!done || s.money + 1e-9 < cost) { this.audio.play('error'); return false; }
    s.money -= cost;
    done();
    this.e = effects(s);
    this.audio.play('buy');
    this.updateObjectives();
    this.save();
    return true;
  }

  // ------------------------------------------------------------------ journal & map data
  journalRelics() {
    return RELICS.map((r, i) => {
      const found = this.s.relics.includes(r.id);
      const y = this.L.relics[i].y;
      const pitName = (this.site.labels.find((l) => l.at === 'pit') || { text: 'the pit' }).text;
      const isle = (this.site.labels.find((l) => l.at === 'island') || { text: 'the island' }).text;
      const hint = r.island ? `Out on ${isle}.` : r.crater ? `Deep in ${pitName.startsWith('The') ? pitName.replace('The', 'the') : pitName}, about ${Math.round(-y)} m down.` : `On the bottom, about ${(-y).toFixed(1)} m down.`;
      return { found, name: r.name, lore: r.lore, reward: r.reward * (1 + 0.5 * this.s.ngPlus), hype: r.hype, hint };
    });
  }
  journalPumps() {
    const s = this.s, e = this.e, lift = liftAt(this.level);
    return PUMPS.map((p, t) => {
      const mine = s.pumps.filter((q) => q.t === t);
      if (!mine.length && !s.inv[t] && !s.pumpsBought[t]) return null;
      const working = mine.filter((q) => q.st === 'ok' || q.st === 'weak').length;
      return { name: p.name, placed: mine.length, inv: s.inv[t], working: `${working} / ${mine.length}`, flow: p.flow * e.hose * pumpEff(t, lift, e), eff: Math.round(pumpEff(t, lift, e) * 100) + '%' };
    }).filter(Boolean);
  }
  liftNote() {
    const lift = liftAt(this.level);
    return `Water now has to be pushed up ${lift.toFixed(1)} m to the Co-op tank. Every pump loses power as that height grows; booster stations add ${this.e.lift} m of lift to every pump.`;
  }
  journalStats() {
    const s = this.s, st = s.stats;
    const h = Math.floor(st.play / 3600), m = Math.floor((st.play % 3600) / 60);
    return [
      ['Time playing', `${h}h ${m}m`], ['Days passed', s.day], ['Money earned', fmtMoney(st.earned)],
      ['Water you carried', fmtL(st.hand)], ['Water your crew carried', fmtL(st.helped)], ['Water pumped', fmtL(st.pumped)],
      [`Discoveries here`, `${s.relics.length} / ${RELICS.length}`], ['Discoveries everywhere', relicCount(s)], ['Junk cleaned up', st.junk], ['Hype', '+' + Math.round(s.hype * 100) + '%'],
      ['Places drained', SITES.filter((x) => siteEnded(s, x.id)).length + ' / ' + SITES.length],
      ['Pumps bought', s.pumpsBought.reduce((a, b) => a + b, 0)], ['Crew', s.helpers], ['Distance walked', fmtBig(this.player.walked + (st.walkedBase || 0)) + ' m'],
    ].concat(s.ngPlus ? [['New Game+', s.ngPlus]] : []);
  }
  mapMarks() {
    const s = this.s, out = [];
    out.push({ kind: 'label', x: this.L.cabin.x, z: this.L.cabin.z + 8, text: 'Cabin' });
    out.push({ kind: 'label', x: this.L.tank.x, z: this.L.tank.z + 7, text: 'Depot' });
    out.push({ kind: 'label', x: this.L.truck.x + 6, z: this.L.truck.z + 4, text: 'Truck' });
    const T = this.T;
    for (const lb of this.site.labels) {
      if (lb.below !== undefined && this.level > lb.below) continue;
      if (lb.at === 'island' && T.island) out.push({ kind: 'label', x: T.island.x, z: T.island.z + (lb.dz || 0), text: lb.text });
      if (lb.at === 'pit') out.push({ kind: 'label', x: T.pit.x, z: T.pit.z, text: lb.text });
      const rp = lb.at === 'rampA' ? T.ramps[0] : lb.at === 'rampB' ? T.ramps[1] : null;
      if (rp) out.push({ kind: 'label', x: rp.x0 + (rp.x1 - rp.x0) * 0.18, z: rp.z0 + (rp.z1 - rp.z0) * 0.18, text: lb.text });
    }
    this.relicObjs.forEach((ro) => {
      if (s.relics.includes(ro.def.id)) return;
      const near = ro.def.revealAt !== undefined ? this.level <= ro.def.revealAt + 0.5 : this.level < ro.pos.y + 1.5;
      if (near) out.push({ kind: 'dot', x: ro.pos.x, z: ro.pos.z, r: 4.5, color: '#fff', stroke: '#333' });
    });
    this.springObjs.forEach((so, i) => {
      if (s.springs[i] === 1) out.push({ kind: 'dot', x: so.pos.x, z: so.pos.z, r: 6, color: '#62cbe8', stroke: '#ff6b5f' });
      if (s.springs[i] === 2) out.push({ kind: 'dot', x: so.pos.x, z: so.pos.z, r: 4, color: '#8aa', stroke: '#333' });
    });
    for (const p of s.pumps) out.push({ kind: 'dot', x: p.x, z: p.z, r: 3 + p.t * 0.5, color: p.st === 'ok' ? '#86e28f' : p.st === 'dry' || p.st === 'dead' ? '#ff6b5f' : '#ffd35c', stroke: '#123' });
    for (const h of this.helperObjs) out.push({ kind: 'dot', x: h.parts.root.position.x, z: h.parts.root.position.z, r: 2.5, color: '#ffb3a1' });
    return out;
  }

  // ------------------------------------------------------------------ objectives & messages
  objectiveDone(o) {
    const s = this.s, lv = this.level, id = o.id;
    if (o.level !== undefined) return lv <= o.level;
    if (o.relic) return s.relics.includes(o.relic);
    if (o.finale) return s.finale || s.ended;
    if (o.bottom) return s.ended || !!this.cine;
    if (o.cap !== undefined) return s.springs[o.cap] === 2;
    if (o.pumps) return s.pumps.length >= o.pumps || s.ended;
    switch (id) {
      case 'scoop': return s.stats.scoops > 0;
      case 'pour': return s.stats.pours > 0;
      case 'earn': return s.money >= 0.6 || s.container >= 1;
      case 'pan': return s.container >= 1;
      case 'bucket': return s.container >= 2;
      case 'helper': return s.helpers >= 1;
      case 'pump': return s.stats.placed > 0;
      case 'cm': return lv <= -0.05;
      case 'relic': return s.relics.length > 0;
      case 'm1': return lv <= -1;
      case 'island': return s.relics.includes('lookout');
      case 'bottling': return !!s.up.bottle1;
      case 'm5': return lv <= -5;
      case 'wreck': return s.relics.includes('wreck');
      case 'plain': return lv <= -12;
      case 'hollow': return s.finale;
      case 'bottom': return s.ended || !!this.cine;
    }
    return false;
  }
  updateObjectives(silent = false) {
    const s = this.s;
    let first = null, newly = false;
    for (const o of OBJECTIVES) {
      if (!s.done[o.id] && this.objectiveDone(o)) { s.done[o.id] = 1; if (!silent) newly = o; }
      if (!s.done[o.id] && !first) first = o;
    }
    if (newly && !silent) { this.ui.toast('✓ ' + newly.text, 'good'); this.audio.play('goal'); }
    if (s.ended) {
      const nx = this.site.next && SITE[this.site.next];
      if (nx && !siteEnded(s, nx.id)) this.ui.goal(`Drive to ${nx.name}`, `${this.site.endedGoal[1]} The truck is parked by the cabin: walk up to it and press E.`, false);
      else if (!this.site.next) this.ui.goal(this.site.endedGoal[0], this.site.endedGoal[1], false);
      else this.ui.goal(this.site.endedGoal[0], `${this.site.endedGoal[1]} The truck by the cabin can take you anywhere you have been.`, false);
    } else if (first) {
      let hint = first.hint;
      if (first.pumps && s.inv.every((n) => !n)) hint = 'Buy one from the catalog on the cabin porch (or with B, if you have the phone).';
      if (first.id === 'earn') hint = `${fmtMoney(Math.min(s.money, 0.6))} of $0.60. ` + hint;
      this.ui.goal(first.text, hint, !!newly);
    } else this.ui.goal('Keep draining', '', false);
    // depth messages
    const lv = this.level;
    for (const [k, d] of this.site.depthMsgs) if (!s.msgs[k] && lv <= d) { s.msgs[k] = 1; if (!silent) this.say(k); }
  }
  say(k) {
    const m = MESSAGES[k];
    if (!m) return;
    this.ui.message(m[0], m[1]);
    this.audio.play('msg');
  }
  onSpring(i) {
    const sp = SPRINGS[i];
    this.audio.play('spring');
    this.ui.message(this.site.springWho || 'Grandpa\'s notebook', `"Careful once she's ${sp.depth} metres down: the ${sp.name.toLowerCase()} wakes up." It's pouring ${fmtRate(sp.inflow)} L/s back in. Buy a cap in the catalog (Springs).`);
    this.ui.toast(`A spring burst open: +${fmtRate(sp.inflow)} L/s flowing back in!`, 'bad');
    this.save();
  }
  onFinale() {
    this.audio.play('hum');
    this.ui.message(this.site.finaleMsg[0], this.site.finaleMsg[1]);
    this.updateObjectives();
    this.save();
  }

  // ------------------------------------------------------------------ alerts & HUD
  alerts() {
    const s = this.s, out = [];
    if (s.ended) return out;
    let dry = 0, weak = 0, crawl = 0, dead = 0;
    for (const p of s.pumps) { if (p.st === 'dry') dry++; else if (p.st === 'weak') weak++; else if (p.st === 'crawl') crawl++; else if (p.st === 'dead') dead++; }
    if (dead && !s.finale) out.push({ text: `${dead} pump${dead > 1 ? 's are' : ' is'} too weak to lift water from this deep (0% power). Pick ${dead > 1 ? 'them' : 'it'} up with E to free the space, or buy boosters.` });
    if (dry && !s.finale) out.push({ text: this.e.crawler ? `${dry} pump${dry > 1 ? 's are' : ' is'} stuck aground (no deeper water nearby)` : `${dry} pump${dry > 1 ? 's are' : ' is'} aground: walk over, press E to pick ${dry > 1 ? 'them' : 'it'} up and place deeper` });
    if (crawl) out.push({ text: `${crawl} pump${crawl > 1 ? 's' : ''} crawling to deeper water`, warn: true });
    if (weak) out.push({ text: `${weak} pump${weak > 1 ? 's' : ''} can barely lift from this depth: better pumps or a booster will help`, warn: true });
    SPRINGS.forEach((sp, i) => { if (s.springs[i] === 1) out.push({ text: `${sp.name} is refilling it: +${fmtRate(sp.inflow)} L/s` + (s.caps[i] ? ' (you have its cap: click it on the spring)' : ' (cap it from the catalog)') }); });
    return out;
  }
  hud() {
    const s = this.s, frac = s.water / V, c = CONTAINERS[s.container];
    const mr = this.manualRate().money;
    const net = this.r.drain - this.r.inflow;
    const h = Math.floor(s.tod * 24), mi = Math.floor((s.tod * 24 * 60) % 60);
    const pct = frac >= 0.99995 ? '100% full' : frac > 0.1 ? (frac * 100).toFixed(2) + '% full' : (frac * 100).toFixed(3) + '% full';
    this.ui.hud({
      money: s.money,
      incomeText: `+${fmtMoney(this.r.inc + mr)}/s` + (s.hype > 0 ? ` · hype +${Math.round(s.hype * 100)}%` : ''),
      lakeName: s.ended ? this.site.endedLake[0] : this.site.name, pct: s.ended ? '100% full' : pct, frac: s.ended ? 1 : frac,
      levelText: s.ended ? this.site.endedLake[1] : `Water level ${this.level < 0 ? '−' : ''}${Math.abs(this.level).toFixed(2)} m`,
      flowText: s.ended ? '' : net >= 0 ? `−${fmtRate(net)} L/s` : `+${fmtRate(-net)} L/s rising`, rising: net < -1e-6,
      carryName: c.name, carryText: `${fmtL(s.carried)} / ${fmtL(c.cap)}`, carryFrac: s.carried / c.cap,
      day: s.day, time: `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`,
      shopOpen: this.ui.isOpen('shop'),
    });
    this.ui.alerts(this.alerts());
  }
  prompt() {
    const a = this.aim, s = this.s, c = CONTAINERS[s.container];
    if (this.cine) return '';
    if (!a) return '';
    switch (a.kind) {
      case 'water': return s.carried >= c.cap - 1e-6 ? `Full<small>Pour it into the Co-op trough</small>` : `<b>Click</b> to scoop<small>${c.name} · ${fmtL(c.cap)}</small>`;
      case 'waterfar': return `<small>Get closer or aim lower to scoop</small>`;
      case 'trough': return s.carried > 0 ? `<b>Click</b> to pour ${fmtL(s.carried)} · ${fmtMoney(s.carried * price(this.e))}` : `Co-op trough<small>Bring lake water here</small>`;
      case 'table': return `<b>E</b> Open the ${this.site.supply} catalog`;
      case 'truck': return '<b>E</b> Drive somewhere else<small>Your pumps and crew come with you</small>';
      case 'pump': {
        const st = a.p.st === 'ok' ? `working · ${Math.round((a.p.eff || 0) * 100)}% power` : a.p.st === 'weak' ? `struggling · ${Math.round((a.p.eff || 0) * 100)}% power` : a.p.st === 'dead' ? 'too weak for this depth' : a.p.st === 'crawl' ? 'crawling' : 'aground';
        return `<b>E</b> Pick up ${PUMPS[a.p.t].name}<small>${st}</small>`;
      }
      case 'relic': return this.relicReachable(a.ro) ? `<b>E</b> ${a.ro.def.set ? 'Examine' : 'Pick up'}: something interesting` : `Something's down there<small>${a.ro.def.revealAt !== undefined ? 'Out on the island. Lower the lake to walk over.' : 'Too deep to reach yet'}</small>`;
      case 'junk': return this.level - a.jo.def.y > 0.4 ? 'Junk<small>Too deep to reach yet</small>' : `<b>E</b> Clean up ${JUNK_NAME[a.jo.def.kind]}`;
      case 'spring': return s.slot === 's' + a.i ? `<b>Click</b> to cap the ${SPRINGS[a.i].name}` : `${SPRINGS[a.i].name} · +${SPRINGS[a.i].inflow} L/s<small>Buy its cap in the catalog</small>`;
      case 'place': {
        if (a.none) return `Aim at the water to place the ${PUMPS[a.tier].name}`;
        const eff = Math.round(pumpEff(a.tier, liftAt(this.level), this.e) * 100);
        return a.ok ? `<b>Click</b> to place ${PUMPS[a.tier].name}<small>R to turn · power at this depth ${eff}%</small>` : `<small>${a.reason}</small>`;
      }
    }
    return '';
  }

  // ------------------------------------------------------------------ per-frame
  update(dt, inp, menuOpen) {
    this.time += dt;
    const s = this.s, pl = this.player;
    if (this.cine) this.updateCine(dt);
    else {
      pl.update(dt, inp, {
        level: this.level, wade: this.e.wade, frozen: menuOpen,
        speedMul: this.e.speed * (s.slot === 'c' ? CONTAINERS[s.container].speed : 1),
      });
      this.simAcc += dt;
      while (this.simAcc >= 0.1) { this.tick(0.1); this.simAcc -= 0.1; }
    }
    if (this.anim) { this.anim.t += dt; if (this.anim.t >= this.anim.dur) this.finishAnim(); }
    this.world.setLevel(this.level);
    this.world.setTime(s.tod);
    this.world.lampOn = !!this.lamp && !!this.e.lamp;
    this.updatePumps(dt);
    this.updateHelpers(dt);
    this.updateTourists(dt);
    this.updateEffects(dt);
    this.updateCreature(dt);
    if (!menuOpen && !this.cine) {
      this.aim = this.computeAim();
      this.ui.prompt(this.prompt());
    } else { this.aim = null; this.ui.prompt(''); }
    // pump ghost
    this.ghosts.forEach((g) => { g.visible = false; });
    const a = this.aim;
    if (a && a.kind === 'place' && !a.none) {
      const g = this.ghosts[a.tier];
      g.visible = true;
      g.position.set(a.x, this.level - DRAFT[a.tier], a.z);
      g.rotation.y = this.ghostRot;
      const mat = a.ok ? MAT.ghostOk : MAT.ghostBad;
      if (g.userData.mat !== mat) { g.traverse((o) => { if (o.isMesh) o.material = mat; }); g.userData.mat = mat; }
    }
    this.updateHeld(dt);
    this.ui.hotbar(this.hotItems(), s.slot);
    this.hudAcc += dt;
    if (this.hudAcc > 0.1) { this.hudAcc = 0; this.hud(); if (this.ui.isOpen('shop')) this.ui.refreshShop(); }
    this.objAcc += dt;
    if (this.objAcc > 0.5) { this.objAcc = 0; if (!this.cine) this.updateObjectives(); if (this.ui.isOpen('map')) this.ui.drawMap(); }
    this.saveAcc += dt;
    if (this.saveAcc > 20) { this.saveAcc = 0; this.save(); }
    this.envAcc += dt;
    if (this.envAcc > 0.1) { this.envAcc = 0; this.computeEnv(); }
    this.audio.update(dt, this.envState);
  }

  computeEnv() {
    const pl = this.player.pos, T = this.T, lv = this.level, en = this.envState;
    en.height = Math.max(0, pl.y - L0);
    let shore = this.player.depth > 0.05 ? 1 : 0;
    if (!shore) for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; if (T.heightAt(pl.x + Math.cos(a) * 7, pl.z + Math.sin(a) * 7) < lv) { shore = 0.6; break; } }
    en.shore = shore;
    let pump = 0, tier = 0;
    for (const p of this.s.pumps) {
      if (p.st !== 'ok' && p.st !== 'weak') continue;
      const d2 = (p.x - pl.x) ** 2 + (p.z - pl.z) ** 2;
      const v = (0.4 + p.t * 0.25) / (1 + d2 / 60);
      if (v > 0.05) tier = Math.max(tier, p.t);
      pump += v;
    }
    en.pump = pump; en.pumpTier = tier;
    en.night = this.world.night || 0;
  }

  updateEffects(dt) {
    const fx = this.world.fx, glow = this.world.glow, s = this.s, pl = this.player.pos;
    this.fxAcc += dt;
    const tick = this.fxAcc > 0.05;
    if (tick) this.fxAcc = 0;
    // water into the Co-op tank
    if (this.r.pump > 0 && tick) {
      for (let k = 0; k < 3; k++) fx.emit(this.spout.x + (Math.random() - 0.5) * 0.1, this.spout.y, this.spout.z + 0.1, (Math.random() - 0.5) * 0.2, -0.5, 0.25, 0.55, 0.16, 0.7, 0.86, 0.95, 0.8, -9.8);
    }
    if (!tick) return;
    // springs
    this.springObjs.forEach((so, i) => {
      if (s.springs[i] !== 1) return;
      const under = this.level - so.pos.y;
      if (pl.distanceTo(so.pos) > 120) return;
      for (let k = 0; k < 3; k++) {
        if (under > 0.1) fx.emit(so.pos.x + (Math.random() - 0.5) * 1.6, this.level + 0.05, so.pos.z + (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 0.6, 0.6 + Math.random() * 0.6, (Math.random() - 0.5) * 0.6, 0.7, 0.18, 0.92, 0.97, 1, 0.75, -3, 0.2);
        else fx.emit(so.pos.x + (Math.random() - 0.5) * 0.5, so.pos.y + 0.2, so.pos.z + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 1.2, 3 + Math.random() * 2.5, (Math.random() - 0.5) * 1.2, 1.1, 0.16, 0.8, 0.92, 1, 0.85, -9.8);
      }
    });
    // the hot spring steams once the quarry has filled back up
    if (this.site.finale.kind === 'drill' && s.ended) {
      for (let k = 0; k < 2; k++) {
        const a = Math.random() * PI * 2, r = 6 + Math.random() * 50;
        const x = pl.x + Math.cos(a) * r, z = pl.z + Math.sin(a) * r;
        if (this.level - this.T.heightAt(x, z) < 0.5) continue;
        fx.emit(x, this.level + 0.1, z, 0.2, 0.7 + Math.random() * 0.6, 0, 4, 1.1, 0.94, 0.95, 0.96, 0.22, 0.15, 1.2, 0.2);
      }
    }
    // glints on things you can reach now
    for (const ro of this.relicObjs) {
      if (s.relics.includes(ro.def.id) || !this.relicReachable(ro)) continue;
      if (Math.random() > 0.25) continue;
      if (pl.distanceTo(ro.pos) > 110) continue;
      const a = Math.random() * PI * 2, r = Math.random() * ro.r * 0.6;
      glow.emit(ro.pos.x + Math.cos(a) * r, ro.pos.y + 0.3 + Math.random() * Math.min(2, ro.r * 0.6), ro.pos.z + Math.sin(a) * r, 0, 0.5, 0, 0.9, 0.22, 1, 0.85, 0.4, 1, 0, -0.1);
    }
    for (const ro of this.relicObjs) if (ro.obj.userData.spin) ro.obj.userData.spin.rotation.y += dt * 4;
  }

  // ------------------------------------------------------------------ the finale piece, the teaser and the endings
  resetFinalePiece() {
    const L = this.L, k = this.site.finale.kind;
    if (this.creature) {
      const c = this.creature;
      c.root.position.set(L.creature.x, L.creature.y - 0.25, L.creature.z);
      c.root.rotation.y = yawTo(Math.cos(this.T.pit.ramp), Math.sin(this.T.pit.ramp));
      c.raise = 0; c.blink = 1;
      c.root.visible = true;
    }
    if (this.drill) { this.drill.userData.string.position.y = 0; this.drill.visible = true; }
    if (this.ice) {
      this.ice.visible = true;
      for (const p of this.ice.userData.pieces) { p.m.position.copy(p.m.userData.home || (p.m.userData.home = p.m.position.clone())); p.m.visible = true; }
    }
    if (k === 'thaw' && this.creature) this.creature.root.position.y = L.creature.y + 0.4;
  }

  updateCreature(dt) {
    const c = this.creature, s = this.s, kind = this.site.finale.kind;
    if (c && !this.cine && !s.ended) {
      c.blink = 1; c.raise = 0;
      poseCreature(c, 0, kind === 'thaw' ? 0 : this.time);
      c.root.position.y = this.L.creature.y + (kind === 'thaw' ? 0.4 : -0.25 + Math.sin(this.time * 0.5) * 0.04);
    }
    if (c && s.ended && !this.cine) {
      // she swims lazy circles around the water
      const a = this.time * 0.035;
      const R = kind === 'thaw' ? [70, 40, 0] : [48, 40, -12];
      const x = Math.cos(a) * R[0], z = R[2] + Math.sin(a) * R[1];
      c.root.position.set(x, L0 - (kind === 'thaw' ? 1.8 : 1.25), z);
      c.root.rotation.y = yawTo(-Math.sin(a), Math.cos(a));
      c.blink = Math.sin(this.time * 0.7) > 0.97 ? 1 : 0;
      poseCreature(c, 0.9, this.time, Math.sin(this.time * 0.2) * 0.5);
    }
    // the night visitor at Hollowmere
    const T = this.teaser, tc = this.teaserC;
    const night = this.world.night || 0;
    if (tc && !T.on) {
      tc.root.visible = false;
      if (night > 0.75 && !s.ended && !s.finale && this.level > -8 && !this.cine) {
        T.next -= dt;
        if (T.next <= 0) {
          T.next = 70 + Math.random() * 120;
          if (Math.random() < 0.6) {
            const pl = this.player.pos;
            for (let k = 0; k < 40; k++) {
              const a = Math.random() * PI * 2, r = 70 + Math.random() * 60;
              const x = pl.x + Math.cos(a) * r, z = pl.z + Math.sin(a) * r;
              if (this.level - this.T.heightAt(x, z) < 6) continue;
              T.on = true; T.t = 0;
              tc.root.position.set(x, this.level - 2.7, z);
              tc.root.rotation.y = yawTo(pl.x - x, pl.z - z) + 1.2;
              tc.blink = 0;
              this.audio.play('hum');
              break;
            }
          }
        }
      }
    } else if (tc) {
      T.t += dt;
      tc.root.visible = true;
      const up = T.t < 4 ? ease(T.t / 4) : T.t < 11 ? 1 : 1 - ease((T.t - 11) / 4);
      tc.root.position.y = this.level - 2.7 - (1 - up) * 6;
      poseCreature(tc, up, this.time, Math.sin(T.t * 0.4) * 0.6);
      if (T.t > 15) { T.on = false; tc.root.visible = false; }
    }
    // the finale starts when you walk up to it
    if (this.playing && s.finale && !s.ended && !this.cine) {
      const d = Math.hypot(this.player.pos.x - this.L.creature.x, this.player.pos.z - this.L.creature.z);
      if (d < (kind === 'mossy' ? 17 : 20)) this.startCine();
    }
  }

  startCine() {
    this.cine = { stage: 0, t: 0 };
    this.anim = null;
    this.audio.play('hum');
    const kind = this.site.finale.kind;
    this.ui.cine(kind === 'drill' ? 'Steam hisses up around Big Bertha. The rock under your boots is warm, and it is humming.'
      : kind === 'thaw' ? 'A wall of blue ice fills the glacier heart. Inside it, something enormous is curled up like a sleeping cat.'
        : 'The last puddle shivers. Under the moss, something enormous takes a long, slow breath.');
    this.updateObjectives();
  }
  lookAt(x, y, z, k) {
    const pl = this.player, cam = this.world.camera;
    const dx = x - cam.position.x, dy = y - cam.position.y, dz = z - cam.position.z;
    const yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(dy, Math.hypot(dx, dz));
    let dyaw = yaw - pl.yaw;
    while (dyaw > PI) dyaw -= PI * 2;
    while (dyaw < -PI) dyaw += PI * 2;
    pl.yaw += dyaw * k; pl.pitch += (pitch - pl.pitch) * k;
  }
  cineFocus() {
    const v = new THREE.Vector3();
    if (this.creature) this.creature.head.getWorldPosition(v);
    else if (this.drill) { v.copy(this.drill.position); v.y += 3.5; }
    return v;
  }
  updateCine(dt) {
    const C = this.cine, pl = this.player;
    C.t += dt;
    const kind = this.site.finale.kind;
    const head = this.cineFocus();
    const hold = (k = 2) => { this.lookAt(head.x, head.y, head.z, Math.min(1, dt * k)); pl.update(dt, {}, { level: this.level, wade: this.e.wade, frozen: true, speedMul: 1 }); };
    if (C.stage === 3) { this.updateRefill(dt, head); return; }
    if (C.stage === 4) {
      if (C.t > 1.5 && !C.moved) { C.moved = true; this.finishEnding(); }
      return;
    }
    if (kind === 'mossy') this.cineMossy(dt, C, head, hold);
    else if (kind === 'drill') this.cineDrill(dt, C, head, hold);
    else this.cineThaw(dt, C, head, hold);
  }
  cineMossy(dt, C, head, hold) {
    const c = this.creature, pl = this.player;
    if (C.stage === 0) {
      hold(1.5);
      c.blink = C.t < 2 ? 1 : C.t < 2.3 ? 0 : C.t < 2.5 ? 1 : 0;
      c.raise = ease((C.t - 2.5) / 3.5);
      poseCreature(c, c.raise, this.time, Math.max(0, C.t - 6) * 0.05);
      if (C.t > 4 && !C.said) { C.said = true; this.ui.cine('She lifts her head out of the puddle and looks straight at you. Then, very hard, at Grandpa\'s mug.'); }
      if (C.t > 8.5) {
        C.stage = 1;
        this.hooks.unlock && this.hooks.unlock();
        this.ui.cine(`<div class="note">There's a jam jar at your feet with a note inside, in Grandpa's handwriting:

"Kiddo, if you're reading this, you did it. You drained the whole blessed lake. Told you she was real.

Her name is Mossy. She's older than Dryburg and gentler than a Sunday. She's not dangerous, she's just thirsty, and a little shy.

Give her the last drop. You'll understand.

Love, Grandpa Ned"</div>`, [{ text: 'Pour the last drop from Grandpa\'s mug', fn: () => this.pourLastDrop() }]);
      }
      return;
    }
    if (C.stage === 1) { poseCreature(c, 1, this.time, 0); hold(); return; }
    if (C.stage === 2) {
      hold();
      if (C.t < 1.4) {
        const cam = this.world.camera.position, f = Math.random();
        this.world.fx.emit(cam.x + (head.x - cam.x) * 0.15, cam.y - 0.3, cam.z + (head.z - cam.z) * 0.15, (head.x - cam.x) * 0.55, 2.5 + f, (head.z - cam.z) * 0.55, 1.1, 0.1, 0.75, 0.9, 1, 0.9, -7);
      }
      poseCreature(c, 1, this.time, 0);
      if (C.t > 1.6 && C.t < 2.2) c.head.rotation.x -= (C.t - 1.6) * 0.8;
      if (C.t > 2.2 && !C.sneezed) {
        C.sneezed = true;
        this.audio.play('sneeze');
        pl.shake = 1.4;
        for (let k = 0; k < 160; k++) {
          const a = Math.random() * PI * 2, sp = 2 + Math.random() * 8;
          this.world.fx.emit(head.x, head.y, head.z, Math.cos(a) * sp, 2 + Math.random() * 8, Math.sin(a) * sp, 1.5 + Math.random(), 0.25, 0.82, 0.93, 0.98, 0.9, -9.8);
        }
        this.ui.cine('<b>AH... AH... AAH-CHOO!</b><br>Every pump on Hollowmere coughs, rattles... and starts running backwards.');
      }
      if (C.t > 4.5) this.beginRefill(['Hollowmere fills back up. Mossy swims up with it, humming.', 'Up on the shore, Dryburg sets off every firework it owns.']);
    }
  }
  cineDrill(dt, C, head, hold) {
    const d = this.drill, pl = this.player;
    const steam = (n, power) => {
      for (let k = 0; k < n; k++) {
        const a = Math.random() * PI * 2, r = Math.random() * 2;
        this.world.fx.emit(d.position.x + Math.cos(a) * r, d.position.y + 0.3, d.position.z + Math.sin(a) * r, (Math.random() - 0.5) * 0.8, power * (1 + Math.random()), (Math.random() - 0.5) * 0.8, 2.5, 0.5, 0.92, 0.94, 0.95, 0.5, 0.4, 1.2, 0.3);
      }
    };
    if (C.stage === 0) {
      hold(1.5);
      if (Math.random() < 0.5) steam(1, 1.2);
      if (C.t > 4 && !C.said) { C.said = true; this.ui.cine('Big Bertha, the drill that flooded Cinder Quarry in 1931. Its bit is still jammed deep in the rock, and something underneath is warm.'); }
      if (C.t > 8.5) {
        C.stage = 1;
        this.hooks.unlock && this.hooks.unlock();
        this.ui.cine(`<div class="note">A tin is wired to the lever. Inside, a note in pencil:

"Ned, if you ever get down here: don't pull this lever.

...Unless you want Ashby to have the warmest water in the world. The drill hit a hot spring, deep down, and it's been trying to come up ever since. Pull Bertha out and let it.

I kept a map of where your little friend came from. It's somewhere down here, on brass. Find it.

Ida Ash, Foreman, 1958"</div>`, [{ text: 'Pull Big Bertha\'s lever', fn: () => this.pourLastDrop() }]);
      }
      return;
    }
    if (C.stage === 1) { hold(); if (Math.random() < 0.3) steam(1, 1.2); return; }
    if (C.stage === 2) {
      hold();
      pl.shake = Math.max(pl.shake || 0, 0.35);
      const str = d.userData.string;
      str.position.y = Math.min(9, ease(C.t / 4) * 9);
      steam(4, 3 + C.t);
      if (C.t > 0.4 && !C.groan) { C.groan = true; this.audio.play('hum'); this.ui.cine('<b>GRRRRRNNK.</b><br>Big Bertha shudders, and the whole drill string slides up out of the rock.'); }
      if (C.t > 3.2 && !C.burst) {
        C.burst = true;
        this.audio.play('splash'); pl.shake = 1.4;
        for (let k = 0; k < 220; k++) {
          const a = Math.random() * PI * 2, sp = 1 + Math.random() * 4;
          this.world.fx.emit(d.position.x, d.position.y + 0.5, d.position.z, Math.cos(a) * sp, 8 + Math.random() * 10, Math.sin(a) * sp, 2 + Math.random(), 0.3, 0.85, 0.93, 0.98, 0.9, -9.8);
        }
      }
      if (C.t > 5) this.beginRefill(['Hot water pours up from deep below. Cinder Quarry fills, steaming, in minutes.', 'Ashby comes down to the rim in bathrobes and sets off every firework it owns.']);
    }
  }
  cineThaw(dt, C, head, hold) {
    const c = this.creature, pl = this.player, ice = this.ice;
    if (C.stage === 0) {
      hold(1.2);
      if (C.t > 4 && !C.said) { C.said = true; this.ui.cine('She looks exactly like Mossy, only far, far bigger. Frost on her eyelids. Breathing once a minute.'); }
      if (C.t > 8.5) {
        C.stage = 1;
        this.hooks.unlock && this.hooks.unlock();
        this.ui.cine(`<div class="note">The last page of Grandpa's first notebook, 1958:

"Her mother is asleep in the ice and I can't wake her. I tried fire, I tried shouting, I tried a pickaxe. Nothing.

If anybody ever finds a way, it won't be a machine. It'll be something warm, from home.

I'm taking the little one down the valley, to Hollowmere. I'll look after her. Somebody should."</div>`, [{ text: 'Pour Grandpa\'s mug of Hollowmere water over the ice', fn: () => this.pourLastDrop() }]);
      }
      return;
    }
    if (C.stage === 1) { hold(); return; }
    if (C.stage === 2) {
      hold();
      if (C.t > 1.2 && !C.crack) {
        C.crack = true;
        this.audio.play('splash'); pl.shake = 1.6;
        this.ui.cine('The ice creaks. Cracks. Then bursts.');
        for (const p of ice.userData.pieces) {
          const dir = new THREE.Vector3(p.m.position.x, 0, p.m.position.z).normalize();
          p.v.set(dir.x * (4 + Math.random() * 4), 5 + Math.random() * 4, dir.z * (4 + Math.random() * 4));
        }
        for (let k = 0; k < 200; k++) {
          const a = Math.random() * PI * 2, sp = 2 + Math.random() * 9;
          this.world.glow.emit(ice.position.x, ice.position.y + 3, ice.position.z, Math.cos(a) * sp, 2 + Math.random() * 8, Math.sin(a) * sp, 1.6, 0.35, 0.7, 0.9, 1, 1, -6, -0.2, 0.5);
        }
      }
      if (C.crack) {
        for (const p of ice.userData.pieces) {
          p.v.y -= 14 * dt;
          p.m.position.addScaledVector(p.v, dt / ice.scale.x);
          p.m.rotation.x += dt * 1.5; p.m.rotation.z += dt;
          if (p.m.position.y < -6) p.m.visible = false;
        }
        c.blink = C.t < 2.6 ? 1 : C.t < 2.9 ? 0 : C.t < 3.1 ? 1 : 0;
        c.raise = ease((C.t - 2.4) / 3);
        poseCreature(c, c.raise, this.time, 0);
      }
      if (C.t > 4.2 && !C.sang) { C.sang = true; this.audio.play('hum'); this.ui.cine('She lifts her head, blinks at you, and sings one long, low note that echoes all the way down the valley.'); }
      if (C.t > 8) this.beginRefill(['The glacier melts into the tarn, and she rises with it.', 'Far down the valley, in Hollowmere, Mossy sings back. Hightop sets off every firework it owns.']);
    }
  }
  beginRefill(lines) {
    const C = this.cine;
    C.stage = 3; C.t = 0; C.w0 = this.s.water; C.fw = 0; C.lines = lines;
    this.ui.cine('');
  }
  updateRefill(dt, head) {
    const C = this.cine, s = this.s, pl = this.player, kind = this.site.finale.kind;
    const D = 30;
    const f = ease(C.t / D);
    s.tod += (0.8 - s.tod) * Math.min(1, dt * 0.08);
    s.water = C.w0 + (V - C.w0) * f;
    this.level = this.T.levelForFrac(s.water / V);
    const cam = this.world.camera;
    const ground = pl.groundAt(pl.pos.x, pl.pos.z);
    pl.pos.y = Math.max(ground, this.level - 1.3);
    pl.update(dt, {}, { level: this.level, wade: 99, frozen: true, speedMul: 1 });
    if (this.level - ground > 1.3) cam.position.y = this.level + 0.45 + Math.sin(this.time * 1.3) * 0.08;
    const c = this.creature;
    if (c) {
      // she rises with the water and swims a slow circle
      const a = C.t * 0.12;
      const cx = this.L.creature.x + Math.cos(a) * Math.min(30, C.t * 1.5), cz = this.L.creature.z + Math.sin(a) * Math.min(30, C.t * 1.5);
      c.root.position.set(cx, Math.max(this.L.creature.y - 0.25, this.level - (kind === 'thaw' ? 1.8 : 1.25)), cz);
      c.root.rotation.y = yawTo(-Math.sin(a), Math.cos(a));
      poseCreature(c, 1, this.time, Math.sin(C.t * 0.5) * 0.4);
      c.head.getWorldPosition(head);
    } else {
      head.set(this.L.creature.x, this.level + 2, this.L.creature.z);
      // steam off the rising hot water
      for (let k = 0; k < 3; k++) {
        const a = Math.random() * PI * 2, r = Math.random() * 40;
        this.world.fx.emit(head.x + Math.cos(a) * r, this.level + 0.1, head.z + Math.sin(a) * r, 0, 1 + Math.random(), 0, 3, 0.8, 0.94, 0.95, 0.96, 0.35, 0.3, 1.5, 0.3);
      }
    }
    this.lookAt(head.x, head.y, head.z, Math.min(1, dt * 1.2));
    if (C.t > 3 && !C.said2) { C.said2 = true; this.ui.cine(C.lines[0]); }
    if (C.t > 14) {
      C.fw -= dt;
      if (C.fw <= 0) { C.fw = 0.45 + Math.random() * 0.5; this.firework(); }
      if (!C.said3) { C.said3 = true; this.ui.cine(C.lines[1]); }
    }
    if (C.t >= D + 3) { C.stage = 4; C.t = 0; this.ui.fade(1); this.ui.cine(''); }
  }
  firework() {
    const g = this.world.glow;
    const x = (Math.random() - 0.5) * 120, z = -20 + (Math.random() - 0.5) * 100, y = 35 + Math.random() * 30;
    const cols = [[1, 0.5, 0.3], [1, 0.85, 0.35], [0.5, 0.85, 1], [0.7, 1, 0.6], [1, 0.5, 0.85]];
    const [r, gg, b] = cols[Math.floor(Math.random() * cols.length)];
    for (let k = 0; k < 90; k++) {
      const u = Math.random() * 2 - 1, a = Math.random() * PI * 2, q = Math.sqrt(1 - u * u), sp = 9 + Math.random() * 3;
      g.emit(x, y, z, q * Math.cos(a) * sp, u * sp, q * Math.sin(a) * sp, 1.6 + Math.random() * 0.6, 0.9, r, gg, b, 1, -3, -0.2, 1.2);
    }
    this.audio.play('pop');
  }
  // the ending's button: pour the drop, pull the lever or pour the mug
  pourLastDrop() {
    if (!this.cine || this.cine.stage !== 1) return;
    this.cine.stage = 2; this.cine.t = 0;
    this.ui.cine('');
    if (this.site.finale.kind !== 'drill') { this.anim = { kind: 'pour', t: 0, dur: 1.4, fake: true }; this.audio.play('pour'); }
    else this.audio.play('click');
    this.hooks.relock && this.hooks.relock();
  }
  finishEnding() {
    const s = this.s;
    s.ended = true; s.finale = false; s.water = V;
    if (this.site.next && !s.unlocked.includes(this.site.next)) s.unlocked.push(this.site.next);
    this.level = L0;
    this.enterEpilogue(true);
    this.player.place(this.L.dock.x, this.L.dock.z1 + 3, 0);
    this.cine = null;
    this.ui.fade(0);
    this.hud();
    this.save();
    this.hooks.credits && this.hooks.credits(this.creditStats(), { line: this.site.creditsLine, next: this.site.next ? SITE[this.site.next] : null });
  }
  enterEpilogue(fresh) {
    const s = this.s;
    // your pumps come back to the truck, ready for the next place
    for (const o of this.pumpObjs.values()) this.removePumpObj(o);
    this.pumpObjs.clear();
    for (const p of s.pumps) s.inv[p.t]++;
    s.pumps = []; s.caps = [0, 0, 0];
    s.water = V; this.level = L0;
    if (this.creature) this.creature.raise = 0.9;
    if (this.ice) this.ice.visible = false;
    if (this.drill) this.drill.userData.string.position.y = 9;
    if (fresh) {
      const k = this.site.finale.kind;
      if (k === 'mossy') this.ui.message('Mayor Pike', 'The Co-op tank overflowed, Dryburg has water for the next hundred years, and somebody fished your pumps out of the lake and loaded them on your truck. Thank you. And... hello, Mossy.');
      else if (k === 'drill') this.ui.message('Old Mr. Ash', 'A hot spring! Mother was right all along. Your pumps are back on the truck. Oh, and there was a brass map in the drill casing. It\'s pointing at the mountains.');
      else this.ui.message('Ranger Oksana', 'She\'s awake. She\'s actually awake. And she keeps looking down the valley, towards Hollowmere. I think somebody\'s going to get a visit.');
    }
    this.updateObjectives(true);
  }
  creditStats() {
    const s = this.s, st = s.stats;
    const t = st.play - (s.arrived[this.site.id] || 0);
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60);
    return [
      ['Time it took', `${h}h ${m}m`], ['Days so far', s.day], ['Money earned in total', fmtMoney(st.earned)],
      ['Discoveries here', `${s.relics.length} / ${RELICS.length}`], ['Places drained', SITES.filter((x) => siteEnded(s, x.id)).length + ' / ' + SITES.length], ['Pumps bought', s.pumpsBought.reduce((a, b) => a + b, 0)],
    ];
  }

  // ------------------------------------------------------------------ travel
  travelOptions() {
    const s = this.s;
    return SITES.map((site) => {
      const here = site.id === this.site.id;
      const open = siteUnlocked(s, site.id);
      const st = here ? s : s.sites[site.id];
      const ended = siteEnded(s, site.id);
      const frac = st ? st.water / site.volume : 1;
      const status = !open ? site.unlockText : ended ? 'Drained and refilled' : st ? `${(frac * 100).toFixed(frac < 0.1 ? 2 : 1)}% full` : 'Not started yet';
      return { id: site.id, name: site.name, here, open, ended, status, town: site.town, price: site.priceMult };
    });
  }
  travel(id) {
    const s = this.s;
    if (this.cine || id === this.site.id || !siteUnlocked(s, id)) return false;
    // pumps get packed onto the truck
    for (const p of s.pumps) s.inv[p.t]++;
    s.pumps = [];
    s.carried = 0; s.slot = 'c';
    const snap = this.snapshot();
    const here = {};
    for (const k of SITE_KEYS) here[k] = snap[k];
    snap.sites[this.site.id] = here;
    const there = snap.sites[id] || freshSite(id);
    for (const k of SITE_KEYS) snap[k] = there[k] !== undefined ? there[k] : freshSite(id)[k];
    delete snap.sites[id];
    snap.site = id;
    snap.player = there.player || null;
    snap.deployOnArrival = true;
    if (snap.arrived[id] === undefined) snap.arrived[id] = snap.stats.play;
    this.hooks.travel && this.hooks.travel(snap, SITE[id]);
    return true;
  }
  newGamePlus() {
    const ng = (this.s.ngPlus || 0) + 1;
    const st = newState(ng);
    st.intro = true;
    st.msgs = { ngIntro: 1 };
    if (this.site.id !== 'hollow') { this.hooks.travel && this.hooks.travel(st, SITE.hollow); return; }
    this.load(st, false);
    this.ui.message('New Game+', `Somehow, Hollowmere is full and Mossy is fast asleep at the bottom again. Water sells for ${50 * ng}% more this time.`);
    this.save();
  }

  save() {
    if (this.hooks.save) this.hooks.save(this.snapshot());
  }
}
