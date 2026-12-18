// Everything on screen that isn't 3D: HUD, hotbar, catalog, journal, map, menus.
import { fmtMoney, fmtBig, fmtL, fmtRate } from './economy.js';
import { N, CELL, HALF, L0 } from './terrain.js';

const $ = (id) => document.getElementById(id);
const hex = (c) => '#' + c.toString(16).padStart(6, '0');

// ---------- icons ----------
const S = (inner) => `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;
export function icon(kind, color) {
  switch (kind) {
    case 'mug': return S('<path d="M11 13h21v21a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5z" fill="#f3efe4" stroke="#24424a" stroke-width="2"/><path d="M32 17h3.5a5.5 5.5 0 0 1 0 11H32" fill="none" stroke="#f3efe4" stroke-width="4"/><path d="M11 16h21" stroke="#2f5d8a" stroke-width="3"/>');
    case 'pan': return S('<ellipse cx="20" cy="21" rx="14" ry="5" fill="#cfd5d8"/><path d="M6 21v9c0 4 6.3 7 14 7s14-3 14-7v-9" fill="#aeb6ba"/><path d="M33 24l12-4" stroke="#222" stroke-width="4" stroke-linecap="round"/>');
    case 'bucket': return S('<path d="M10 14h28l-4 26H14z" fill="#aab3b8"/><ellipse cx="24" cy="14" rx="14" ry="4" fill="#5fb7d4"/><path d="M10 14C10 2 38 2 38 14" fill="none" stroke="#6a7378" stroke-width="2"/>');
    case 'yoke': return S('<path d="M4 12q20-8 40 0" fill="none" stroke="#9b7a52" stroke-width="4" stroke-linecap="round"/><path d="M6 13v12M42 13v12" stroke="#4a3a2a" stroke-width="1.5"/><path d="M1 25h11l-2 15H3zM36 25h11l-2 15h-7z" fill="#aab3b8"/>');
    case 'barrel': return S('<path d="M14 8h20q4 16 0 32H14q-4-16 0-32z" fill="#2e6fa3"/><path d="M12 16h24M12 32h24" stroke="#1c3c55" stroke-width="2.5"/><path d="M10 42h28" stroke="#9a1f1f" stroke-width="3"/>');
    case 'tank': return S('<rect x="12" y="6" width="24" height="34" rx="10" fill="#f08a1c"/><rect x="17" y="11" width="14" height="22" rx="6" fill="#5fb7d4" opacity=".8"/><path d="M36 30q10 2 6 14" fill="none" stroke="#26332f" stroke-width="3"/>');
    case 'pump': {
      const c = hex(color || 0xf2c230);
      return S(`<rect x="6" y="30" width="36" height="8" rx="3" fill="#3b4246"/><rect x="12" y="14" width="22" height="17" rx="3" fill="${c}"/><circle cx="23" cy="22" r="4.5" fill="#222"/><path d="M34 20h8v-8" fill="none" stroke="#6c8792" stroke-width="3.5"/>`);
    }
    case 'cap': return S('<ellipse cx="24" cy="30" rx="16" ry="6" fill="#7d7b73"/><path d="M8 30v-6c0-3 7-6 16-6s16 3 16 6v6" fill="#9a9890"/><path d="M24 18V9" stroke="#666" stroke-width="3"/><circle cx="24" cy="9" r="5" fill="none" stroke="#c03a2b" stroke-width="2.5"/>');
    case 'person': return S(`<circle cx="24" cy="13" r="7" fill="#e8b894"/><path d="M12 42v-10a12 12 0 0 1 24 0v10z" fill="${hex(color || 0x3d7fb0)}"/>`);
    case 'shoe': return S('<path d="M6 30l4-14 9 3c3 6 10 6 18 8 5 1 7 4 7 8H6z" fill="#e2483a"/><path d="M6 38h38" stroke="#fff" stroke-width="4"/>');
    case 'phone': return S('<rect x="14" y="5" width="20" height="38" rx="4" fill="#1d2b30"/><rect x="17" y="10" width="14" height="24" fill="#62cbe8"/><circle cx="24" cy="38.5" r="1.8" fill="#fff"/>');
    case 'waders': return S('<path d="M14 6h20v14l-2 22h-8l-0-14-1 14h-8l-2-22z" fill="#4f6b3a"/><path d="M16 6l-2-3M32 6l2-3" stroke="#333" stroke-width="2"/>');
    case 'lamp': return S('<path d="M8 24q16-14 32 0" fill="none" stroke="#333" stroke-width="4"/><circle cx="24" cy="18" r="6" fill="#ffd35c"/><path d="M24 26l-6 16h12z" fill="#ffd35c" opacity=".35"/>');
    case 'crew': return S('<circle cx="16" cy="14" r="5.5" fill="#e8b894"/><circle cx="32" cy="14" r="5.5" fill="#a8704a"/><path d="M6 40v-8a10 10 0 0 1 20 0v8zM22 40v-8a10 10 0 0 1 20 0v8z" fill="#5b9a54"/>');
    case 'hose': return S('<path d="M6 36c10 0 8-24 18-24s8 24 18 24" fill="none" stroke="#26332f" stroke-width="7" stroke-linecap="round"/><path d="M6 36c10 0 8-24 18-24s8 24 18 24" fill="none" stroke="#62cbe8" stroke-width="2" stroke-dasharray="3 5"/>');
    case 'boost': return S('<rect x="8" y="16" width="32" height="22" rx="3" fill="#9b4a37"/><path d="M24 34V12M17 19l7-7 7 7" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>');
    case 'crawler': return S('<rect x="8" y="26" width="32" height="12" rx="6" fill="#333"/><circle cx="14" cy="32" r="3" fill="#999"/><circle cx="24" cy="32" r="3" fill="#999"/><circle cx="34" cy="32" r="3" fill="#999"/><rect x="14" y="14" width="20" height="12" rx="2" fill="#f2c230"/>');
    case 'drop': return S('<path d="M24 6l10 12H14z" fill="#ff7a2f"/><rect x="21" y="16" width="6" height="12" fill="#ff7a2f"/><path d="M6 38q9-6 18 0t18 0" fill="none" stroke="#62cbe8" stroke-width="3.5"/>');
    case 'market': return S('<circle cx="24" cy="24" r="17" fill="#ffd35c"/><text x="24" y="31" text-anchor="middle" font-size="20" font-weight="700" fill="#7a5200" font-family="Rubik,sans-serif">$</text>');
    case 'bottle': return S('<path d="M20 4h8v8l4 6v24a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V18l4-6z" fill="#8fd3ea"/><rect x="16" y="24" width="16" height="10" fill="#173c42"/><circle cx="24" cy="29" r="3" fill="#8fe1f5"/>');
    case 'deck': return S('<path d="M4 30h40v4H4z" fill="#8f6f4b"/><path d="M8 34v8M40 34v8M24 34v8" stroke="#5e4229" stroke-width="3"/><circle cx="19" cy="18" r="5" fill="#2c5a3a"/><circle cx="29" cy="18" r="5" fill="#2c5a3a"/><path d="M24 23v7" stroke="#2c5a3a" stroke-width="3"/>');
    case 'gift': return S('<rect x="9" y="18" width="30" height="22" rx="2" fill="#e2483a"/><rect x="7" y="13" width="34" height="7" rx="2" fill="#c43d1f"/><path d="M24 13v27" stroke="#ffd35c" stroke-width="4"/><path d="M24 13c-4-8-12-6-8-1M24 13c4-8 12-6 8-1" fill="none" stroke="#ffd35c" stroke-width="2.5"/>');
    case 'museum': return S('<path d="M6 16L24 6l18 10z" fill="#cfc6b0"/><path d="M10 18v18M18 18v18M30 18v18M38 18v18" stroke="#f1ebdd" stroke-width="4"/><rect x="6" y="36" width="36" height="5" fill="#b9b4a6"/>');
    case 'spring': return S('<path d="M24 8c6 10 10 14 10 20a10 10 0 0 1-20 0c0-6 4-10 10-20z" fill="#62cbe8"/><ellipse cx="24" cy="40" rx="16" ry="4" fill="#6b665e"/>');
    default: return S('<circle cx="24" cy="24" r="14" fill="#888"/>');
  }
}

export class UI {
  constructor(game) {
    this.g = game;
    this.toastEls = [];
    this.alertKey = '';
    this.shopTab = 'containers';
    this.jTab = 'relics';
    this.hotKey = '';
    this.mapBase = null;
    const st = document.createElement('style');
    st.textContent = `.floater{position:fixed;left:50%;top:calc(50% - 30px);transform:translateX(-50%);font:700 18px var(--ui);color:var(--gold);text-shadow:0 2px 6px rgba(0,0,0,.6);pointer-events:none;animation:fl 1.2s ease-out forwards}
