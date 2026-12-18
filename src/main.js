// Boot, input, menus and the main loop.
import * as THREE from 'three';
import { initMaterials } from './build.js';
import { generateTerrain } from './terrain.js';
import { makeLayout } from './layout.js';
import { World } from './world.js';
import { Audio } from './audio.js';
import { UI } from './ui.js';
import { Game, newState } from './game.js';
import { ECON } from './data.js';
import { fmtMoney } from './economy.js';
import * as SAVE from './save.js';

const $ = (id) => document.getElementById(id);
const wait = () => new Promise((r) => setTimeout(r, 16));
const setLoad = (t, f) => { $('load-text').textContent = t; $('load-bar').style.width = f * 100 + '%'; };

const STORY = [
  'Grandpa Ned spent fifty years in a cabin on the shore of Hollowmere Lake, telling anyone who would listen that something lived at the bottom. Nobody in Dryburg believed him.',
  'When he passed, he left you the cabin, a battered notebook full of sketches of a long-necked... something, and his favourite mug.',
  'Meanwhile, Dryburg is bone dry. The water Co-op will pay for every litre of lake water you can bring them.',
  'So: one lake full of water, one town that needs it, one chipped mug, and one very old question. Time to find out if Grandpa was right.',
];
const DEFAULTS = { sens: 1, fov: 75, vol: 0.8, mus: 0.45, quality: 'mid', inv: false, fps: false };

let world, game, ui, audio, T, L;
let settings = { ...DEFAULTS, ...(SAVE.loadSettings() || {}) };
let mode = 'loading';           // loading | title | play | pause | credits
let overlay = null;             // shop | journal | map | settings | howto | story
let backTo = null;              // where settings/howto return to
let locked = false, dragMode = false, dragging = false, menuUnlock = false;
let savedState = null, cloudChecked = false;
const keys = {};
const input = { f: 0, b: 0, l: 0, r: 0, run: 0, jump: 0 };
let titleAngle = 0.6, titleTod = 0.31;

async function boot() {
  try {
    setLoad('Shaping the valley…', 0.1); await wait();
    initMaterials();
    T = generateTerrain();
    L = makeLayout(T);
    setLoad('Planting the forest…', 0.4); await wait();
    world = new World($('gl'), T, L, settings);
    setLoad('Building Grandpa\'s cabin…', 0.7); await wait();
    audio = new Audio();
    audio.setVolume(settings.vol, settings.mus);
    game = new Game(world, T, L, null, audio, settings);
    ui = new UI(game);
    game.ui = ui;
    ui.buildMapBase(T);
    hookGame();
    window.__tld = { game, world, ui, T, L };
    setLoad('Filling the lake…', 0.9); await wait();
    savedState = SAVE.loadLocal();
    game.load(savedState || newState(), false);
    world.camera.fov = settings.fov; world.camera.updateProjectionMatrix();
    // warm up shaders with one render
    world.setTime(titleTod); world.update(0.016, new THREE.Vector3()); world.render();
    setLoad('Ready', 1);
    bindUI();
    bindInput();
    showTitle();
    const ld = $('loading'); ld.style.opacity = 0; setTimeout(() => ld.remove(), 700);
    requestAnimationFrame(frame);
    checkCloud();
  } catch (err) {
    console.error(err);
    $('load-text').textContent = 'Something went wrong while loading: ' + (err && err.message ? err.message : err) + '. Your browser may not support WebGL.';
  }
}

async function checkCloud() {
  const res = await SAVE.connectCloud(6000);
  cloudChecked = true;
  if (res && res.found && res.state && (!savedState || (res.state.saved || 0) > (savedState.saved || 0))) {
    savedState = res.state;
    if (mode === 'title') { game.load(savedState, false); showTitle(); }
  }
  if (mode === 'title') showTitle();
}

function hookGame() {
  game.hooks.save = (snap) => {
    if (mode === 'title' || mode === 'loading') return;
    savedState = snap;
    SAVE.saveLocal(snap);
    SAVE.saveCloud(snap);
  };
  game.hooks.openMenu = (id) => openOverlay(id);
  game.hooks.closeMenus = () => closeOverlay();
  game.hooks.unlock = () => { menuUnlock = true; if (document.pointerLockElement) document.exitPointerLock(); };
  game.hooks.relock = () => lock();
  game.hooks.credits = (stats) => {
    mode = 'credits';
    unlockQuiet();
    ui.credits(stats);
  };
  game.closeMenus = () => closeOverlay();
}

