(function () {
  if (!window.firebase) return; // ኢንተርኔት ከሌለ አፑ እንደተለመደው ይሰራል
  firebase.initializeApp({
    apiKey: "AIzaSyBJiogMoAu-IgM_IwSDuX9nMscvbZqO8cY",
    authDomain: "fairway-logbook.firebaseapp.com",
    projectId: "fairway-logbook",
    storageBucket: "fairway-logbook.firebasestorage.app",
    messagingSenderId: "184878722307",
    appId: "1:184878722307:web:85e7e88e972203ec5acd36"
  });
  const auth = firebase.auth(), db = firebase.firestore();
  const BASE = 'fws_sync_base';
  const ok = k => (k.indexOf('fairway_v2_') === 0 || k.indexOf('fairway_app_') === 0) && !/pin|last_backup|backup_snooze/.test(k);
  const local = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (ok(k)) o[k] = localStorage.getItem(k); } return o; };
  let col, base = JSON.parse(localStorage.getItem(BASE) || '{}'), ready = false, busy = false;
  const saveBase = () => localStorage.setItem(BASE, JSON.stringify(base));

  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:8px;right:8px;bottom:84px;margin:auto;max-width:340px;z-index:1100;background:#0f172a;color:#fff;padding:10px 12px;border-radius:12px;font-size:13px;text-align:center;box-shadow:0 6px 18px rgba(15,23,42,.3);display:none';
  document.body.appendChild(bar);
  const dot = document.getElementById('syncDot');
  let message = 'አልገባም', timer;
  const show = () => { bar.textContent = message; bar.style.display = 'block'; clearTimeout(timer); timer = setTimeout(() => { bar.style.display = 'none'; }, 3000); };
  const status = t => {
    message = t;
    if (dot) dot.dataset.state = t.startsWith('⚠') ? 'err' : t.includes('...') ? 'busy' : 'ok';
  };
  if (dot) dot.onclick = () => { if (auth.currentUser) show(); };
  addEventListener('offline', () => { if (dot) dot.dataset.state = 'off'; message = 'ኢንተርኔት የለም፤ ስልክ ላይ ይቀመጣል'; });
  addEventListener('online', () => { if (ready) status('☁️ ተገናኝቷል'); });

  function loginForm() {
    clearTimeout(timer); bar.style.display = 'block';
    if (dot) dot.dataset.state = 'off';
    bar.innerHTML = '<form><input type="email" placeholder="ኢሜይል" required style="display:block;margin:4px 0;padding:6px"><input type="password" placeholder="የይለፍ ቃል" required style="display:block;margin:4px 0;padding:6px"><button style="padding:6px 14px">ግባ</button> <span></span></form>';
    const f = bar.firstChild;
    f.onsubmit = e => { e.preventDefault(); auth.signInWithEmailAndPassword(f[0].value.trim(), f[1].value).catch(err => { f.querySelector('span').textContent = err.code; }); };
  }

  async function pull() {
    const snap = await col.get({ source: 'server' });
    const remote = {}; snap.forEach(d => { remote[decodeURIComponent(d.id)] = d.data().v; });
    const now = local(); let changed = false;
    Object.keys(remote).forEach(k => {
      const edited = k in base && now[k] !== base[k];
      if (!edited) { if (now[k] !== remote[k]) { localStorage.setItem(k, remote[k]); changed = true; } base[k] = remote[k]; }
    });
    Object.keys(base).forEach(k => {
      if (!(k in remote) && now[k] === base[k]) { localStorage.removeItem(k); delete base[k]; changed = true; }
    });
    saveBase();
    if (changed) location.reload(); else ready = true;
  }

  async function push() {
    if (!ready || busy || !navigator.onLine) return;
    const now = local();
    const keys = Object.keys(Object.assign({}, base, now)).filter(k => now[k] !== base[k]);
    if (!keys.length) return;
    busy = true; status('☁️ እያስቀመጠ...');
    try {
      for (const k of keys) {
        const ref = col.doc(encodeURIComponent(k));
        if (k in now) { await ref.set({ v: now[k] }); base[k] = now[k]; }
        else { await ref.delete(); delete base[k]; }
        saveBase();
      }
      status('☁️ ኦንላይን ተቀምጧል');
    } catch (e) { status('⚠️ አልተቀመጠም: ' + e.code); }
    busy = false;
  }

  function start() {
    status('☁️ እያገናኘ...');
    pull().then(() => status('☁️ ተገናኝቷል'))
      .catch(e => { status('⚠️ አልተገናኘም: ' + (e.code || e.message)); setTimeout(start, 15000); });
  }

  auth.onAuthStateChanged(u => {
    ready = false;
    if (!u) return loginForm();
    bar.style.display = 'none';
    col = db.collection('users').doc(u.uid).collection('data');
    start();
  });
  setInterval(push, 3000);
})();
