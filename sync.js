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
  let col, base = JSON.parse(localStorage.getItem(BASE) || '{}'), ready = false, busy = false, retry = null;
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
  addEventListener('online', () => { if (ready) status('☁️ ተገናኝቷል'); else if (auth.currentUser) start(); });

  const EN = (function () { try { return localStorage.getItem('fws_lang') === 'en'; } catch (e) { return false; } })();
  const L = (am, en) => EN ? en : am;
  const errText = c => ({
    'auth/invalid-credential': L('ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም', 'Wrong email or password'),
    'auth/wrong-password': L('የይለፍ ቃሉ ትክክል አይደለም', 'Wrong password'),
    'auth/user-not-found': L('ይህ ኢሜይል አልተመዘገበም', 'No account with this email'),
    'auth/invalid-email': L('ኢሜይሉ ትክክል አይደለም', 'Invalid email'),
    'auth/network-request-failed': L('ኢንተርኔት የለም', 'No internet connection'),
    'auth/too-many-requests': L('ብዙ ሙከራ ተደርጓል፤ ትንሽ ቆይተው ይሞክሩ', 'Too many attempts, try again later')
  }[c] || c);

  function loginStyle() {
    if (document.getElementById('fwsLoginCss')) return;
    const st = document.createElement('style'); st.id = 'fwsLoginCss';
    st.textContent = `
    @keyframes lgIn{0%{transform:scale(.3) rotate(-360deg);opacity:0}100%{transform:none;opacity:1}}
    @keyframes lgFloat{50%{transform:translateY(-8px)}}
    @keyframes lgRise{from{opacity:0;transform:translateY(20px)}}
    @keyframes lgBg{50%{background-position:100% 50%}}
    #fwsLogin{position:fixed;inset:0;z-index:99000;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(135deg,#0b1026,#1e3a8a,#4c1d95,#0e7490);background-size:300% 300%;animation:lgBg 12s ease infinite;overflow-y:auto}
    #fwsLogin .lg-box{width:100%;max-width:360px;text-align:center;color:#fff}
    #fwsLogin img{width:132px;height:132px;border-radius:50%;background:#fff;box-shadow:0 12px 40px rgba(0,0,0,.5),0 0 0 4px rgba(251,191,36,.85);animation:lgIn .9s cubic-bezier(.2,.9,.3,1.2) both,lgFloat 4s ease-in-out .9s infinite}
    #fwsLogin h2{margin:16px 0 4px;font-size:1.5rem;animation:lgRise .6s .3s both}
    #fwsLogin p{margin:0 0 16px;color:#fbbf24;font-size:.9rem;animation:lgRise .6s .4s both}
    #fwsLogin form{display:flex;flex-direction:column;gap:10px;animation:lgRise .6s .5s both}
    #fwsLogin input{padding:13px 14px;border-radius:14px;border:0;font-size:1rem;font-family:inherit;outline:0}
    #fwsLogin .lg-btn{padding:13px;border:0;border-radius:14px;font:800 1rem inherit;font-family:inherit;color:#0f172a;background:linear-gradient(135deg,#ffd34d,#f59e0b);cursor:pointer}
    #fwsLogin .lg-link{background:none;border:0;color:#bfdbfe;font:600 .88rem inherit;font-family:inherit;text-decoration:underline;cursor:pointer;margin-top:6px}
    #fwsLogin .lg-msg{min-height:20px;font-size:.84rem;color:#fecaca}
    #fwsLogin .lg-msg.ok{color:#bbf7d0}
    @media(prefers-reduced-motion:reduce){#fwsLogin,#fwsLogin img{animation:none}}`;
    document.head.appendChild(st);
  }
  function hideLogin() { const l = document.getElementById('fwsLogin'); if (l) l.remove(); }
  function loginForm() {
    clearTimeout(timer); bar.style.display = 'none';
    if (dot) dot.dataset.state = 'off';
    if (document.getElementById('fwsLogin')) return;
    loginStyle();
    const box = document.createElement('div'); box.id = 'fwsLogin';
    box.innerHTML = '<div class="lg-box"><img src="./logo.png" alt=""><h2>' + L('ፌርዌይ ስኩል', 'Fairway School') + '</h2><p>' + L('ወደ መዝገብዎ ይግቡ', 'Sign in to your logbook') + '</p>' +
      '<form><input type="email" autocomplete="username" placeholder="' + L('ኢሜይል', 'Email') + '" required><input type="password" autocomplete="current-password" placeholder="' + L('የይለፍ ቃል', 'Password') + '" required>' +
      '<div class="lg-msg"></div><button class="lg-btn">' + L('ግባ', 'Sign in') + '</button><button type="button" class="lg-link">' + L('የይለፍ ቃል ረሳሁ?', 'Forgot password?') + '</button></form></div>';
    document.body.appendChild(box);
    const f = box.querySelector('form'), msg = box.querySelector('.lg-msg'), em = f.querySelector('input[type=email]'), pw = f.querySelector('input[type=password]');
    f.onsubmit = e => {
      e.preventDefault(); msg.className = 'lg-msg'; msg.textContent = L('እየገባ...', 'Signing in...');
      auth.signInWithEmailAndPassword(em.value.trim(), pw.value).catch(err => { msg.textContent = errText(err.code); });
    };
    box.querySelector('.lg-link').onclick = () => {
      if (!em.value.trim()) { msg.className = 'lg-msg'; msg.textContent = L('መጀመሪያ ኢሜይልዎን ያስገቡ', 'Enter your email first'); em.focus(); return; }
      auth.sendPasswordResetEmail(em.value.trim())
        .then(() => { msg.className = 'lg-msg ok'; msg.textContent = L('የመቀየሪያ ሊንክ ወደ ኢሜይልዎ ተልኳል', 'Reset link sent to your email'); })
        .catch(err => { msg.className = 'lg-msg'; msg.textContent = errText(err.code); });
    };
  }
  function signOut() {
    if (!confirm(L('ከመለያዎ ይውጡ? ዳታው ስልኩ ላይ ይቆያል።', 'Sign out? Your data stays on this phone.'))) return;
    ready = false; auth.signOut();
  }
  // «ውጣ» ቁልፍ በሜኑ ውስጥ
  function addSignOut() {
    const sheet = document.getElementById('menuSheet'); if (!sheet || document.getElementById('signOutBtn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'signOutBtn'; b.className = 'menu-item danger';
    b.innerHTML = '<span class="mi-ic">🚪</span><span>' + L('ውጣ', 'Sign out') + '</span>';
    b.onclick = () => { const c = document.getElementById('menuCloseBtn'); if (c) c.click(); signOut(); };
    sheet.insertBefore(b, document.getElementById('menuCloseBtn') || null);
  }

  async function pull() {
    const snap = await col.get({ source: 'server' });
    const remote = {}; snap.forEach(d => { remote[decodeURIComponent(d.id)] = d.data().v; });
    const now = local(); let changed = false;
    Object.keys(remote).forEach(k => {
      const edited = k in base && now[k] !== base[k];
      // ገና ያልተመሳሰለ የስልኩ መረጃ ከመተካቱ በፊት ቅጂው ይቀመጣል
      if (!(k in base) && k in now && now[k] !== remote[k]) { localStorage.setItem('fws_prev_' + k, now[k]); localStorage.setItem('fws_prevts_' + k, String(Date.now())); }
      if (!edited) { if (now[k] !== remote[k]) { localStorage.setItem(k, remote[k]); changed = true; } base[k] = remote[k]; }
    });
    Object.keys(base).forEach(k => {
      if (!(k in remote) && now[k] === base[k]) { localStorage.removeItem(k); delete base[k]; changed = true; }
    });
    saveBase();
    if (changed) {
      const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };
      const go = () => { if (typing()) setTimeout(go, 2000); else location.reload(); };
      status('☁️ አዲስ መረጃ መጣ፤ እየተዘመነ ነው...');
      go();
    } else ready = true;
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
    clearTimeout(retry);
    status('☁️ እያገናኘ...');
    pull().then(() => status('☁️ ተገናኝቷል'))
      .catch(e => { status('⚠️ አልተገናኘም: ' + (e.code || e.message)); retry = setTimeout(start, 15000); });
  }

  // PIN ሲረሳ፦ የክላውድ መለያውን ኢሜይልና የይለፍ ቃል ያረጋግጣል (ዳታውን አይነካም)
  window.fwsVerifyAccount = function (email, pass) {
    if (!navigator.onLine) return Promise.reject(new Error(L('ኢንተርኔት ያስፈልጋል', 'Internet is required')));
    const cur = auth.currentUser;
    if (cur && cur.email && cur.email.toLowerCase() !== String(email).toLowerCase()) {
      return Promise.reject(new Error(L('ይህ ኢሜይል ከገባው መለያ ጋር አይመሳሰልም', 'This email does not match the signed-in account')));
    }
    const cred = firebase.auth.EmailAuthProvider.credential(email, pass);
    const p = cur ? cur.reauthenticateWithCredential(cred) : auth.signInWithEmailAndPassword(email, pass);
    return p.then(() => true).catch(err => { throw new Error(errText(err.code)); });
  };

  // ከ14 ቀን በላይ የቆዩ የጥንቃቄ ቅጂዎችን ያጸዳል
  (function () {
    try {
      const lim = Date.now() - 14 * 86400000, del = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf('fws_prevts_') === 0 && +localStorage.getItem(k) < lim) del.push(k);
      }
      del.forEach(k => { localStorage.removeItem(k); localStorage.removeItem('fws_prev_' + k.slice(11)); });
    } catch (e) {}
  })();

  auth.onAuthStateChanged(u => {
    ready = false;
    if (!u) return loginForm();
    hideLogin(); addSignOut();
    bar.style.display = 'none';
    col = db.collection('users').doc(u.uid).collection('data');
    start();
  });
  setInterval(push, 3000);
})();
