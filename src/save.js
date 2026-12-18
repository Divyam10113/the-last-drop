// Saving: localStorage first, plus the signed-in person's private cloud doc when the page
// runs as a Claude artifact. Both are optional and every call is guarded.
const KEY = 'tld-save-v1';
const SKEY = 'tld-settings-v1';

let cloud = null;          // { doc } once connected
let cloudBusy = false, cloudPending = null;

export function encode(s) {
  const json = JSON.stringify(s);
  return 'TLD1:' + btoa(unescape(encodeURIComponent(json)));
}
export function decode(text) {
  text = (text || '').trim();
  if (!text.startsWith('TLD1:')) throw new Error('not a save');
  const s = JSON.parse(decodeURIComponent(escape(atob(text.slice(5)))));
  if (!s || typeof s !== 'object' || typeof s.money !== 'number') throw new Error('bad save');
  return s;
}

export function loadLocal() {
  try { const t = localStorage.getItem(KEY); return t ? JSON.parse(t) : null; } catch { return null; }
}
export function saveLocal(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}
export function clearLocal() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }

export function loadSettings() {
  try { const t = localStorage.getItem(SKEY); return t ? JSON.parse(t) : null; } catch { return null; }
}
export function saveSettings(o) { try { localStorage.setItem(SKEY, JSON.stringify(o)); } catch { /* ignore */ } }

// Connect to the artifact database, if there is one. Resolves to the cloud save or null.
export async function connectCloud(timeoutMs = 5000) {
  const c = window.claude;
  if (!c || typeof c.use !== 'function') return null;
  const work = (async () => {
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    if (!db || !user) return null;
    const id = await user.id();
    if (!id) return null;
    const doc = db.doc('data/users/' + id + '/save');
    cloud = { doc };
    const snap = await doc.get();
    if (!snap || !snap.exists) return { found: false };
    const d = snap.data();
    if (!d || typeof d.s !== 'string') return { found: false };
    return { found: true, state: JSON.parse(d.s) };
  })();
  try {
    return await Promise.race([work, new Promise((r) => setTimeout(() => r(null), timeoutMs))]);
  } catch {
    return null;
  }
}

export function saveCloud(s) {
  if (!cloud) return;
  cloudPending = JSON.stringify(s);
  if (cloudBusy) return;
  const run = async () => {
    cloudBusy = true;
    while (cloudPending) {
      const body = cloudPending; cloudPending = null;
      try { await cloud.doc.set({ s: body, t: Date.now() }); } catch { /* offline or refused: local save still has it */ }
    }
    cloudBusy = false;
  };
  run();
}
export const hasCloud = () => !!cloud;