@keyframes fl{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-46px)}}
#money.flash{animation:mf .35s}@keyframes mf{50%{transform:scale(1.08);color:#fff}}`;
    document.head.appendChild(st);
    $('shop-x').addEventListener('click', () => game.closeMenus());
    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => game.closeMenus()));
    document.querySelectorAll('[data-jt]').forEach((b) => b.addEventListener('click', () => { this.jTab = b.dataset.jt; this.renderJournal(); }));
    $('shop-list').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-key]');
      if (!b || b.disabled) return;
      if (game.buy(b.dataset.key)) this.renderShop();
    });
  }

  show(id, on = true) { $(id).hidden = !on; }
  isOpen(id) { return !$(id).hidden; }

  // ---------- HUD ----------
  hud(h) {
    $('money').textContent = fmtMoney(h.money);
    $('income').textContent = h.incomeText;
    $('lake-name').textContent = h.lakeName;
    $('lake-pct').textContent = h.pct;
    $('lake-bar').firstElementChild.style.width = Math.max(0, Math.min(100, h.frac * 100)).toFixed(2) + '%';
    $('lake-level').textContent = h.levelText;
    const fl = $('lake-flow');
    fl.textContent = h.flowText;
    fl.classList.toggle('up', h.rising);
    const cn = $('carry-name').children;
    cn[0].textContent = h.carryName; cn[1].textContent = h.carryText;
    $('carry-bar').firstElementChild.style.width = (h.carryFrac * 100).toFixed(1) + '%';
    $('clock').innerHTML = `Day <b>${h.day}</b> · <b>${h.time}</b>`;
    if (h.shopOpen) $('shop-money').textContent = fmtMoney(h.money);
  }
  flashMoney() { const m = $('money'); m.classList.remove('flash'); void m.offsetWidth; m.classList.add('flash'); }
  floater(text) {
    const d = document.createElement('div');
    d.className = 'floater'; d.textContent = text;
    $('hud').appendChild(d);
    setTimeout(() => d.remove(), 1250);
  }
  goal(text, hint, pop) {
    $('goal-text').textContent = text; $('goal-hint').textContent = hint;
    const gEl = $('goal');
    if (pop) { gEl.classList.remove('done'); void gEl.offsetWidth; gEl.classList.add('done'); }
  }
  prompt(html) { const p = $('prompt'); if (p.innerHTML !== html) p.innerHTML = html; $('cross').classList.toggle('hot', !!html); }
  alerts(list) {
    const key = list.map((a) => a.text).join('|');
    if (key === this.alertKey) return;
    this.alertKey = key;
    $('alerts').innerHTML = list.map((a) => `<div class="alert ${a.warn ? 'warn' : ''}">${a.text}</div>`).join('');
  }
  toast(text, kind = '') {
    const el = document.createElement('div');
    el.className = 'toast ' + kind; el.textContent = text;
    $('toasts').appendChild(el);
    this.toastEls.push(el);
    while (this.toastEls.length > 4) this.toastEls.shift().remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => { el.remove(); this.toastEls = this.toastEls.filter((e) => e !== el); }, 450); }, 3600);
  }
  message(who, say) {
    const m = $('msg');
    m.querySelector('.who').textContent = who; m.querySelector('.say').textContent = say;
    m.hidden = false;
    m.style.animation = 'none'; void m.offsetWidth; m.style.animation = '';
    clearTimeout(this.msgT);
    this.msgT = setTimeout(() => { m.hidden = true; }, 9000);
  }
  discovery(name, lore, reward) {
    const d = $('discovery');
    d.querySelector('h3').textContent = name; d.querySelector('p').textContent = lore; d.querySelector('.r').textContent = reward;
    d.hidden = false;
    d.style.animation = 'none'; void d.offsetWidth; d.style.animation = '';
    clearTimeout(this.discT);
    this.discT = setTimeout(() => { d.hidden = true; }, 7500);
  }
  hotbar(items, sel) {
    const key = items.map((i) => i.key + ':' + i.name + ':' + (i.n ?? '') + ':' + (i.fill ?? 0).toFixed(2)).join('|') + '#' + sel;
    if (key === this.hotKey) return;
    const selChanged = !this.hotKey.endsWith('#' + sel);
    this.hotKey = key;
    $('hotbar').innerHTML = items.map((it, k) => `<div class="slot ${it.key === sel ? 'sel' : ''}"><span class="k">${k + 1}</span>${it.icon}${it.n !== undefined ? `<span class="n">${it.n}</span>` : ''}${it.fill !== undefined ? `<span class="fill"><i style="width:${(it.fill * 100).toFixed(0)}%"></i></span>` : ''}</div>`).join('');
    const cur = items.find((i) => i.key === sel);
    if (selChanged && cur) {
      const sn = $('slotname'); sn.textContent = cur.name; sn.style.opacity = 1;
      clearTimeout(this.snT); this.snT = setTimeout(() => { sn.style.opacity = 0; }, 1600);
    }
  }
  fps(on, v) { $('fps').hidden = !on; if (on) $('fps').textContent = v + ' fps'; }

  // ---------- catalog ----------
  openShop(tab) {
    if (tab) this.shopTab = tab;
    this.renderShopNav();
    this.renderShop();
    this.show('shop');
  }
  renderShopNav() {
    const nav = $('shop-nav');
    nav.querySelectorAll('button').forEach((b) => b.remove());
    const wallet = nav.querySelector('.wallet');
    for (const t of this.g.shopTabs()) {
      const b = document.createElement('button');
      b.textContent = t.name;
      if (t.badge) { const s = document.createElement('span'); s.textContent = t.badge; b.appendChild(s); }
      if (t.id === this.shopTab) b.className = 'on';
      b.addEventListener('click', () => { this.shopTab = t.id; this.renderShopNav(); this.renderShop(); });
      nav.insertBefore(b, wallet);
    }
  }
  renderShop() {
    const tabs = this.g.shopTabs();
    if (!tabs.find((t) => t.id === this.shopTab)) this.shopTab = tabs[0].id;
    $('shop-title').textContent = tabs.find((t) => t.id === this.shopTab).name;
    const items = this.g.shopItems(this.shopTab);
    const list = $('shop-list');
    const top = list.scrollTop;
    list.innerHTML = items.map((it) => `<div class="item ${it.state === 'locked' ? 'locked' : ''}">
      <div class="ic">${it.icon}</div>
      <div><h4>${it.name}${it.sub ? ` <small>${it.sub}</small>` : ''}</h4><p>${it.desc}</p>${it.stats ? `<div class="stats">${it.stats}</div>` : ''}${it.req ? `<div class="req">${it.req}</div>` : ''}</div>
      <div>${it.state === 'owned' ? `<button class="buy owned" disabled>${it.ownedText || 'Owned'}</button>`
        : `<button class="buy" data-key="${it.key}" data-cost="${it.cost}" ${it.state === 'locked' ? 'disabled' : ''}>${it.btn || fmtMoney(it.cost)}</button>`}</div>
    </div>`).join('') || '<p style="padding:20px 0;color:#5b7270">Nothing here yet.</p>';
    list.scrollTop = top;
    this.refreshShop();
    $('shop-money').textContent = fmtMoney(this.g.s.money);
  }
  refreshShop() {
    const m = this.g.s.money;
    document.querySelectorAll('#shop-list button[data-key]').forEach((b) => {
      const locked = b.closest('.item').classList.contains('locked');
      b.disabled = locked || +b.dataset.cost > m + 1e-9;
    });
  }

  // ---------- journal ----------
  openJournal() { this.renderJournal(); this.show('journal'); }
  renderJournal() {
    document.querySelectorAll('[data-jt]').forEach((b) => b.classList.toggle('on', b.dataset.jt === this.jTab));
    const body = $('jbody');
    const g = this.g;
    if (this.jTab === 'relics') {
      body.innerHTML = '<div class="relics">' + g.journalRelics().map((r) => r.found
        ? `<div class="relic"><h4>${r.name}</h4><p>${r.lore}</p><div class="meta">+${fmtMoney(r.reward)} · +${Math.round(r.hype * 100)}% hype</div></div>`
        : `<div class="relic unk"><h4>???</h4><p>${r.hint}</p></div>`).join('') + '</div>';
    } else if (this.jTab === 'pumps') {
      const rows = g.journalPumps();
      body.innerHTML = `<table class="plist"><tr><th>Pump</th><th>In the lake</th><th>In your pocket</th><th>Working</th><th>Each moves</th><th>Lift power left</th></tr>${rows.map((r) =>
        `<tr><td>${r.name}</td><td>${r.placed}</td><td>${r.inv}</td><td>${r.working}</td><td>${fmtRate(r.flow)} L/s</td><td>${r.eff}</td></tr>`).join('')}</table>
        <p style="margin-top:14px;color:var(--muted);font-size:13.5px">${g.liftNote()}</p>`;
    } else {
      body.innerHTML = '<div class="stats-grid">' + g.journalStats().map(([k, v]) => `<div class="stat"><b>${v}</b><span>${k}</span></div>`).join('') + '</div>';
    }
  }

  // ---------- map ----------
  openMap() { this.show('map'); this.drawMap(); }
  buildMapBase(T) {
    const cv = document.createElement('canvas'); cv.width = N; cv.height = N;
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const h = T.H[j * N + i], k = (j * N + i) * 4;
      let r, g, b;
      if (h >= L0 + 0.3) { const t = Math.min(1, h / 40); r = 70 + t * 90; g = 110 + t * 50; b = 60 + t * 70; if (h > 50) { r = g = b = 200; } }
      else { const t = Math.min(1, -h / 38); r = 150 - t * 70; g = 136 - t * 66; b = 104 - t * 50; }
      const sh = (T.H[j * N + Math.min(N - 1, i + 1)] - h) * 6;
      img.data[k] = r - sh; img.data[k + 1] = g - sh; img.data[k + 2] = b - sh; img.data[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    this.mapBase = cv;
    this.mapT = T;
  }
  drawMap() {
    if (!this.isOpen('map')) return;
    const cv = $('mapcv');
    const w = cv.clientWidth, h = cv.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0a1a1d'; ctx.fillRect(0, 0, w, h);
    const g = this.g, T = this.mapT;
    // show the lake area (about 250 m across) big
    const span = 270, sc = Math.min(w, h) / span;
    const ox = w / 2, oy = h / 2;
    const P = (x, z) => [ox + x * sc, oy + z * sc];
    ctx.imageSmoothingEnabled = true;
    const [bx, by] = P(-HALF, -HALF);
    ctx.drawImage(this.mapBase, bx, by, N * CELL * sc, N * CELL * sc);
    // water
    if (!this.waterCv) { this.waterCv = document.createElement('canvas'); this.waterCv.width = N; this.waterCv.height = N; }
    const level = g.level;
    if (this.waterLevel !== level) {
      this.waterLevel = level;
      const wc = this.waterCv.getContext('2d'), img = wc.createImageData(N, N);
      for (let k = 0; k < N * N; k++) {
        const d = level - T.H[k];
        if (d > 0) { const t = Math.min(1, d / 10); img.data[k * 4] = 70 - t * 50; img.data[k * 4 + 1] = 170 - t * 90; img.data[k * 4 + 2] = 200 - t * 70; img.data[k * 4 + 3] = 230; }
      }
      wc.putImageData(img, 0, 0);
    }
    ctx.drawImage(this.waterCv, bx, by, N * CELL * sc, N * CELL * sc);
    ctx.font = '600 12px Rubik, sans-serif'; ctx.textAlign = 'center';
    const dot = (x, z, r, col, stroke) => { const [px, py] = P(x, z); ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } };
    const label = (x, z, t) => { const [px, py] = P(x, z); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(t, px + 1, py + 1); ctx.fillStyle = '#f1e9d4'; ctx.fillText(t, px, py); };
    for (const m of g.mapMarks()) {
      if (m.kind === 'label') label(m.x, m.z, m.text);
      else dot(m.x, m.z, m.r || 4, m.color, m.stroke);
    }
    // the player
    const p = g.player;
    const [px, py] = P(p.pos.x, p.pos.z);
    ctx.save(); ctx.translate(px, py); ctx.rotate(-p.yaw);
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 6); ctx.lineTo(0, 3); ctx.lineTo(-6, 6); ctx.closePath();
    ctx.fillStyle = '#ff7a2f'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
    ctx.textAlign = 'left'; ctx.fillStyle = '#f1e9d4'; ctx.font = '700 13px Rubik, sans-serif';
    ctx.fillText('N ↑', 12, 20);
  }

  // ---------- story & cinematic ----------
  story(pages, done) {
    let k = 0;
    const draw = () => {
      $('story-text').textContent = pages[k];
      $('story-dots').innerHTML = pages.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('');
      $('story-next').textContent = k === pages.length - 1 ? 'Start' : 'Next';
    };
    const finish = () => { this.show('story', false); $('story-next').onclick = null; $('story-skip').onclick = null; done(); };
    $('story-next').onclick = () => { if (++k >= pages.length) finish(); else draw(); };
    $('story-skip').onclick = finish;
    draw();
    this.show('story');
    $('story-next').focus();
  }
  cine(html, buttons = []) {
    const c = $('cine');
    if (!html) { c.hidden = true; c.innerHTML = ''; return; }
    c.innerHTML = html + (buttons.length ? `<div class="row">${buttons.map((b, i) => `<button class="btn ${i === 0 ? 'primary' : ''}" data-i="${i}">${b.text}</button>`).join('')}</div>` : '');
    c.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => buttons[+b.dataset.i].fn()));
    c.hidden = false;
  }
  fade(v) { $('fade').style.opacity = v; }
  credits(stats, opts = {}, site) {
    $('credit-stats').innerHTML = stats.map(([k, v]) => `<div class="stat"><b>${v}</b><span>${k}</span></div>`).join('');
    $('credit-line').textContent = opts.line || '';
    $('credit-title').textContent = site ? `${site.short}: done` : 'The Last Drop';
    $('c-ng').textContent = opts.next ? `Drive to ${opts.next.name}` : 'New Game+ (+50% water prices)';
    $('c-free').textContent = opts.next ? `Stay at ${site ? site.short : 'here'} for now` : 'Keep wandering';
    $('credit-next').textContent = opts.next ? `${opts.next.name} pays ${opts.next.priceMult}× more per litre. Your money, upgrades, crew and pumps come with you.` : 'That\'s every place on Grandpa\'s map. Thank you for playing.';
    this.show('credits');
  }

  // ---------- travel ----------
  openTravel() {
    const opts = this.g.travelOptions();
    $('travel-list').innerHTML = opts.map((o) => `
      <div class="place ${o.here ? 'here' : ''} ${o.open ? '' : 'locked'}">
        <div><b>${o.name}</b><span>${o.town} · water sells for ${o.price}× the Hollowmere price</span><em>${o.status}</em></div>
        <button class="btn ${o.open && !o.here ? 'primary' : ''}" data-site="${o.id}" ${o.open && !o.here ? '' : 'disabled'}>${o.here ? 'You are here' : o.open ? 'Drive here' : 'Locked'}</button>
      </div>`).join('');
    $('travel-list').querySelectorAll('button[data-site]').forEach((b) => b.addEventListener('click', () => this.g.travel(b.dataset.site)));
    this.show('travel');
  }
  travelCard(text) {
    $('fade-text').textContent = text;
    this.fade(1);
  }
  siteTexts(site) {
    $('shop-brand').textContent = site.supply;
    $('map-title').textContent = site.mapTitle;
    document.title = site.id === 'hollow' ? 'The Last Drop' : `The Last Drop · ${site.name}`;
  }
}

export { fmtMoney, fmtBig, fmtL, fmtRate };