// ---------------------------------------------------------------- screens
function showTitle() {
  mode = 'title';
  if (game) game.playing = false;
  $('hud').hidden = true;
  $('title').hidden = false;
  const has = !!savedState && (savedState.stats?.pours > 0 || savedState.stats?.scoops > 0 || savedState.money > 0 || savedState.ended || savedState.ngPlus > 0);
  $('b-continue').hidden = !has;
  $('b-new').textContent = 'New game';
  $('b-new').classList.toggle('primary', !has);
  let note = '';
  if (has) {
    const frac = (savedState.water ?? ECON.volume) / ECON.volume;
    note = savedState.ended ? `Your save: Hollowmere drained and refilled${savedState.ngPlus ? ` · New Game+ ${savedState.ngPlus}` : ''}.` : `Your save: day ${savedState.day}, ${fmtMoney(savedState.money)}, Hollowmere ${(frac * 100).toFixed(frac > 0.99 ? 2 : 1)}% full.`;
  }
  note += SAVE.hasCloud() ? ' Synced to your account.' : cloudChecked ? '' : '';
  $('savenote').textContent = note;
  game.heldGroup.visible = false;
}

function startPlaying(fresh) {
  audio.start();
  $('title').hidden = true;
  if (fresh) {
    const st = newState(0);
    game.load(st, false);
    savedState = null;
    mode = 'story-wait';
    overlay = 'story';
    ui.story(STORY, () => {
      overlay = null;
      game.s.seenStory = true;
      enterPlay();
      setTimeout(() => game.say('start'), 1200);
      game.save();
    });
    return;
  }
  const away = game.load(savedState || newState(), true);
  enterPlay();
  if (away && (away.money > 0.01 || away.drop > 0.001)) {
    const h = Math.floor(away.secs / 3600), m = Math.round((away.secs % 3600) / 60);
    ui.message('While you were away', `${h ? h + 'h ' : ''}${m}m went by. Your pumps and crew earned ${fmtMoney(away.money)} and Hollowmere dropped ${(away.drop * 100).toFixed(1)} cm.`);
  }
  game.save();
}

function enterPlay() {
  mode = 'play';
  game.playing = true;
  $('hud').hidden = false;
  game.heldGroup.visible = true;
  ui.fps(settings.fps, 0);
  lock();
  game.updateObjectives(true);
}

function lock() {
  if (dragMode) return;
  const c = $('gl');
  try {
    const r = c.requestPointerLock();
    if (r && r.catch) r.catch(() => { dragMode = true; updateLockHint(); });
  } catch { dragMode = true; }
  setTimeout(updateLockHint, 400);
}
function unlockQuiet() {
  menuUnlock = true;
  if (document.pointerLockElement) document.exitPointerLock();
  updateLockHint();
}
function updateLockHint() {
  const show = mode === 'play' && !overlay && !locked && !game.cine;
  const h = $('lockhint');
  h.hidden = !show;
  h.textContent = dragMode ? 'Hold the right mouse button (or use the arrow keys) to look around' : 'Click to look around';
}

function openOverlay(id) {
  if (mode !== 'play') return;
  if (overlay) closeOverlay(true);
  overlay = id;
  unlockQuiet();
  if (id === 'shop') ui.openShop();
  else if (id === 'journal') ui.openJournal();
  else if (id === 'map') ui.openMap();
  audio.play('click');
  updateLockHint();
}
function closeOverlay(silent) {
  if (!overlay) return;
  const id = overlay;
  overlay = null;
  ['shop', 'journal', 'map', 'settings', 'howto'].forEach((s) => ui.show(s, false));
  if (id === 'settings' || id === 'howto') {
    if (backTo === 'pause') { ui.show('pause'); backTo = null; return; }
    if (backTo === 'title') { backTo = null; return; }
  }
  if (!silent && mode === 'play') lock();
  updateLockHint();
}

function pause() {
  if (mode !== 'play') return;
  if (overlay) { closeOverlay(true); }
  mode = 'pause';
  const s = game.s;
  $('pause-sub').textContent = `Day ${s.day} · ${fmtMoney(s.money)} · Hollowmere ${((s.water / ECON.volume) * 100).toFixed(2)}% full`;
  $('p-save').value = SAVE.encode(game.snapshot());
  let ng = $('p-ng');
  if (s.ended && !ng) {
    ng = document.createElement('button'); ng.className = 'btn'; ng.id = 'p-ng'; ng.textContent = 'New Game+';
    ng.addEventListener('click', () => { ui.show('pause', false); game.newGamePlus(); enterPlay(); });
    $('p-title').before(ng);
  }
  if (ng) ng.hidden = !s.ended;
  ui.show('pause');
  game.save();
  updateLockHint();
}
function resume() {
  ui.show('pause', false);
  mode = 'play';
  lock();
  updateLockHint();
}

