/* Fairway School Logbook - fx2.js (v1)
   ተጨማሪ ግራፊክስ፦ የወር መንገድ (አውቶቡስ በቀን ብዛት) · የነዳጅ መርፌ · የቀን ሙቀት ካርታ ·
   የወርቅ ሽልማት · የሚቆጠሩ ቁጥሮች · ያልተሞላ ጉዞ ማስታወሻ
   ይህ ፋይል ብቻውን ነው፤ ችግር ካለ index.html ውስጥ ያለውን <script src="./fx2.js"> መስመር ማጥፋት በቂ ነው።
   ያለውን ዳታም ሆነ ሌላ ኮድ አይለውጥም፤ ከ localStorage ብቻ ያነባል። */
(function () {
  'use strict';
  var V2 = 'fairway_v2_';
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EN = false; try { EN = localStorage.getItem('fws_lang') === 'en'; } catch (e) {}
  var T = function (a, b) { return EN ? b : a; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function jget(k, fb) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function dark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function activeVeh() { var a = localStorage.getItem(V2 + 'active_vehicle'); if (a) return a; var v = jget(V2 + 'vehicles', []); return v[0] ? v[0].id : 'v1'; }
  function P() { return V2 + 'veh_' + activeVeh() + '_'; }

  /* ---------- የኢትዮጵያ ቀን (ከ extras.js ጋር ተመሳሳይ ስሌት) ---------- */
  function greg2jdn(y, m, d) { var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; }
  function eth2jdn(y, m, d) { return 1723856 + 365 + 365 * (y - 1) + Math.floor(y / 4) + 30 * m + d - 31; }
  function todayEth() {
    var n = new Date(), jdn = greg2jdn(n.getFullYear(), n.getMonth() + 1, n.getDate()), y = n.getFullYear() - 8;
    for (var yy = y + 2; yy >= y - 1; yy--) { if (eth2jdn(yy, 1, 1) <= jdn) { y = yy; break; } }
    var doy = jdn - eth2jdn(y, 1, 1), m = Math.min(13, Math.floor(doy / 30) + 1), d = doy - (m - 1) * 30 + 1;
    return { y: y, m: m, d: d };
  }
  function monthDays(y, m) { return m <= 12 ? 30 : ((y % 4 === 3) ? 6 : 5); }

  /* ---------- የተመረጠው ወር መረጃ ---------- */
  function selected() {
    var y = +($('#yearSelect') || {}).value, m = +($('#monthSelect') || {}).value;
    if (!y || !m) { var t = todayEth(); y = t.y; m = t.m; }
    return { y: y, m: m };
  }
  function dayKm(r) {
    var km = 0;
    [['mStartKm', 'mEndKm'], ['eStartKm', 'eEndKm'], ['sStartKm', 'sEndKm']].forEach(function (p) {
      var s = parseFloat(r[p[0]]), e = parseFloat(r[p[1]]); if (!isNaN(s) && !isNaN(e) && e >= s) km += e - s;
    });
    return km;
  }
  function monthStats(y, m) {
    var rows = jget(P() + 'log_' + y + '_' + pad(m), {}), days = monthDays(y, m), per = [], filled = 0, total = 0, missing = [];
    var t = todayEth(), isNow = t.y === y && t.m === m, upTo = isNow ? t.d : days;
    for (var d = 1; d <= days; d++) {
      var r = rows[d] || {}, k = dayKm(r); per.push(k); total += k; if (k > 0) filled++;
      var started = (r.mStartKm || r.eStartKm || r.sStartKm), ended = (r.mEndKm || r.eEndKm || r.sEndKm);
      if (d <= upTo && started && !ended) missing.push(d);
    }
    var fuel = jget(P() + 'fuel', []).filter(function (f) { return +f.year === y && +f.month === m; });
    var liters = fuel.reduce(function (s, f) { return s + num(f.liters); }, 0);
    return { days: days, per: per, filled: filled, total: total, missing: missing, liters: liters, upTo: upTo, isNow: isNow };
  }
  function economy(y, m) { return window.fwsEff ? window.fwsEff(jget(P() + 'fuel', []), y, m) : null; }
  function lastMonthStats(y, m) { m--; if (m < 1) { m = 13; y--; } return monthStats(y, m); }

  /* ================= CSS ================= */
  var css = document.createElement('style');
  css.id = 'fx2Css';
  css.textContent = `
  .fx2-card{margin:12px 0;padding:14px;border-radius:22px}
  .fx2-title{font-weight:800;margin:0 0 8px;font-size:.95rem;display:flex;justify-content:space-between;align-items:center;gap:8px}
  .fx2-title small{font-weight:600;opacity:.7;font-size:.74rem}
  /* የወር መንገድ */
  #fx2Road{position:relative;height:84px;border-radius:20px;overflow:hidden;background:linear-gradient(180deg,#0f1b4d,#312e81 60%,#7c3aed)}
  #fx2Road .rd{position:absolute;left:10px;right:10px;bottom:16px;height:8px;border-radius:8px;background:rgba(255,255,255,.18)}
  #fx2Road .rd i{position:absolute;left:0;top:0;bottom:0;border-radius:8px;width:0;background:linear-gradient(90deg,#fbbf24,#f59e0b);box-shadow:0 0 14px rgba(251,191,36,.8);transition:width 1.2s cubic-bezier(.2,.8,.2,1)}
  #fx2Road .bus{position:absolute;bottom:20px;left:10px;width:46px;transition:left 1.2s cubic-bezier(.2,.8,.2,1);transform:translateX(-50%)}
  #fx2Road .flag{position:absolute;right:10px;bottom:22px;font-size:1.5rem;transform:translateX(35%)}
  #fx2Road .lab{position:absolute;left:14px;top:10px;color:#fff;font-weight:800;font-size:.85rem;text-shadow:0 2px 8px rgba(0,0,0,.5)}
  #fx2Road .lab small{display:block;color:#fde68a;font-weight:600;font-size:.7rem}
  #fx2Road.done .rd i{background:linear-gradient(90deg,#fde047,#f59e0b,#fde047);background-size:200% 100%;animation:fx2Gold 2s linear infinite}
  @keyframes fx2Gold{to{background-position:-200% 0}}
  /* መርፌ */
  #fx2Gauge{display:block;margin:0 auto;width:100%;max-width:260px;height:auto}
  .fx2-sub{text-align:center;font-size:.8rem;opacity:.8;margin-top:2px}
  /* ሙቀት ካርታ */
  #fx2Heat{display:grid;grid-template-columns:repeat(10,1fr);gap:5px}
  #fx2Heat b{aspect-ratio:1;border-radius:8px;display:grid;place-items:center;font-size:.68rem;font-weight:700;color:#fff;background:rgba(148,163,184,.25);transform:scale(.4);opacity:0;animation:fx2Pop .45s cubic-bezier(.2,.9,.3,1.3) forwards}
  #fx2Heat b.now{outline:2px solid #f59e0b;outline-offset:1px}
  @keyframes fx2Pop{to{transform:none;opacity:1}}
  /* ወርቃማ ክብ */
  #fx2Ring{position:absolute;right:12px;top:12px;width:46px;height:46px;z-index:2;pointer-events:none}
  #fx2Ring.gold{filter:drop-shadow(0 0 8px rgba(251,191,36,.9))}
  /* ማስታወሻ */
  #fx2Nudge{margin:10px 0;padding:12px 14px;border-radius:18px;background:linear-gradient(120deg,rgba(251,191,36,.22),rgba(245,158,11,.14));border:1px solid rgba(245,158,11,.5);font-weight:700;font-size:.88rem;cursor:pointer}
  /* ሰማይ ካርድ */
  #fx2Sky{position:relative;height:78px;margin:10px 0;border-radius:22px;overflow:hidden;color:#fff;box-shadow:0 10px 30px rgba(30,58,138,.25)}
  #fx2Sky .orb{position:absolute;width:34px;height:34px;border-radius:50%;top:20px;transition:all 1s}
  #fx2Sky .msg{position:absolute;left:14px;bottom:10px;font-weight:800;font-size:1.05rem;text-shadow:0 2px 8px rgba(0,0,0,.5)}
  #fx2Sky .msg small{display:block;font-weight:600;font-size:.72rem;opacity:.9}
  #fx2Sky .st{position:absolute;width:2px;height:2px;background:#fff;border-radius:50%;animation:fx2Tw 2.2s ease-in-out infinite}
  @keyframes fx2Tw{50%{opacity:.2}}
  @media(prefers-reduced-motion:reduce){#fx2Road .bus,#fx2Road .rd i{transition:none}#fx2Heat b{animation:none;transform:none;opacity:1}}
  @media print{#fx2Send,.fx2-card,#fx2Nudge,#fx2Sky{display:none!important}}`;
  document.head.appendChild(css);

  /* ================= 1. ቁጥሮች እየተቆጠሩ ================= */
  /* ================= 2. የወር መንገድ ================= */
  function addRoad() {
    var host = $('#tab-logbook .kpi-grid'); if (!host) return;
    var box = $('#fx2Road');
    if (!box) {
      box = document.createElement('div'); box.id = 'fx2Road'; box.className = 'fx2-card';
      box.style.cssText = 'padding:0;height:84px';
      box.innerHTML = '<div class="lab"></div><div class="rd"><i></i></div><div class="flag">🏁</div>' +
        '<svg class="bus" viewBox="0 0 78 40"><rect x="2" y="6" width="68" height="25" rx="7" fill="#fbbf24" stroke="#b45309" stroke-width="1.2"/><rect x="8" y="10" width="11" height="9" rx="2" fill="#bae6fd"/><rect x="22" y="10" width="11" height="9" rx="2" fill="#bae6fd"/><rect x="36" y="10" width="11" height="9" rx="2" fill="#bae6fd"/><rect x="50" y="10" width="11" height="9" rx="2" fill="#bae6fd"/><circle cx="18" cy="32" r="6" fill="#0f172a"/><circle cx="54" cy="32" r="6" fill="#0f172a"/></svg>';
      host.before(box);
    }
    var s = selected(), st = monthStats(s.y, s.m);
    var denom = st.isNow ? st.upTo : st.days, pct = denom ? Math.min(1, st.filled / denom) : 0;
    var lab = box.querySelector('.lab');
    lab.innerHTML = T('የወሩ ጉዞ', 'Month journey') + '<small>' + st.filled + ' / ' + denom + ' ' + T('ቀን ተሞልቷል', 'days filled') + '</small>';
    requestAnimationFrame(function () {
      var w = box.clientWidth - 20;
      box.querySelector('.rd i').style.width = (pct * 100) + '%';
      box.querySelector('.bus').style.left = (10 + w * pct) + 'px';
    });
    var need = st.days, got = st.filled;
    var complete = !st.isNow && need > 0 && got === need;
    if (complete) ring(box, 1, true); else if ($('#fx2Ring')) $('#fx2Ring').remove();
    box.classList.toggle('done', !!complete);
    var tag = 'fx2Done_' + P() + s.y + '_' + s.m;
    if (complete && !sessionStorage.getItem(tag)) {
      try { sessionStorage.setItem(tag, '1'); } catch (e) {}
      setTimeout(function () { if (window.fxCelebrate) window.fxCelebrate(); }, 900);
    }
  }

  /* ================= 3. የነዳጅ መርፌ + ሙቀት ካርታ (ዳሽቦርድ) ================= */
  function drawGauge(canvasHost, val, max) {
    var c = canvasHost, dpr = window.devicePixelRatio || 1, W = 260, H = 150;
    c.width = W * dpr; c.height = H * dpr; var g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cx = W / 2, cy = 125, r = 100, a0 = Math.PI, a1 = 2 * Math.PI, txt = dark() ? '#e5edff' : '#0f172a';
    var t0 = performance.now(), D = REDUCE ? 1 : 1100;
    (function f(now) {
      var p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
      g.clearRect(0, 0, W, H);
      var segs = [['#ef4444', 0, .3], ['#f59e0b', .3, .55], ['#10b981', .55, 1]];
      g.lineWidth = 16; g.lineCap = 'butt';
      segs.forEach(function (s) { g.strokeStyle = s[0]; g.beginPath(); g.arc(cx, cy, r, a0 + (a1 - a0) * s[1], a0 + (a1 - a0) * s[2]); g.stroke(); });
      var f2 = Math.min(1, val / max) * e, ang = a0 + (a1 - a0) * f2;
      g.save(); g.translate(cx, cy); g.rotate(ang); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 6;
      g.fillStyle = txt; g.beginPath(); g.moveTo(-6, 0); g.lineTo(0, -4); g.lineTo(r - 12, 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore();
      g.fillStyle = txt; g.beginPath(); g.arc(cx, cy, 9, 0, 6.283); g.fill();
      g.font = '800 26px sans-serif'; g.textAlign = 'center'; g.fillText((val * e).toFixed(1), cx, cy - 30);
      g.font = '600 11px sans-serif'; g.fillStyle = dark() ? '#94a3b8' : '#64748b'; g.fillText(T('ኪ.ሜ / ሊትር', 'km / litre'), cx, cy - 14);
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }
  function addDashboard() {
    var host = $('#tab-dashboard'); if (!host) return;
    var s = selected(), st = monthStats(s.y, s.m), prev = lastMonthStats(s.y, s.m);
    var box = $('#fx2Dash');
    if (!box) {
      box = document.createElement('div'); box.id = 'fx2Dash';
      box.innerHTML =
        '<div class="card fx2-card" id="fx2GaugeCard"><div class="fx2-title"><span></span><small></small></div><canvas id="fx2Gauge"></canvas><div class="fx2-sub"></div></div>' +
        '<div class="card fx2-card"><div class="fx2-title"><span></span><small></small></div><div id="fx2Heat"></div></div>';
      var anchor = $('#fwsCharts'); if (anchor) anchor.after(box); else host.appendChild(box);
    }
    var cards = box.querySelectorAll('.fx2-card');
    cards[0].querySelector('.fx2-title span').textContent = '⛽ ' + T('የነዳጅ ፍጆታ', 'Fuel economy');
    cards[0].querySelector('.fx2-title small').textContent = T('የተመረጠው ወር', 'Selected month');
    var eff = economy(s.y, s.m) || 0, sub = cards[0].querySelector('.fx2-sub');
    if (eff > 0) {
      var pm = s.m > 1 ? [s.y, s.m - 1] : [s.y - 1, 13], pe = economy(pm[0], pm[1]) || 0;
      sub.textContent = pe > 0 ? (eff >= pe ? '▲ ' : '▼ ') + Math.abs(eff - pe).toFixed(1) + ' ' + T('ከባለፈው ወር', 'vs last month') : '';
      drawGauge($('#fx2Gauge'), eff, 14);
      if (pe > 0 && eff < pe * .85) sub.innerHTML = '<b style="color:#ef4444">⚠️ ' + T('የነዳጅ ፍጆታ ጨምሯል! ከባለፈው ወር ', 'Fuel use is up! ') + Math.round((1 - eff / pe) * 100) + '%</b>';
    } else {
      sub.textContent = T('ሁለት ሙሌቶች ከኪ.ሜ ጋር ሲመዘገቡ ይታያል', 'Record two full fills with km to see the gauge');
      drawGauge($('#fx2Gauge'), 0, 14);
    }
    cards[1].querySelector('.fx2-title span').textContent = '🔥 ' + T('የቀን ሙቀት ካርታ', 'Daily heat map');
    cards[1].querySelector('.fx2-title small').textContent = T('ጠቆር ያለ = ብዙ ኪ.ሜ', 'darker = more km');
    var heat = $('#fx2Heat'), mx = Math.max.apply(null, st.per.concat([1])), t = todayEth();
    heat.innerHTML = '';
    st.per.forEach(function (k, i) {
      var b = document.createElement('b'), a = k > 0 ? .3 + .7 * (k / mx) : 0;
      if (k > 0) b.style.background = 'rgba(99,102,241,' + a.toFixed(2) + ')';
      b.textContent = i + 1; b.title = Math.round(k) + ' km';
      b.style.animationDelay = (REDUCE ? 0 : i * 18) + 'ms';
      if (st.isNow && t.d === i + 1) b.className = 'now';
      heat.appendChild(b);
    });
  }

  /* ================= 4. ያልተሞላ ጉዞ ማስታወሻ ================= */
  function addNudge() {
    var host = $('#tab-logbook'); if (!host) return;
    var el = $('#fx2Nudge'), t = todayEth(), st = monthStats(t.y, t.m);
    var miss = st.missing.filter(function (d) { return d < t.d || new Date().getHours() >= 18; });
    if (!miss.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'fx2Nudge'; var road = $('#fx2Road'); (road || host.firstChild).before ? (road || host.firstChild).before(el) : host.prepend(el); }
    el.textContent = '⏰ ' + T('መጨረሻ ኪ.ሜ ያልተሞላበት ቀን፦ ', 'End km missing on day: ') + miss.slice(-4).join(', ') + T(' — ለመሙላት ይንኩ', ' — tap to fill');
    el.onclick = function () { var b = document.getElementById('fabBtn'); if (b) b.click(); };
  }

  /* ================= 5. የሰማይ ካርድ ================= */
  function addSky() {
    var host = $('#tab-logbook'); if (!host || $('#fx2Sky')) return;
    var h = new Date().getHours(), s = document.createElement('div'); s.id = 'fx2Sky';
    var night = h >= 19 || h < 5, eve = h >= 16 && h < 19, bg, orb, msg, sub;
    if (night) { bg = 'linear-gradient(180deg,#050816,#1e1b4b)'; orb = 'background: #e2e8f0;box-shadow:0 0 24px 6px rgba(226,232,240,.5);right:30px'; msg = T('እንደምን አመሹ', 'Good evening'); }
    else if (eve) { bg = 'linear-gradient(180deg,#7c3aed,#f97316)'; orb = 'background: #fde68a;box-shadow:0 0 34px 10px rgba(253,224,71,.6);right:30px;top:42px'; msg = T('እንደምን አመሹ', 'Good evening'); }
    else if (h < 11) { bg = 'linear-gradient(180deg,#38bdf8,#fde68a)'; orb = 'background: #fbbf24;box-shadow:0 0 34px 10px rgba(251,191,36,.6);right:30px'; msg = T('እንደምን አደሩ', 'Good morning'); }
    else { bg = 'linear-gradient(180deg,#0ea5e9,#7dd3fc)'; orb = 'background: #fde047;box-shadow:0 0 34px 10px rgba(253,224,71,.6);right:30px;top:10px'; msg = T('እንደምን ዋሉ', 'Good day'); }
    sub = T('ዛሬም በሰላም ይጓዙ', 'Safe trips today');
    var stars = ''; if (night) for (var i = 0; i < 14; i++) stars += '<i class="st" style="left:' + (Math.random() * 90 + 3) + '%;top:' + (Math.random() * 60 + 4) + '%;animation-delay:' + (Math.random() * 2) + 's"></i>';
    s.style.background = bg;
    s.innerHTML = stars + '<div class="orb" style="' + orb + '"></div><div class="msg">' + msg + '<small>' + sub + '</small></div>';
    var road = $('#fx2Road'); if (road) road.before(s); else host.prepend(s);
  }

  /* ================= 6. የወርቅ ክብ ================= */
  function ring(box, p, gold) {
    var r = $('#fx2Ring');
    if (!r) { r = document.createElement('div'); r.id = 'fx2Ring'; r.style.right = '54px'; box.appendChild(r); }
    var col = gold ? '#fbbf24' : '#60a5fa';
    r.className = gold ? 'gold' : '';
    r.innerHTML = '<svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="' + (gold ? '#f59e0b' : 'rgba(0,0,0,.25)') + '" stroke="rgba(255,255,255,.2)" stroke-width="5"/>' +
      '<circle cx="23" cy="23" r="19" fill="none" stroke="' + col + '" stroke-width="5" pathLength="100" stroke-dasharray="' + (p * 100) + ' 100" transform="rotate(-90 23 23)"/>' +
      '<text x="23" y="27" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">' + (gold ? '🏆' : Math.round(p * 100) + '%') + '</text></svg>';
  }

  /* ================= 7. FWS መክፈቻ ================= */
  function intro() {
    var sp = $('#splash'); if (!sp || REDUCE || performance.now() > 1000) return;
    var st = document.createElement('style');
    st.textContent = '#fx2Intro{position:absolute;top:18%;left:0;right:0;text-align:center;font:900 2.4rem sans-serif;letter-spacing:8px;color:#fbbf24;animation:fx2Up .6s both}' +
      '#fx2Car{position:absolute;bottom:22%;left:-80px;font-size:3.2rem;animation:fx2In .9s cubic-bezier(.2,.8,.3,1) forwards}#fx2Car span{display:inline-block;transform:scaleX(-1)}' +
      '@keyframes fx2In{to{left:calc(50% - 26px)}}@keyframes fx2Up{from{opacity:0;transform:translateY(20px)}}';
    document.head.appendChild(st);
    sp.insertAdjacentHTML('beforeend', '<div id="fx2Intro">FWS</div><div id="fx2Car"><span>🚌</span></div>');
  }

  /* ================= 8. በድምፅ መመዝገብ ================= */
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  function say(msg) { var t = $('#toast'); if (!t) return; t.textContent = msg; t.className = 'show'; setTimeout(function () { t.className = ''; }, 2800); }
  function mics() {
    if (!Rec) return;
    ['qaS', 'qaE', 'qaKm'].forEach(function (id) {
      var i = document.getElementById(id); if (!i || i.dataset.mic) return; i.dataset.mic = '1';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-outline';
      b.style.gridColumn = '1/-1'; b.textContent = '🎤 ' + i.placeholder + T(' በድምፅ', ' by voice');
      b.onclick = function () {
        var r = new Rec(); r.lang = EN ? 'en-US' : 'am-ET';
        r.onresult = function (e) {
          var heard = e.results[0][0].transcript, n = heard.replace(/[,\s]/g, '').match(/\d+(\.\d+)?/);
          if (n) { i.value = n[0]; say(T('የሰማሁት፦ ', 'Heard: ') + n[0] + T(' — ከማስቀመጥዎ በፊት ያረጋግጡ', ' — check before saving')); }
          else say(T('ቁጥር አልተሰማም፦ ', 'No number heard: ') + heard);
        };
        r.onerror = function () { say(T('ድምፅ አልሰራም፤ በእጅ ይጻፉ', 'Voice failed; please type')); };
        try { r.start(); say(T('ይናገሩ...', 'Speak...')); } catch (e) {}
      };
      i.after(b);
    });
  }

  /* ================= 9. ወደ ቴሌግራም መላክ ================= */
  function report() {
    var s = selected(), st = monthStats(s.y, s.m), o = $('#monthSelect option:checked');
    var text = '🚌 ' + T('ፌርዌይ ስኩል — የወር ሪፖርት', 'Fairway School — monthly report') + '\n' +
      (o ? o.textContent : s.m) + ' ' + s.y + '\n' +
      T('የተሞሉ ቀናት፦ ', 'Days filled: ') + st.filled + '\n' +
      T('ጠቅላላ ኪ.ሜ፦ ', 'Total km: ') + Math.round(st.total * 10) / 10 + '\n' +
      T('ነዳጅ (ሊትር)፦ ', 'Fuel (litres): ') + Math.round(st.liters * 10) / 10 + '\n' +
      T('ኪ.ሜ / ሊትር፦ ', 'km / litre: ') + (economy(s.y, s.m) ? economy(s.y, s.m).toFixed(1) : '-');
    var tg = function () { window.open('https://t.me/share/url?url=' + encodeURIComponent(location.href) + '&text=' + encodeURIComponent(text), '_blank'); };
    var file = null; try { file = makePdf(s, st, text); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: file.name }).catch(function (e) { if (e.name !== 'AbortError') save(file); });
      return;
    }
    if (file) { save(file); say(T('PDF ወርዷል፤ ከቴሌግራም ያያይዙት', 'PDF downloaded; attach it in Telegram')); return; }
    if (navigator.share) navigator.share({ text: text }).catch(function (e) { if (e.name !== 'AbortError') tg(); }); else tg();
  }
  function save(file) { var a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); }
  function makePdf(s, st, text) {
    var c = document.createElement('canvas'); c.width = 1240; c.height = 1754; var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1240, 1754); g.fillStyle = '#000';
    var y = 90; g.font = '700 34px sans-serif';
    var veh = $('#vehicleSelect option:checked'); if (veh) { g.fillText(veh.textContent, 80, y); y += 52; }
    g.font = '28px sans-serif'; text.split('\n').forEach(function (l) { g.fillText(l, 80, y); y += 40; });
    var rows = jget(P() + 'log_' + s.y + '_' + pad(s.m), {}), X = [80, 280, 520, 760, 1000];
    function km(r, a, b) { var x = parseFloat(r[a]), z = parseFloat(r[b]); return !isNaN(x) && !isNaN(z) && z >= x ? String(Math.round((z - x) * 10) / 10) : '-'; }
    function line(v, bold) { g.font = (bold ? '700 ' : '') + '26px sans-serif'; v.forEach(function (t, i) { g.fillText(t, X[i], y); }); g.fillRect(80, y + 9, 1080, 1); y += 36; }
    y += 20; line([T('ቀን', 'Day'), T('ጠዋት', 'Morning'), T('ማታ', 'Evening'), T('ልዩ', 'Special'), T('ድምር', 'Total')], true);
    for (var d = 1; d <= st.days; d++) { var r = rows[d] || {}; line([String(d), km(r, 'mStartKm', 'mEndKm'), km(r, 'eStartKm', 'eEndKm'), km(r, 'sStartKm', 'sEndKm'), st.per[d - 1] ? String(Math.round(st.per[d - 1] * 10) / 10) : '-']); }
    y += 30; [T('አሽከርካሪ ፊርማ', 'Driver signature'), T('የዲን ፊርማ', 'Dean signature')].forEach(function (label, i) { var x = 80 + i * 560; g.fillText(label, x, y); var im = sigImg(i); if (im && im.complete) g.drawImage(im, x, y + 8, 300, 120); });
    var jpg = atob(c.toDataURL('image/jpeg', .9).split(',')[1]), draw = 'q 595 0 0 842 0 0 cm /I Do Q';
    var obj = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
      '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>',
      '<</Type/XObject/Subtype/Image/Width 1240/Height 1754/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + jpg.length + '>>\nstream\n' + jpg + '\nendstream',
      '<</Length ' + draw.length + '>>\nstream\n' + draw + '\nendstream'];
    var out = '%PDF-1.4\n', at = [];
    obj.forEach(function (o, i) { at.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var x = out.length; out += 'xref\n0 6\n0000000000 65535 f \n' + at.map(function (n) { return ('000000000' + n).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n' + x + '\n%%EOF';
    var u = new Uint8Array(out.length); for (var i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255;
    return new File([u], 'fairway-' + s.y + '-' + pad(s.m) + '.pdf', { type: 'application/pdf' });
  }
  function addSend() {
    var host = $('#tab-logbook .kpi-grid'); if (!host || $('#fx2Send')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'fx2Send'; b.className = 'btn';
    b.style.cssText = 'width:100%;margin:8px 0'; b.textContent = '✈️ ' + T('የወሩን ሪፖርት ወደ ቴሌግራም ላክ', 'Send month report to Telegram');
    b.onclick = report; host.after(b);
  }

  /* ================= 10. ወርቃማ ሞድ ================= */
  function goldMode() {
    var st = document.createElement('style');
    var C = 'html.fx2-gold :is(.card,.table-card,.pay-hero,.alert-card,.pin-card,#uiHero,#fx2Sky,#fx2Road,#fx2Nudge,.topbar,.tabs,.fx2-goldcard)';
    st.textContent = C + '{border:2px solid #f2b93b!important;animation:fx2Shine 2.8s ease-in-out infinite}' +
      '@keyframes fx2Shine{0%,100%{box-shadow:0 0 6px rgba(245,184,46,.45),inset 0 0 6px rgba(255,226,138,.35);border-color:#d99a1e}50%{box-shadow:0 0 20px rgba(255,205,64,.9),inset 0 0 12px rgba(255,236,170,.55);border-color:#ffe58a}}' +
      'html.fx2-gold .tab-btn.active,html.fx2-gold #fx2Send,html.fx2-gold #fabBtn{background:linear-gradient(110deg,#a16207,#f59e0b 35%,#fde68a 50%,#f59e0b 65%,#a16207)!important;background-size:220% 100%!important;color:#3b2300!important;animation:fx2Gold 3s linear infinite}' +
      'html.fx2-gold .tab-btn.active *{color:#3b2300!important}' +
      '@media(prefers-reduced-motion:reduce){html.fx2-gold *{animation:none!important}}' +
      '@media print{html.fx2-gold .card,html.fx2-gold .table-card{border:0!important;box-shadow:none!important}}';
    var G = 'html.fx2-gold ';
    var K = G + ':is(.card,.table-card,.pay-hero,.alert-card,.pin-card,#uiHero,#fx2Sky,#fx2Road,#fx2Nudge,.topbar,.tabs,.fx2-goldcard)';
    st.textContent += G + 'body{background:radial-gradient(circle at 15% 0%,#5a3d05 0,transparent 45%),radial-gradient(circle at 90% 60%,#4a3004 0,transparent 45%),#0b0803!important;background-attachment:fixed!important}' +
      G + '#fxBg{display:none!important}' +
      K + '{border:2px solid transparent!important;background:linear-gradient(145deg,#1c1406,#33240a 45%,#140e04) padding-box,linear-gradient(120deg,#8a5a0a,#fff1b0,#d99a1e,#fff6cc,#8a5a0a) border-box!important;background-size:100% 100%,300% 300%!important;color:#fdf0c4!important;animation:fx2Lux 4s linear infinite!important}' +
      '@keyframes fx2Lux{0%{background-position:0 0,0% 50%;box-shadow:0 0 8px rgba(245,190,60,.4)}50%{box-shadow:0 0 24px rgba(255,208,80,.8)}100%{background-position:0 0,300% 50%;box-shadow:0 0 8px rgba(245,190,60,.4)}}' +
      G + ':is(.kpi-val,.kpi-label,.kpi-unit,.kpi-badge,.fx2-title,h1,h2,h3){color:#ffd76a!important;-webkit-text-fill-color:#ffd76a!important;text-shadow:0 0 10px rgba(255,200,60,.45)}' +
      K + '{background:linear-gradient(115deg,transparent 40%,rgba(255,236,170,.22) 50%,transparent 60%) padding-box,linear-gradient(145deg,#1c1406,#3d2a0b 45%,#140e04) padding-box,linear-gradient(120deg,#8a5a0a,#fff1b0,#d99a1e,#fff6cc,#8a5a0a) border-box!important;background-size:250% 100%,100% 100%,300% 300%!important;animation:fx2Sweep 4.5s linear infinite!important}' +
      '@keyframes fx2Sweep{0%{background-position:150% 0,0 0,0% 50%;box-shadow:0 0 8px rgba(245,190,60,.4)}50%{box-shadow:0 0 24px rgba(255,208,80,.8),inset 0 1px 0 rgba(255,244,190,.5)}100%{background-position:-100% 0,0 0,300% 50%;box-shadow:0 0 8px rgba(245,190,60,.4)}}' +
      G + '.kpi-val{background:linear-gradient(180deg,#fff8d6,#ffd23f 50%,#b7791f)!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;filter:drop-shadow(0 2px 6px rgba(255,190,40,.55))}' +
      G + '.topbar :is(select,.icon-btn,.nav-btn,.btn-mini){border:1.5px solid #e8b339!important;color:#ffe9a3!important;box-shadow:0 0 8px rgba(245,190,60,.35)}' +
      G + '.tab-btn:not(.active){color:#e8c468!important}' +
      G + ':is(#fabBtn,#fx2Send){box-shadow:0 0 22px rgba(255,205,64,.85)!important}' +
      '.fx2-orb{display:none}' + G + '.fx2-orb{display:block;position:absolute;right:34px;top:50%;margin-top:-37px;width:74px;height:74px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fffbe0,#ffd23f 55%,#c98a10);box-shadow:0 0 30px 10px rgba(255,200,60,.55);pointer-events:none}' +
      G + '.fx2-orb.moon{background:radial-gradient(circle at 70% 30%,transparent 38%,#ffe58a 40%);box-shadow:none;filter:drop-shadow(0 0 12px #ffc83d)}' +
      G + '.fx2-goldcard::before,' + G + '.fx2-goldcard::after,' + G + '.fx2-goldcard>:empty:not(.fx2-orb){filter:sepia(1) saturate(3)}' +
      G + ':is(#smartPrintBtn,.uiPow,.table-card .btn,.fx-tools button){background:linear-gradient(110deg,#a16207,#f59e0b 40%,#fde68a 55%,#b7791f)!important;color:#2b1a00!important;border:1px solid #ffe58a!important}' +
      G + ':is(.logbook-footer,.sig-grid){background:#140e04!important}' +
      G + '.sig-card{background:#211705!important;border:1px solid #d99a1e!important;border-top:4px solid #f2b93b!important}' +
      G + '.sig-card h3{color:#ffd76a!important;-webkit-text-fill-color:#ffd76a!important;text-shadow:none!important}' +
      G + '.sig-card label{color:#fdf0c4!important}' +
      G + '.sig-card input{background:#3a2a0b!important;color:#fff6d5!important}' +
      G + '.sig-line{border-color:#d99a1e!important}' +
      G + '.grand-strip{background:linear-gradient(135deg,#5a3d05,#8a5a0a)!important;color:#fff6d5!important}' +
      G + '.grand-box{background:#fde68a!important;color:#2b1a00!important}' +
      'html.fx2-gold[data-theme="dark"]{--bg:#0b0803;--surface:#1c1406;--surface-soft:#2b1f08;--border:#7a5a17;--border-dark:#b7891f;--text:#fdf0c4;--text-muted:#d9c48a;--fx-card:#1c1406}' +
      G + 'body .app-shell :is(input,select,textarea){background-color:#2b1f08!important;color:#fff3c9!important;border-color:#9a741d!important}' +
      G + 'body :is(.btn:not(.btn-outline):not(.btn-danger),.btn-mini){background:linear-gradient(110deg,#a16207,#f59e0b 40%,#fde68a 55%,#b7791f)!important;color:#2b1a00!important;border:1px solid #ffe58a!important}' +
      G + 'body .btn-outline{border-color:#d99a1e!important;color:#ffe9a3!important}' +
      G + 'body [style*="#0c4a6e"]{color:#ffd76a!important}' +
      (function () {
        var D = 'html[data-theme="dark"]:not(.fx2-gold) ', B = D + 'body ';
        var light = ':is(.parts-builder,.sig-card,.logbook-footer,.sig-grid,.svc-box,.alert-row,.alert-danger,.table-toolbar,.app-shell [style*="background:#f"],.app-shell [style*="background:#e0"],.app-shell [style*="background:#ecf"])';
        var card = ':is(.card,.table-card,.pay-hero,.topbar,.tabs,.modal-box,.menu-sheet)';
        var A = 'linear-gradient(180deg,#e8fbff,#5fd4ee 45%,#1593b8)';
        return 'html[data-theme="dark"]:not(.fx2-gold){--bg:#08090b;--surface:#17191d;--surface-soft:#222529;--border:#3a3f47;--text:#f2f4f7;--text-muted:#9ba3af}' +
          D + 'body{background:radial-gradient(ellipse at 50% -10%,rgba(95,212,238,.22),transparent 55%),repeating-linear-gradient(45deg,rgba(255,255,255,.035) 0 2px,transparent 2px 6px),repeating-linear-gradient(-45deg,rgba(0,0,0,.5) 0 2px,transparent 2px 6px),#0b0c0f!important;background-attachment:fixed!important}' +
          D + '#fxBg{display:none}' + D + '.app-shell{position:relative;z-index:1}' +
          B + card + '{border:1px solid #05060a!important;background:repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px),linear-gradient(165deg,#2b2f36,#191b20 38%,#101114)!important;box-shadow:0 0 0 1px rgba(160,175,190,.28),inset 0 2px 1px rgba(255,255,255,.14),inset 0 -3px 6px rgba(0,0,0,.6),0 16px 30px rgba(0,0,0,.75)!important}' +
          B + ':is(h1,h2,h3,h4,.fx2-title){color:#f9fafb!important;text-shadow:0 0 12px rgba(129,140,248,.6)}' +
          B + '.kpi-val{background:' + A + '!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;filter:drop-shadow(0 2px 8px rgba(129,140,248,.5))}' +
          B + ':is(input,select,textarea){background-color:#15161a!important;border:1px solid #4b505c!important;box-shadow:inset 0 2px 6px rgba(0,0,0,.5)}' +
          B + ':is(input,select,textarea):focus{border-color:#22d3ee!important;box-shadow:0 0 12px rgba(34,211,238,.55)!important}' +
          B + ':is(.btn:not(.btn-outline):not(.btn-danger),.btn-mini,#fx2Send,#fabBtn){background:' + A + '!important;color:#0b0c0e!important;border:0!important;box-shadow:0 6px 18px rgba(129,140,248,.45)!important}' +
          B + light + '{background:#23252c!important;color:#f3f4f6!important;border-color:#565c6b!important}' +
          B + light + ' :is(h3,h4,label,strong,span,b,div){color:#f3f4f6!important}' +
          B + '.parts-builder>:first-child,' + B + '.sig-card h3,' + B + '[style*="#0c4a6e"],' + B + '[style*="#92400e"],' + B + '[style*="#9a3412"]{color:#67e8f9!important}' +
          B + '.tab-btn.active{background:' + A + '!important;color:#0b0c0e!important;box-shadow:0 0 20px rgba(129,140,248,.8)!important}' +
          B + '.tab-btn.active *{color:#0b0c0e!important}' +
          B + ':is(.grand-box,.lock-badge),' + B + '.grand-box *{background:#e6fbff!important;color:#07222b!important;-webkit-text-fill-color:#07222b!important;text-shadow:none!important}';
      })() +
      G + 'body .parts-builder{background:#241905!important;border-color:#d99a1e!important}' +
      G + 'body .parts-builder :is(h3,h4,label,strong,span,div){color:#ffe9a3!important}' +
      '#fx2Spark{position:fixed;inset:0;pointer-events:none;z-index:9998;overflow:hidden;display:none}' + G + '#fx2Spark{display:block}' +
      '#fx2Spark i{position:absolute;font-style:normal;color:#ffe58a;text-shadow:0 0 8px #ffc83d;opacity:0;animation:fx2Glint 3.2s ease-in-out infinite}' +
      '@keyframes fx2Glint{50%{opacity:.65;transform:scale(1.4) rotate(45deg)}}' +
      '@media(prefers-reduced-motion:reduce){#fx2Spark{display:none!important}}@media print{#fx2Spark{display:none!important}}';
    document.head.appendChild(st);
    var spark = document.createElement('div'); spark.id = 'fx2Spark';
    for (var n = 0, h = ''; n < 9; n++) h += '<i style="left:' + Math.random() * 96 + '%;top:' + Math.random() * 96 + '%;font-size:' + (6 + Math.random() * 5) + 'px;animation-delay:' + Math.random() * 3 + 's">✦</i>';
    spark.innerHTML = h; document.body.appendChild(spark);
    var root = document.documentElement, on = false, b = document.createElement('button');
    try { on = localStorage.getItem('fx2_gold') === '1'; } catch (e) {}
    b.type = 'button'; b.id = 'fx2GoldBtn'; b.className = 'menu-item';
    function paint() {
      root.classList.toggle('fx2-gold', on);
      if (on) root.setAttribute('data-theme', 'dark');
      else {
        var saved = null; try { saved = localStorage.getItem('fws_theme'); } catch (e) {}
        root.setAttribute('data-theme', saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
      }
      b.textContent = '✨ ' + (on ? T('ወደ ዋናው ገጽ ተመለስ', 'Back to normal') : T('ወርቃማ ሞድ', 'Gold mode'));
    }
    b.onclick = function () { on = !on; if (on && window.fxCelebrate) setTimeout(window.fxCelebrate, 250); try { localStorage.setItem('fx2_gold', on ? '1' : '0'); } catch (e) {} paint(); var c = $('#menuCloseBtn'); if (c) c.click(); };
    paint();
    new MutationObserver(function () { if (on && root.getAttribute('data-theme') !== 'dark') root.setAttribute('data-theme', 'dark'); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    var theme = $('#themeBtn'); if (theme) theme.after(b);
  }

  /* የላይኛው የቀን ካርድ (ክብ "ቀናት" ያለው) ወርቅ እንዲሆን ምልክት ማድረግ */
  function markHero() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue.trim(), date = t === 'ቀናት' || t === 'days', arch = t.indexOf('ማህደር') > -1 || /archive/i.test(t);
      if (!date && !arch) continue;
      for (var e = n.parentElement; e && e !== document.body; e = e.parentElement) {
        if (date && e.offsetWidth < 200 && e.querySelector('svg,canvas')) e.style.visibility = 'hidden';
        if (e.offsetWidth > 250 && getComputedStyle(e).backgroundImage.indexOf('gradient') > -1 && !/^tab-/.test(e.id)) {
          e.classList.add('fx2-goldcard');
          if (date && !e.querySelector('.fx2-orb')) {
            if (getComputedStyle(e).position === 'static') e.style.position = 'relative';
            var h = new Date().getHours(), o = document.createElement('span'); o.className = 'fx2-orb' + (h >= 18 || h < 6 ? ' moon' : ''); e.appendChild(o);
          }
          break;
        }
      }
    }
  }

  /* ================= 11. ሙሉ እንግሊዝኛ (ui.js ያልተረጎማቸው) ================= */
  function english() {
    if (!EN) return;
    var D = {}, months = 'መስከረም=Meskerem|ጥቅምት=Tikimt|ኅዳር=Hidar|ታኅሣሥ=Tahsas|ጥር=Tir|የካቲት=Yekatit|መጋቢት=Megabit|ሚያዝያ=Miyazya|ግንቦት=Ginbot|ሰኔ=Sene|ሐምሌ=Hamle|ነሐሴ=Nehase|ጳጉሜ=Pagume|ሰኞ=Monday|ማክሰኞ=Tuesday|ረቡዕ=Wednesday|ሐሙስ=Thursday|አርብ=Friday|ቅዳሜ=Saturday|እሁድ=Sunday';
    (months + '|እንደምን አደሩ=Good morning|እንደምን ዋሉ=Good day|እንደምን አመሹ=Good evening|የወሩ ጉዞ ማህደር=Monthly trip archive|ቀናት ተመዝግበዋል=days recorded|ለማየት ይንኩ=tap to view|ቀናት=days|ኢሜይል=Email|የይለፍ ቃል=Password|ግባ=Sign in|ውጣ=Sign out|እየገባ...=Signing in...|የይለፍ ቃሉ ትክክል አይደለም=Wrong password|ኢሜይሉ ትክክል አይደለም=Invalid email|ኢንተርኔት ያስፈልጋል=Internet required|ኢንተርኔት የለም=No internet|ፌርዌይ ስኩል ተቆልፏል=Fairway School is locked|PIN ረሳሁ?=Forgot PIN?|ብዛት=Qty|ዋጋ=Price|አስቀምጥ=Save|ምረጥ=Select|ተመርጧል=Selected|ተመለስ=Back|ተሰርዟል=Deleted|ተቀምጧል ✓=Saved ✓|ልዩ ትእዛዝ=Special trip|ልዩ ትእዛዝ የለም=No special trip|መነሻ ሰዓት=Start time|መጨረሻ ሰዓት=End time|መነሻ ኪ.ሜ=Start km|መጨረሻ ኪ.ሜ=End km|ዕረፍት=Rest day|በዓል=Holiday|ትምህርት ዝግ ነው=School closed|መኪናው ጥገና ላይ=Vehicle in repair|ዛሬ አልተንቀሳቀስኩም=Did not drive today|ፊርማ፦=Signature:|ሙሉ ስም፦=Full name:|የወሩን መረጃ ያዘጋጀው አሽከርካሪ ማረጋገጫ=Prepared by (driver)|የወሩን መረጃ ያረጋገጠው ስኩል ዲን / ኃላፊ=Verified by (school dean / head)|የወሩ ጠቅላላ የኪሎሜትር ድምር፦=Month total distance:|▦ ሠንጠረዥ አሳይ=▦ Show table|▤ ካርድ አሳይ=▤ Show cards|↕ ሁሉንም ዘርጋ / ሰብስብ=↕ Expand / collapse all|ባዶ ልዩ ትእዛዝን በራሱ «የለም» በል=Mark empty special trips as none|የወሩ ጉዞ=Month journey|ቀን ተሞልቷል=days filled|በዚህ ወር የነዳጅ መዝገብ የለም።=No fuel records this month.|በዚህ ወር የጥገና መዝገብ የለም።=No service records this month.|ምንም የክፍያ መረጃ አልተገኘም።=No payments found.|ማስታወሻ / የጋራዥ ስም=Note / garage name|ማስታወሻዎን እዚህ ይጻፉ...=Write your notes here...|ቀን (ታኅሣሥ 5)=Date (Tahsas 5)|ፈልግ (ኮድ / ደረሰኝ)...=Search (code / receipt)...|ቀን ይቀራል=days left|ኪ.ሜ ይቀራል=km left|ቦሎ=Bolo (inspection)|ኢንሹራንስ=Insurance|ወሩ ተቆልፏል!=Month is locked!|ወሩ ተቆልፏል=Month locked|ወሩ ተከፍቷል=Month unlocked|የዛሬ ጉዞ=Today’s trip|ዋና አሽከርካሪ=Main driver|ኃላፊ=Head')
      .split('|').forEach(function (p) { var i = p.indexOf('='); D[p.slice(0, i)] = p.slice(i + 1); });
    '(መነሻ/መድረሻ)=(Start/Destination)|) ያነሰ ነው=) is lower than|+ አዲስ ተሽከርካሪ ጨምር=+ Add new vehicle|0 ደረሰኝ=0 receipts|1. የወር መዝገብ PDF (1–15 እና 16–30)=1. Month log PDF (1–15 and 16–30)|2. የነዳጅ ወርሃዊ PDF=2. Monthly fuel PDF|3. የጥገናና ሰርቪስ ዕቃዎች PDF=3. Maintenance & parts PDF|30 ቀን=30 days|4-ዲጂት PIN ተቀምጧል=4-digit PIN saved|4. ጠቅላላ ወርሃዊ ሪፖርት PDF=4. Full monthly report PDF|CSV ፋይል ወርዷል=CSV file downloaded|JSON ማንበብ አልተቻለም=Could not read JSON|Online ብቻ=Online only|PIN ቁልፍ ጠፍቷል=PIN lock is off|PIN ተሰርዟል። ከምናሌ አዲስ PIN ያስቀምጡ።=PIN removed. Set a new PIN from the menu.|PIN ን ለመሰረዝ የክላውድ መለያዎን ኢሜይልና የይለፍ ቃል ያስገቡ።=Enter your cloud account email and password to remove the PIN.|PIN አስቀምጥ / ቀይር=Set / change PIN|PIN አጥፋ=Turn off PIN|Smart Print Selector — ሪፖርት ይምረጡ=Smart Print Selector — choose a report|ሁሉም ቅዳሜ/እሁድ ዕረፍት=All Sat/Sun rest|ለተመረጠው ተሽከርካሪ የተመዘገቡ ወራት ንጽጽር።=Comparison of recorded months for the selected vehicle.|ለዚህ ተሽከርካሪና ወር በራሱ ይቀመጣል፤ በጠቅላላ ሪፖርት PDF ውስጥ ይካተታል።=Saved automatically for this vehicle and month; included in the full report PDF.|ሊትርና ዋጋ ያስገቡ=Enter litres and price|ላክ (Share)=Share|ሌላ…=Other…|ሎግቡክ + ነዳጅ + ጥገና + ማስታወሻ በአንድ ላይ።=Logbook + fuel + service + notes together.|መረጃ መመለስ=Restore data|መረጃ የለም=No data|መረጃው በስኬት ተመልሷል=Data restored successfully|መረጃዎን ለመጠበቅ PIN ያስቀምጡ፣ ይቀይሩ ወይም ያጥፉ።=Set, change or remove a PIN to protect your data.|መስመር=Line|መስከረም=Meskerem|መተግበሪያው ተከፍቷል=App unlocked|መተግበሪያው ተጭኗል=App installed|መተግበሪያው አስቀድሞ ተጭኗል=App is already installed|መተግበሪያውን ለመክፈት ባለ 4-ዲጂት PIN ያስገቡ=Enter your 4-digit PIN to open the app|መነሻ ቦታ →=From →|መነሻ ኪ.ሜ ከቀደመው ቀን መጨረሻ ያነሰ ነው (በብርቱካናማ ምልክት)። ያረጋግጡ።=Start km is lower than the previous day’s end (marked orange). Please check.|መዝገቦች ይመለሳሉ። በስልክዎ ላይ ያሉ ተመሳሳይ መዝገቦች ይተካሉ። PIN አይቀየርም። ይቀጥሉ?= records will be restored. Matching records on your phone will be replaced. PIN will not change. Continue?|መዳረሻ/መመለሻ=Destination/return|መጀመሪያ 4-ዲጂት PIN ያስቀምጡ=Set a 4-digit PIN first|መጀመሪያ ኢሜይልዎን ያስገቡ=Enter your email first|መጨረሻ ከመነሻ ያንሳል!=End is less than start!|ሙሉ Backup ወርዷል=Full backup downloaded|ማሳሰቢያ፦ በቀን=Note: on date|ማስጠንቀቂያ፦ ይህ የደረሰኝ ቁጥር ቀደም ብሎ ተመዝግቧል!=Warning: this receipt number is already recorded!|ማከማቻው ሞልቷል!=Storage is full!|ማጠቃለያው ኮፒ ተደርጓል=Summary copied|ምክንያቱን ጻፍ=Write the reason|ምክንያት=Reason|ስህተት!=Error!|ቀን በላይ Backup አላደረጉም። ስልክ ቢጠፋ ወይም ቢጸዳ መረጃዎ ይጠፋል።= days without a backup. If the phone is lost or wiped, your data will be gone.|በ Chrome ምናሌ (⋮) «Add to Home screen» → «Install» ይጫኑ=In Chrome menu (⋮) tap «Add to Home screen» → «Install»|ቢያንስ አንድ ነገር ይሙሉ=Fill at least one field|ባለ 4-ዲጂት PIN ቁልፍ ቅንብር=4-digit PIN setup|ብር)=birr)|ብር=birr|ብዙ ሙከራ ተደርጓል፤ ትንሽ ቆይተው ይሞክሩ=Too many attempts; try again later|ተሽከርካሪ ተቀይሯል=Vehicle changed|ተሽከርካሪ አስተዳድር=Manage vehicles|ታርጋ ቁጥር (3-B54321)=Plate number (3-B54321)|ታርጋ፦=Plate:|ታኅሣሥ 2019=Tahsas 2019|ትእዛዝ ጻፍ=Write order|ትክክለኛ የፌርዌይ Backup አይደለም=Not a valid Fairway backup|ኃላፊ ስም=Head’s name|ነዳጅ፦=Fuel:|አሁኑኑ ቆልፍ=Lock now|አልተሳካም=Failed|አልገባም=Not entered|አማካይ ዋጋ፦=Average price:|አረጋግጥና PIN ሰርዝ=Verify and remove PIN|አሽከርካሪ፦=Driver:|አዎ፣ መልስ=Yes, restore|አዎ፣ ሰርዝ=Yes, delete|አዲስ 4-ዲጂት PIN (ለምሳሌ 1234)=New 4-digit PIN (e.g. 1234)|አዲስ ስሪት ተገኝቷል። እየተዘመነ ነው...=New version found. Updating...|አዲስ ተሽከርካሪ ተጨምሯል=New vehicle added|አዲስ ተሽከርካሪ ይጨምሩ ወይም ቀድሞ ያለውን ይምረጡ።=Add a new vehicle or choose an existing one.|አጠቃላይ ኪ.ሜ (ሁሉም ወራት)=Total km (all months)|ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም=Wrong email or password|ኢንተርኔት የለም፤ ስልክ ላይ ይቀመጣል=No internet; saved on phone|ኢንተርኔት ያስፈልጋል። ከተገናኙ በኋላ እንደገና ይሞክሩ።=Internet required. Connect and try again.|እሁድ በተለየ ቀለም፣ ድምርና ፊርማ።=Sunday in its own colour, totals and signature.|እስካሁን Backup አላደረጉም። ስልክ ቢጠፋ ወይም ቢጸዳ መረጃዎ ይጠፋል።=You have not backed up yet. If the phone is lost or wiped, your data will be gone.|እባክዎ ትክክለኛ 4 አኃዝ ቁጥር ያስገቡ=Enter a valid 4-digit number|እንቅስቃሴ የለም=No activity|እያረጋገጠ...=Verifying...|ከመለያዎ ይውጡ? ዳታው ስልኩ ላይ ይቆያል።=Sign out of your account? Data stays on the phone.|ከትናንት መጨረሻ ኪ.ሜ (=Less than yesterday’s end km (|ከፋይሉ=From file|ኪ.ሜ አልፏል=km overdue|ኪ.ሜ ጻፍ=Enter km|ኪ.ሜ=km|ክፍያ ሰርዝ=Delete payment|ክፍያው ተመዝግቧል=Payment recorded|ኮድ፣ መጠንና ደረሰኝ ያስገቡ=Enter code, amount and receipt|ኮፒ ማድረግ አልተቻለም=Could not copy|ኮፒ አድርግ (Copy)=Copy|ውስጥ ያሉትን የሎግቡክ መረጃዎች በሙሉ ማጽዳት ይፈልጋሉ?=Do you want to clear all logbook data in |ዓ.ም (ከ=E.C. (from|ዓ.ም=E.C.|የልዩ ትእዛዝ ኪ.ሜ=Special trip km|የመቀየሪያ ሊንክ ወደ ኢሜይልዎ ተልኳል=A reset link was sent to your email|የሚቀረውን ኪ.ሜ ራሱ ያሰላል፤ ሰርቪስ ሲደርስ ማስጠንቀቂያ ያሳያል።=Calculates remaining km and warns when service is due.|የሚታተመውን PDF ይምረጡ።=Choose the PDF to print.|የተማሪ/ባስ ክፍያ እና ደረሰኝ ማረጋገጫ=Student/bus payments and receipt check|የተሳሳተ PIN! እባክዎ እንደገና ይሞክሩ።=Wrong PIN! Try again.|የተሽከርካሪዎች መቀያየሪያና አስተዳደር=Switch and manage vehicles|የተደገመ Transaction ID ሲያስገቡ ራሱ ያስጠነቅቃል።=Warns you about a duplicate Transaction ID.|የተደገመ ደረሰኝ ቁጥር!=Duplicate receipt number!|የትናንት መጨረሻ ኪ.ሜ ለዛሬ መነሻ ኪ.ሜ በራሱ ይሞላል=Yesterday’s end km fills today’s start km|የኃላፊው ሙሉ ስም=Head’s full name|የነዳጅ መዝገብ ሰርዝ=Delete fuel record|የነዳጅ መዝገብ ተቀምጧል=Fuel record saved|የነዳጅ ወርሃዊ ሪፖርት (Fuel Report)=Monthly fuel report|የአሽከርካሪና ታርጋ ዝርዝር ▴=Driver & plate ▴|የአሽከርካሪው ሙሉ ስም=Driver’s full name|የወሩ መረጃ ጸድቷል=Month data cleared|የወሩ ማጠቃለያ —=Month summary —|የወሩ ጠቅላላ ኪ.ሜ ድምር፦=Month total km:|የወሩ ፍጆታ (KM / L)=Month economy (km/L)|የወሩን መረጃ ማጽዳት=Clear month data|የወሩን ማጠቃለያ ኮፒ ያድርጉ ወይም በቀጥታ ያጋሩ።=Copy the month summary or share it directly.|የወራት ኪሎሜትር ንጽጽር ግራፍ=Monthly kilometres chart|የዕቃዎች ዝርዝር፣ የጋራዥ ወጪና ድምር።=Parts list, garage cost and total.|የዕቃዎች ድምር፦=Parts total:|የጉዞ=Trip|የጋራዥ/ሠራተኛ፦=Garage/labour:|የጥገና መዝገብ ሰርዝ=Delete service record|የጥገና መዝገብ ተቀምጧል=Service record saved|የጥገናና የሰርቪስ ዕቃዎች ሪፖርት=Maintenance & parts report|ያዘዘው=Ordered by|ይህ ኢሜይል አልተመዘገበም=This email is not registered|ይህ ኢሜይል ከገባው መለያ ጋር አይመሳሰልም=This email does not match the signed-in account|ይህን የነዳጅ መዝገብ መሰረዝ ይፈልጋሉ? ከተሰረዘ መመለስ አይቻልም።=Delete this fuel record? This cannot be undone.|ይህን የክፍያ መዝገብ መሰረዝ ይፈልጋሉ? ከተሰረዘ መመለስ አይቻልም።=Delete this payment record? This cannot be undone.|ይህን የጥገና መዝገብ መሰረዝ ይፈልጋሉ? ከተሰረዘ መመለስ አይቻልም።=Delete this service record? This cannot be undone.|ጉዞ=Trip|ጊዜው አልፏል!=Expired!|ግራፍ ለማሳየት የኪሎሜትር ንባቦችን ያስገቡ።=Enter km readings to show the chart.|ጠቅላላ ሊትር፣ አማካይ ዋጋ፣ KM/L እና ጠቅላላ ብር።=Total litres, average price, km/L and total birr.|ጠቅላላ ሊትር፦=Total litres:|ጠቅላላ ብር፦=Total birr:|ጠቅላላ ነዳጅና ጥገና=Total fuel & service|ጠቅላላ ኪ.ሜ፦=Total km:|ጠቅላላ ክፍያ (ገቢ)=Total payments (income)|ጠቅላላ ክፍያ (ገቢ)፦=Total payments (income):|ጠቅላላ ጥገና፦=Total maintenance:|ጥገናና ሰርቪስ፦=Maintenance & service:|ፈጣን ማጋራት (Telegram / WhatsApp)=Quick share (Telegram / WhatsApp)|ፊርማ፦ ______________ &nbsp; ቀን፦ __________=Signature: ______________ &nbsp; Date: __________|ፌርዌይ ስኩል (Fairway School)=Fairway School|ፌርዌይ ስኩል - የተሽከርካሪ እንቅስቃሴ መመዝገቢያ v32=Fairway School - Vehicle movement log|ፌርዌይ ስኩል · FAIRWAY SCHOOL=Fairway School|ፌርዌይ ስኩል ማጠቃለያ=Fairway School summary|ፌርዌይ ስኩል — የወር መዝገብ=Fairway School — Monthly log|ፍጆታ (KM/L)፦=Economy (km/L):|ፍጆታ፦=Economy:|☁️ ተገናኝቷል=☁️ Connected|☁️ አዲስ መረጃ መጣ፤ እየተዘመነ ነው...=☁️ New data; updating...|☁️ እያስቀመጠ...=☁️ Saving...|☁️ እያገናኘ...=☁️ Connecting...|☁️ ኦንላይን ተቀምጧል=☁️ Saved online|⚠️ አልተቀመጠም:=⚠️ Not saved:|⚠️ አልተገናኘም:=⚠️ Not connected:|⛽ የነዳጅ ወጪ (ብር)=⛽ Fuel cost (birr)|⭐ ልዩ ትእዛዝ=⭐ Special trip|🌅 ጠዋት=🌅 Morning|🌆 ማታ=🌆 Evening|📈 ፍጆታ (ኪ.ሜ / ሊትር)=📈 Economy (km / litre)|📏 የወሩ ኪሎ ሜትር=📏 Month kilometres|ቀን (ታኅሣሥ 5)=Date (e.g. Tahsas 5)|ጠቅላላ፦=Total:|ብር=birr|ኪ.ሜ=km|የወራት ኪሎሜትር ንጽጽር ግራፍ=Monthly kilometres chart|ለተመረጠው ተሽከርካሪ የተመዘገቡ ወራት ንጽጽር።=Comparison of recorded months for the selected vehicle.|አጠቃላይ ኪ.ሜ (ሁሉም ወራት)=Total km (all months)|የልዩ ትእዛዝ ኪ.ሜ=Special trip km|ጠቅላላ ነዳጅና ጥገና=Total fuel & service|የወሩ ፍጆታ (KM / L)=Month economy (km/L)|ጠቅላላ ክፍያ (ገቢ)=Total payments (income)|በዚህ ወር የነዳጅ መዝገብ የለም።=No fuel records this month.|በዚህ ወር የጥገና መዝገብ የለም።=No service records this month.|ግራፍ ለማሳየት የኪሎሜትር ንባቦችን ያስገቡ።=Enter km readings to show the chart.|የወሩ ማስታወሻ=Month notes|ተሽከርካሪ ጨምር=Add vehicle|ተሽከርካሪ አስተዳድር=Manage vehicles|ዕረፍት=Rest day|በዓል=Holiday|እንቅስቃሴ የለም=No activity|ትምህርት ዝግ ነው=School closed|መኪናው ጥገና ላይ=Vehicle in repair|ሌላ…=Other…|ልዩ ትእዛዝ የለም=No special trip|ዛሬ አልተንቀሳቀስኩም=Did not move today|ኪ.ሜ ጻፍ=Enter km|ትእዛዝ ጻፍ=Write order|ሁሉም ቅዳሜ/እሁድ ዕረፍት=All Sat/Sun rest|ሰኞ=Monday|ማክሰኞ=Tuesday|ረቡዕ=Wednesday|ሐሙስ=Thursday|አርብ=Friday|ቅዳሜ=Saturday|ዋጋ=Price|አስቀምጥ=Save|ሰርዝ=Delete|ቀን አልገባም=No date set|ክፍያ መዝግብ=Add payment|በራሱ ተቀምጧል=Saved|ተቀምጧል=Saved|ተሰርዟል=Deleted|ወሩ ተቆልፏል!=Month is locked!|የአሽከርካሪ ስም=Driver name|ስኩል ዲን / ኃላፊ=School dean / head|የአሽከርካሪ ፊርማ=Driver signature|የዲን ፊርማ=Dean signature|የነዳጅ መዝገብ ተቀምጧል=Fuel record saved|አዲስ ስሪት ተገኝቷል። መተግበሪያውን ዝጉና እንደገና ይክፈቱ።=A new version is available. Close and reopen the app.|ማከማቻው ሞልቷል!=Storage is full!|ፊርማ=Signature|የተሽከርካሪ ዝርዝር=Vehicle list|የዕቃ ስም=Part name|ለምን?=Why?'.split('|').forEach(function (p) { var i = p.indexOf('='); if (!D[p.slice(0, i)]) D[p.slice(0, i)] = p.slice(i + 1); });
    var parts0 = months.split('|').map(function (p) { return p.split('=')[0]; }).concat(['ቀናት ተመዝግበዋል', 'ለማየት ይንኩ', 'እንደምን አደሩ', 'እንደምን ዋሉ', 'እንደምን አመሹ']);
    var parts = parts0.concat(Object.keys(D).filter(function (k) { return k.length >= 5 || /፦$/.test(k); })).sort(function (a, b) { return b.length - a.length; });
    function one(n) {
      var p = n.parentElement, k = n.nodeValue.trim(); if (!k || !p || /SCRIPT|STYLE|TEXTAREA/.test(p.tagName) || !/[\u1200-\u137f]/.test(k)) return;
      var v = D[k] ? n.nodeValue.replace(k, D[k]) : parts.reduce(function (x, w) { return x.split(w).join(D[w]); }, n.nodeValue);
      if (v === n.nodeValue) return;
      if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.value);
      n.nodeValue = v;
    }
    function tr(root) {
      if (root.nodeType === 3) return one(root);
      if (!root.querySelectorAll) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) one(n);
      root.querySelectorAll('[placeholder]').forEach(function (e) { if (D[e.placeholder]) e.placeholder = D[e.placeholder]; });
    }
    tr(document.body);
    new MutationObserver(function (l) { l.forEach(function (m) { if (m.type === 'characterData') tr(m.target); else m.addedNodes.forEach(tr); }); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ================= 12. እንደ ትናንት ሙላ (ሰዓቶች ብቻ) ================= */
  var TIMES = ['mStartTime', 'mEndTime', 'eStartTime', 'eEndTime'];
  function fillLikeLast() {
    var t = todayEth(), s = selected();
    if (s.y !== t.y || s.m !== t.m) return say(T('ይህ የአሁኑ ወር አይደለም', 'This is not the current month'));
    var rows = jget(P() + 'log_' + s.y + '_' + pad(s.m), {}), src = null;
    for (var d = t.d - 1; d > 0 && !src; d--) if (rows[d] && TIMES.some(function (k) { return rows[d][k]; })) src = rows[d];
    if (!src) return say(T('ቀደም ያለ ሰዓት አልተገኘም', 'No earlier times found'));
    var n = 0;
    TIMES.forEach(function (k) {
      var i = document.querySelector('#logTableBody input[data-day="' + t.d + '"][data-field="' + k + '"]');
      if (!i || i.disabled || i.value || !src[k]) return;
      i.value = src[k]; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); n++;
    });
    say(n ? T('የዛሬ ሰዓቶች ተሞሉ፤ ኪ.ሜውን ያስገቡ', 'Times filled; now enter km') : T('ምንም አልተሞላም (ቀድሞ ተሞልቷል ወይም ወሩ ተቆልፏል)', 'Nothing filled (already filled or locked)'));
  }

  /* ================= 13. በጣት መፈረም ================= */
  var sigCache = {};
  function sigKey(i) { var s = selected(); return P() + 'sign_' + s.y + '_' + s.m + '_' + i; }
  function sigImg(i) {
    var k = sigKey(i), v = null; try { v = localStorage.getItem(k); } catch (e) {}
    if (!v) return null;
    if (!sigCache[k] || sigCache[k].src !== v) { sigCache[k] = new Image(); sigCache[k].src = v; }
    return sigCache[k];
  }
  function showSigs() {
    document.querySelectorAll('.sig-card').forEach(function (card, i) {
      var line = card.querySelector('.sig-line'); if (!line) return;
      var img = sigImg(i), old = line.querySelector('img');
      if (old) old.remove();
      line.style.height = '56px';
      if (img) { var c = new Image(); c.src = img.src; c.style.cssText = 'height:52px;max-width:100%;background:#fff;border-radius:6px'; line.appendChild(c); }
      line.onclick = function () { pad2(i); };
      line.title = T('ለመፈረም ይንኩ', 'Tap to sign');
      if (!img) line.setAttribute('data-hint', '1');
      if (!card.querySelector('.fx2-sign')) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-outline fx2-sign';
        b.textContent = '✍️ ' + T('ፈርም', 'Sign'); b.onclick = function () { pad2(i); }; card.appendChild(b);
      }
    });
  }
  function pad2(i) {
    var m = document.createElement('div'); m.className = 'modal-backdrop open';
    m.innerHTML = '<div class="modal-box" style="width:92%;max-width:420px"><p>' + T('በጣትዎ ይፈርሙ', 'Sign with your finger') + '</p>' +
      '<canvas width="600" height="240" style="width:100%;background:#fff;border:2px dashed #64748b;border-radius:10px;touch-action:none"></canvas>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="btn">' + T('አስቀምጥ', 'Save') + '</button><button type="button" class="btn btn-outline">' + T('አጽዳ', 'Clear') + '</button><button type="button" class="btn btn-outline">' + T('ዝጋ', 'Close') + '</button></div></div>';
    document.body.appendChild(m);
    var c = m.querySelector('canvas'), g = c.getContext('2d'), down = false, used = false, btn = m.querySelectorAll('button');
    g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = '#0b1a5e';
    function at(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 600 / r.width, (e.clientY - r.top) * 240 / r.height]; }
    c.onpointerdown = function (e) { down = true; var p = at(e); g.beginPath(); g.moveTo(p[0], p[1]); c.setPointerCapture(e.pointerId); };
    c.onpointermove = function (e) { if (!down) return; var p = at(e); g.lineTo(p[0], p[1]); g.stroke(); used = true; };
    c.onpointerup = c.onpointercancel = function () { down = false; };
    function done() { m.remove(); showSigs(); }
    btn[0].onclick = function () { if (!used) return done(); try { localStorage.setItem(sigKey(i), c.toDataURL('image/png')); } catch (e) { say(T('ማስቀመጥ አልተቻለም', 'Could not save')); } done(); };
    btn[1].onclick = function () { g.clearRect(0, 0, 600, 240); used = false; try { localStorage.removeItem(sigKey(i)); } catch (e) {} };
    btn[2].onclick = done;
  }
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('.pr-sigs').forEach(function (box) {
      box.querySelectorAll('.pr-sig').forEach(function (el, i) {
        var img = sigImg(i); if (!img || el.querySelector('img')) return;
        var line = el.lastElementChild; if (!line) return; line.style.position = 'relative';
        var c = new Image(); c.src = img.src; c.style.cssText = 'position:absolute;left:9mm;bottom:0;height:7mm;width:auto;max-width:26mm;object-fit:contain;pointer-events:none'; line.appendChild(c);
      });
    });
  });

  /* ================= 14. የወር መጨረሻ ማስታወሻ + ቁልፍ ================= */
  function addTools() {
    var send = $('#fx2Send'); if (!send) return;
    if (!$('#fx2Same')) {
      var b = document.createElement('button'); b.type = 'button'; b.id = 'fx2Same'; b.className = 'btn btn-outline';
      b.style.cssText = 'width:100%;margin:8px 0'; b.textContent = '🕘 ' + T('እንደ ትናንት ሙላ (ሰዓት)', 'Fill times like last day');
      b.onclick = fillLikeLast; send.before(b);
    }
    var t = todayEth(), el = $('#fx2End'), st = monthStats(t.y, t.m), end = t.m <= 12 && t.d >= 28;
    if (!end) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'fx2End'; el.className = 'card'; el.style.cssText = 'padding:12px;margin:8px 0;font-weight:700;cursor:pointer'; send.before(el); }
    var empty = st.per.slice(0, t.d).filter(function (k) { return !k; }).length;
    var msg = '📅 ' + T('ወሩ ሊያልቅ ነው። ኪ.ሜ የሌላቸው ቀናት፦ ', 'Month is ending. Days without km: ') + empty + T('። ሞልተው ፈርመው PDF ይላኩ (ለመላክ ይንኩ)', '. Fill, sign and send the PDF (tap to send)');
    if (el.textContent !== msg) el.textContent = msg;
    el.onclick = report;
  }

  /* ================= 15. ከሙሌት እስከ ሙሌት ================= */
  function odometer() {
    var max = 0, pre = P() + 'log_';
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i); if (!key || key.indexOf(pre) !== 0) continue;
      var rows = jget(key, {});
      Object.keys(rows).forEach(function (d) {
        ['mStartKm', 'mEndKm', 'eStartKm', 'eEndKm', 'sStartKm', 'sEndKm'].forEach(function (n) { var v = parseFloat(rows[d] && rows[d][n]); if (v > max) max = v; });
      });
    }
    return max;
  }
  function fillHistory() {
    var btn = document.querySelector('#fuelForm'); if (!btn || !window.fwsFills) return;
    var s = selected(), a = window.fwsFills(jget(P() + 'fuel', []), s.y, s.m), el = $('#fx2Fills');
    if (!el) { el = document.createElement('div'); el.id = 'fx2Fills'; el.style.cssText = 'margin:8px 0;padding:10px 12px;border:1px solid rgba(148,163,184,.4);border-radius:12px;font-size:.85rem;font-weight:600'; btn.before(el); }
    var rows = [];
    for (var i = a.length - 1; i >= 1; i--) rows.push(a[i - 1].date + ' → ' + a[i].date + '፦ ' + Math.round(a[i].k - a[i - 1].k) + T(' ኪ.ሜ፣ ተቀዳ ', ' km, filled ') + a[i].l + T(' ሊ = ', ' L = ') + ((a[i].k - a[i - 1].k) / a[i].l).toFixed(2) + T(' ኪ.ሜ/ሊ', ' km/L'));
    var head = '⛽ ' + T('ከሙሌት እስከ ሙሌት', 'Fill to fill');
    // የቀጥታ ቆጠራ፦ ከመጨረሻው ሙሌት ንባብ እስከ መዝገቡ ከፍተኛ ንባብ
    var t = todayEth(), all = window.fwsFills(jget(P() + 'fuel', []), t.y, t.m), last = all[all.length - 1], live = '';
    if (last) {
      var now = odometer(), km = Math.max(0, Math.round(now - last.k));
      live = '\n' + T('ከ', 'Since ') + last.date + T(' ቅጅ ጀምሮ፦ ', ' fill: ') + km + T(' ኪ.ሜ ተነድቷል ÷ ', ' km ÷ ') + last.l + T(' ሊ = ', ' L = ') + (km / last.l).toFixed(2) + T(' ኪ.ሜ/ሊ (እስካሁን)', ' km/L (so far)');
    }
    el.textContent = head + live + '\n' + (rows.length ? rows.join('\n') : T('ቀጣዩ ሙሌት ሲመዘገብ ይሰላል', 'Calculated after the next fill'));
    el.style.whiteSpace = 'pre-line'; el.style.maxHeight = '220px'; el.style.overflowY = 'auto';
  }

  /* ================= መጀመር ================= */
  var timer;
  function refresh() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      try { addRoad(); addNudge(); addSend(); markHero(); addTools(); showSigs(); fillHistory(); } catch (e) {}
      var d = $('#tab-dashboard'); if (d && d.classList.contains('active')) { try { addDashboard(); } catch (e) {} }
    }, 120);
  }
  function init() {
    intro();
    document.addEventListener('submit', refresh, true);
    goldMode();
    english();
    new MutationObserver(mics).observe(document.body, { childList: true });
    setTimeout(refresh, 400);
    document.querySelectorAll('.tab-btn').forEach(function (b) { b.addEventListener('click', refresh); });
    ['monthSelect', 'yearSelect', 'vehicleSelect'].forEach(function (id) { var e = document.getElementById(id); if (e) e.addEventListener('change', refresh); });
    var tb = $('#logTableBody'); if (tb) new MutationObserver(refresh).observe(tb, { childList: true });
    var g = $('#kpiGrandTotal'); if (g) new MutationObserver(refresh).observe(g, { childList: true, characterData: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
