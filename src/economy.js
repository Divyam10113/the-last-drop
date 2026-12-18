// Formulas shared by the game and the balancing script.
import { ECON, PUMPS, HELPERS, UPGRADES, CONTAINERS } from './data.js';
import { SITES, SITE } from './sites.js';

// The site you are at right now (prices and springs depend on it).
let HERE = SITES[0];
export function setEconSite(site) { HERE = site; }
export const hereSite = () => HERE;

export const UP = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const DEPOT_Y = 2.0;           // height the pumps have to push water up to
export const REACH = 3.2;             // how far you can scoop from (m)
export const TRIP_PAUSE = 1.3;        // seconds spent scooping + pouring per trip (player)
export const HELPER_PAUSE = 2.6;      // the same for helpers

export function effects(s) {
  const e = { speed: 1, phone: 0, wade: 1.2, lamp: 0, helperLvl: 0, helperSpeed: 1, helperMax: HELPERS.max, relay: 1,
    hose: 1, lift: 0, crawler: 0, autodeploy: 0, price: 1, bottler: 0, deck: 0 };
  for (const u of UPGRADES) {
    if (!s.up[u.id]) continue;
    if (u.at && u.at !== HERE.id) continue;      // local contracts and businesses only work where they are
    const lv = u.repeat ? +s.up[u.id] || 0 : 1;      // repeatable upgrades stack once per level
    for (const k in u.effect) {
      const v = u.effect[k];
      if (k === 'speed' || k === 'hose' || k === 'price' || k === 'helperSpeed') e[k] *= Math.pow(v, lv);
      else if (k === 'relay') e[k] = Math.min(e[k], v);
      else if (k === 'lift') e[k] += v * lv;
      else e[k] = Math.max(e[k], v);
    }
  }
  e.price *= (1 + 0.5 * (s.ngPlus || 0)) * HERE.priceMult;
  // tourists keep visiting the places you have finished, wherever you are now
  e.passive = 0;
  for (const site of SITES) {
    if (site.id === HERE.id || !siteEnded(s, site.id)) continue;
    let deck = 0;
    for (const u of UPGRADES) if (u.at === site.id && s.up[u.id] && u.effect.deck) deck = Math.max(deck, u.effect.deck);
    e.passive += deck;
  }
  return e;
}

// what the next level (or the only level) of an upgrade costs
export const upLevel = (u, s) => (u.repeat ? +s.up[u.id] || 0 : s.up[u.id] ? 1 : 0);
export const upMaxed = (u, s) => (u.repeat ? upLevel(u, s) >= u.repeat.max : !!s.up[u.id]);
export const upCost = (u, s) => (u.repeat ? Math.round(u.cost * Math.pow(u.repeat.growth, upLevel(u, s))) : u.cost);
export const pumpCost = (t, owned) => Math.round(PUMPS[t].cost * Math.pow(ECON.pumpGrowth, owned) * 100) / 100;
export const helperCost = (n) => Math.round(HELPERS.baseCost * Math.pow(HELPERS.growth, n) * 100) / 100;
export const liftAt = (level) => DEPOT_Y - level;

export function pumpEff(t, lift, e) {
  const max = PUMPS[t].lift + e.lift;
  const x = Math.max(0, lift) / max;
  return x >= 1 ? 0 : Math.max(0, 1 - Math.pow(x, ECON.liftCurve));
}

export function price(e) { return ECON.basePrice * e.price; }

// Income for a given drain flow (L/s): raw water plus souvenir bottles plus tourists.
export function incomeFor(drain, s, e) {
  const p = price(e);
  const bottled = Math.min(drain, e.bottler);
  const hype = 1 + (s.hype || 0);
  const tourists = (e.deck + (e.passive || 0)) * hype;
  return {
    bottled,
    water: (drain - bottled) * p,
    bottles: bottled * p * ECON.bottleMult * hype,
    tourists,
    total: (drain - bottled) * p + bottled * p * ECON.bottleMult * hype + tourists,
  };
}

export function helperTrip(dist, e) {
  const lv = HELPERS.levels[e.helperLvl];
  const walk = (dist * e.relay) / (lv.speed * e.helperSpeed);
  return { cap: lv.cap, walk, time: 2 * walk + HELPER_PAUSE };
}

export function springInflow(s) {
  let f = 0;
  HERE.springs.forEach((sp, i) => { if (s.springs[i] === 1) f += sp.inflow; });
  return f;
}

// Is a purchase available (requirements met)?
export function unlocked(u, s) {
  const r = u.req;
  if (!r) return true;
  if (r.up && !s.up[r.up]) return false;
  if (r.helpers && s.helpers < r.helpers) return false;
  if (r.pumps && s.pumpsBought.reduce((a, b) => a + b, 0) < r.pumps) return false;
  if (r.relics && relicCount(s) < r.relics) return false;
  if (r.here && s.relics.length < r.here) return false;   // discoveries at this place
  if (r.site && !siteUnlocked(s, r.site)) return false;
  return true;
}

export const siteEnded = (s, id) => (id === s.site ? !!s.ended : !!(s.sites && s.sites[id] && s.sites[id].ended));
export const siteUnlocked = (s, id) => id === 'hollow' || (s.unlocked || []).includes(id);
export const pumpUnlocked = (s, t) => (t === 0 || s.pumpsBought[t - 1] >= 2) && (!PUMPS[t].site || siteUnlocked(s, PUMPS[t].site));
// discoveries across every site you have been to
export function relicCount(s) {
  let n = s.relics.length;
  for (const id in s.sites || {}) if (id !== s.site) n += (s.sites[id].relics || []).length;
  return n;
}

export function reqText(u) {
  const r = u.req;
  if (!r) return '';
  if (r.up) return 'Needs ' + UP[r.up].name;
  if (r.helpers) return r.helpers === 1 ? 'Hire a helper first' : `Hire ${r.helpers} helpers first`;
  if (r.pumps) return r.pumps === 1 ? 'Buy a pump first' : `Own ${r.pumps} pumps first`;
  if (r.relics) return `Find ${r.relics} discoveries first`;
  if (r.here) return `Find ${r.here} discoveries here first`;
  if (r.site) return `Opens up at ${SITE[r.site].name}`;
  return '';
}

export function containerCost(i) { return CONTAINERS[i].cost; }

export function fmtMoney(v) {
  if (v < 0) return '-' + fmtMoney(-v);
  if (v < 10) return '$' + v.toFixed(2);
  if (v < 1e4) return '$' + (v < 100 ? (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(2)) : Math.floor(v).toLocaleString('en-US'));
  return '$' + fmtBig(v);
}

export function fmtBig(v) {
  if (v < 1e4) return Math.round(v).toLocaleString('en-US');
  const units = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'k']];
  for (const [d, u] of units) if (v >= d) return (v / d).toFixed(v / d < 100 ? 2 : 1).replace(/\.0+$|(\.\d*[1-9])0+$/, '$1') + u;
  return String(Math.round(v));
}

export function fmtL(v) {
  if (v < 10) return v.toFixed(2) + ' L';
  if (v < 1e4) return Math.round(v).toLocaleString('en-US') + ' L';
  return fmtBig(v) + ' L';
}

export function fmtRate(v) {
  if (v < 0.1) return v.toFixed(3);
  if (v < 10) return v.toFixed(2);
  if (v < 1000) return v.toFixed(1);
  return fmtBig(v);
}