// ---------------------------------------------------------------- settings
function bindSettings() {
  const bind = (id, key, fmt, apply) => {
    const el = $(id);
    const isBox = el.type === 'checkbox';
    if (isBox) el.checked = !!settings[key]; else el.value = settings[key];
    const show = () => { const v = $('v-' + id.slice(2)); if (v && fmt) v.textContent = fmt(settings[key]); };
    show();
    el.addEventListener(isBox || el.tagName === 'SELECT' ? 'change' : 'input', () => {
      settings[key] = isBox ? el.checked : el.tagName === 'SELECT' ? el.value : +el.value;
      show(); apply && apply(settings[key]);
      SAVE.saveSettings(settings);
    });
  };
  bind('s-sens', 'sens', (v) => v.toFixed(2));
  bind('s-fov', 'fov', (v) => v + '°', (v) => { world.camera.fov = v; world.camera.updateProjectionMatrix(); world.resize(); });
  bind('s-vol', 'vol', (v) => Math.round(v * 100) + '%', () => audio.setVolume(settings.vol, settings.mus));
  bind('s-mus', 'mus', (v) => Math.round(v * 100) + '%', () => audio.setVolume(settings.vol, settings.mus));
  bind('s-q', 'quality', null, (v) => world.applyQuality(v));
  bind('s-inv', 'inv');
  bind('s-fpsc', 'fps', null, (v) => ui.fps(v && mode === 'play', 0));
}

function bindUI() {
  bindSettings();
  $('b-continue').addEventListener('click', () => startPlaying(false));
  let armed = 0;
  $('b-new').addEventListener('click', () => {
    const has = !$('b-continue').hidden;
    if (has && Date.now() - armed > 4000) {
      armed = Date.now();
      $('b-new').textContent = 'Really start over? Click again';
      setTimeout(() => { if (mode === 'title') $('b-new').textContent = 'New game'; }, 4000);
      return;
    }
    SAVE.clearLocal();
    startPlaying(true);
  });
  $('b-howto').addEventListener('click', () => { audio.start(); backTo = 'title'; overlay = 'howto'; ui.show('howto'); });
  $('b-settings').addEventListener('click', () => { audio.start(); backTo = 'title'; overlay = 'settings'; ui.show('settings'); });
  $('p-resume').addEventListener('click', resume);
  $('p-settings').addEventListener('click', () => { ui.show('pause', false); backTo = 'pause'; overlay = 'settings'; ui.show('settings'); });
  $('p-howto').addEventListener('click', () => { ui.show('pause', false); backTo = 'pause'; overlay = 'howto'; ui.show('howto'); });
  $('p-title').addEventListener('click', () => { game.save(); ui.show('pause', false); showTitle(); });
  $('p-copy').addEventListener('click', async () => {
    const ta = $('p-save');
    ta.focus(); ta.select();
    try { await navigator.clipboard.writeText(ta.value); ui.toast('Save text copied.', 'good'); }
    catch { ui.toast('Select the save text above and copy it (Ctrl/Cmd+C).'); }
  });
  $('p-load').addEventListener('click', () => {
    try {
      const st = SAVE.decode($('p-save').value);
      game.load(st, false);
      game.save();
      ui.toast('Save loaded.', 'good');
      resume();
    } catch { ui.toast('That doesn\'t look like a save from The Last Drop.', 'bad'); }
  });
  $('c-ng').addEventListener('click', () => { ui.show('credits', false); game.newGamePlus(); enterPlay(); });
  $('c-free').addEventListener('click', () => {
    ui.show('credits', false); enterPlay();
    ui.toast('Hollowmere is yours. New Game+ is in the pause menu (Esc) whenever you like.');
  });
}

// ---------------------------------------------------------------- input
function bindInput() {
  const cv = $('gl');
  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === cv;
    if (locked) { dragMode = false; menuUnlock = false; }
    else if (mode === 'play' && !overlay && !menuUnlock && !game.cine) pause();
    menuUnlock = false;
    updateLockHint();
  });
  document.addEventListener('pointerlockerror', () => { dragMode = true; updateLockHint(); });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('mousedown', (e) => {
    audio.start();
    if (mode !== 'play' || overlay) return;
    if (e.button === 2) { dragging = true; return; }
    if (e.button !== 0) return;
    if (!locked && !dragMode) { lock(); return; }
    game.primary();
  });
  window.addEventListener('mouseup', (e) => { if (e.button === 2) dragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (mode !== 'play' || overlay || game.cine) return;
    if (locked || dragging) game.player.look(e.movementX || 0, e.movementY || 0, settings.sens, settings.inv);
  });
  cv.addEventListener('wheel', (e) => { if (mode === 'play' && !overlay) { game.cycle(e.deltaY > 0 ? 1 : -1); e.preventDefault(); } }, { passive: false });
  window.addEventListener('keydown', (e) => {
    const k = e.code;
    if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') && k !== 'Escape') return;
    keys[k] = true;
    if (k === 'Tab') e.preventDefault();
    if (mode === 'credits' || mode === 'loading') return;
    if (k === 'Escape') {
      if (overlay === 'story') return;
      if (overlay) { closeOverlay(); return; }
      if (mode === 'pause') { resume(); return; }
      if (mode === 'play' && (dragMode || !locked)) { pause(); return; }
      return;
    }
    if (mode !== 'play') return;
    if (overlay) {
      if ((k === 'KeyM' && overlay === 'map') || (k === 'Tab' && overlay === 'journal') || (k === 'KeyB' && overlay === 'shop') || (k === 'KeyE' && overlay === 'shop')) closeOverlay();
      return;
    }
    if (game.cine) return;
    if (k.startsWith('Digit')) { const n = +k.slice(5); if (n >= 1) game.selectIndex(n - 1); }
    if (k === 'KeyE') game.interact();
    if (k === 'KeyR') { game.ghostRot += Math.PI / 4; audio.play('click'); }
    if (k === 'KeyM') openOverlay('map');
    if (k === 'Tab') openOverlay('journal');
    if (k === 'KeyF') { if (game.e.lamp) { game.lamp = !game.lamp; audio.play('click'); } else ui.toast('You don\'t have a headlamp yet (Gear page in the catalog).'); }
    if (k === 'KeyB') {
      if (game.e.phone) openOverlay('shop');
      else ui.toast('The catalog is on the cabin porch table. Buy the phone (Gear) to order from anywhere.');
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; dragging = false; });
  window.addEventListener('resize', () => { world.resize(); if (overlay === 'map') ui.drawMap(); });
  const persist = () => { if (mode === 'play' || mode === 'pause') game.save(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
  window.addEventListener('pagehide', persist);
}

function readInput() {
  input.f = keys.KeyW || keys.ArrowUp ? 1 : 0;
  input.b = keys.KeyS || keys.ArrowDown ? 1 : 0;
  input.l = keys.KeyA ? 1 : 0;
  input.r = keys.KeyD ? 1 : 0;
  input.run = keys.ShiftLeft || keys.ShiftRight ? 1 : 0;
  input.jump = keys.Space ? 1 : 0;
}

// ---------------------------------------------------------------- loop
let last = performance.now(), fpsAcc = 0, fpsN = 0, hintAcc = 0;
const focus = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (mode === 'play') {
    readInput();
    if (!overlay && !game.cine) {
      const turn = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0);
      if (turn) game.player.yaw += turn * dt * 2.2;
    }
    game.update(dt, overlay ? {} : input, !!overlay);
    focus.copy(game.player.pos);
  } else if (mode === 'title' || mode === 'story-wait') {
    titleAngle += dt * 0.025;
    titleTod += dt / 900;
    const cam = world.camera;
    cam.position.set(Math.cos(titleAngle) * 140 + 10, 34, Math.sin(titleAngle) * 140 + 10);
    cam.lookAt(-5, -2, -5);
    world.setTime(game.s.ended ? titleTod : titleTod);
    world.setLevel(game.level);
    game.updatePumps(dt);
    game.updateHelpers(dt);
    game.updateTourists(dt);
    game.updateCreature(dt);
    focus.set(-5, 0, -5);
  } else if (mode === 'credits') {
    game.updateCreature(dt);
    game.time += dt;
    focus.copy(game.player.pos);
  }
  world.update(dt, focus);
  world.render();
  hintAcc += dt;
  if (hintAcc > 0.25) { hintAcc = 0; if (mode === 'play') updateLockHint(); }
  fpsAcc += dt; fpsN++;
  if (fpsAcc > 0.5) { if (settings.fps && mode === 'play') ui.fps(true, Math.round(fpsN / fpsAcc)); fpsAcc = 0; fpsN = 0; }
}

boot();
