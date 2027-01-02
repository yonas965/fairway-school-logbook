/* Fairway School Logbook - fx.js (v31)
   ልዩ ግራፊክስ፦ የሚንቀሳቀስ ከዋክብት/ኦሮራ ዳራ · መስታወት (glass) ካርዶች · 3D ዘንበል ማለት ·
   የሚሮጥ አውቶቡስ ከመንገድ ጋር · ኮንፌቲ · ብርሃን የሚያበራ ታብ ባር ·
   ይህ ፋይል ብቻውን ነው፤ ችግር ካለ index.html ውስጥ ያለውን <script src="./fx.js"> መስመር ማጥፋት በቂ ነው። */
(function () {
  'use strict';
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var isDark = function () { return document.documentElement.getAttribute('data-theme') === 'dark'; };

  /* ================= 1. CSS ================= */
  var css = document.createElement('style');
  css.id = 'fxCss';
  css.textContent = `
  :root{--fx-glass:rgba(255,255,255,.62);--fx-glass-b:rgba(255,255,255,.75);--fx-sh:0 10px 34px rgba(30,58,138,.14),0 2px 6px rgba(15,23,42,.06)}
  [data-theme="dark"]{--fx-glass:rgba(18,26,48,.58);--fx-glass-b:rgba(120,150,255,.22);--fx-sh:0 12px 40px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06)}

  /* ዳራ ሸራ */
  #fxBg{position:fixed;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none}
  html,body{background:transparent!important}
  body::before{content:"";position:fixed;inset:0;z-index:-2;background:
    radial-gradient(1200px 700px at 12% -10%,#dbeafe 0,transparent 60%),
    radial-gradient(900px 600px at 100% 10%,#ede9fe 0,transparent 55%),
    radial-gradient(900px 700px at 50% 120%,#cffafe 0,transparent 60%),#f4f6fb}
  [data-theme="dark"] body::before{background:
    radial-gradient(1100px 700px at 10% -10%,#1e2a6b 0,transparent 60%),
    radial-gradient(900px 600px at 100% 15%,#3b1d7a 0,transparent 55%),
    radial-gradient(900px 700px at 50% 120%,#083a4f 0,transparent 60%),#050816}

  /* መስታወት ካርዶች */
  .card,.table-card,.kpi-card,.alert-card,.modal-box,.pin-card{
    background:var(--fx-glass)!important;-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);
    border:1px solid var(--fx-glass-b)!important;box-shadow:var(--fx-sh)!important}
  .card,.kpi-card,.alert-card{position:relative}
  .card::after,.kpi-card::after,.alert-card::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;
    background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.35) 50%,transparent 60%);background-size:250% 100%;background-position:150% 0;transition:background-position .9s}
  .card:hover::after,.kpi-card:hover::after{background-position:-50% 0}
  .kpi-card.emerald{background:linear-gradient(135deg,rgba(4,120,87,.92),rgba(6,95,70,.92))!important}
  [data-theme="dark"] .table-card,[data-theme="dark"] .card{color:#e5edff}

  /* 3D ዘንበል */
  .fx-tilt{transform-style:preserve-3d;transition:transform .25s ease,box-shadow .25s}
  .fx-tilt.is-tilt{transition:none}

  /* ከፍተኛ ባር */
  .topbar{position:relative;overflow:hidden!important;border:0!important;border-radius:26px!important;
    box-shadow:0 18px 50px rgba(79,70,229,.35),0 0 0 1px rgba(255,255,255,.12) inset!important}
  .topbar h1,.topbar p,.topbar label,.topbar .link-btn{color:#fff!important}
  .topbar select{background:rgba(255,255,255,.16)!important;color:#fff!important;border:1px solid rgba(255,255,255,.28)!important;border-radius:12px;backdrop-filter:blur(8px)}
  .topbar select option{color:#0f172a}
  .topbar .icon-btn,.topbar .nav-btn,.topbar .btn-mini{background:rgba(255,255,255,.16)!important;color:#fff!important;border:1px solid rgba(255,255,255,.28)!important;backdrop-filter:blur(8px)}
  .topbar::before{content:"";position:absolute;inset:-40%;z-index:0;pointer-events:none;
    background:conic-gradient(from 0deg,transparent 0 70%,rgba(255,255,255,.14) 80%,transparent 90%);animation:fxSpin 9s linear infinite}
  .topbar>*{position:relative;z-index:1}
  @keyframes fxSpin{to{transform:rotate(360deg)}}

  /* ታብ ባር */
  .tab-btn{transition:transform .25s cubic-bezier(.2,.9,.3,1.4),box-shadow .3s,background .3s!important}
  .tab-btn.active{transform:translateY(-6px) scale(1.06);box-shadow:0 0 0 3px rgba(251,191,36,.55),0 14px 28px rgba(79,70,229,.45)!important;animation:fxPulse 2.4s ease-in-out infinite}
  @keyframes fxPulse{50%{box-shadow:0 0 0 6px rgba(251,191,36,.18),0 14px 34px rgba(124,58,237,.55)}}

  /* ተሰልፎ መግባት */
  .fx-in{opacity:0;transform:translateY(26px) scale(.97);filter:blur(6px);transition:opacity .7s cubic-bezier(.2,.8,.2,1),transform .7s cubic-bezier(.2,.8,.2,1),filter .7s}
  .fx-in.fx-show{opacity:1;transform:none;filter:none}

  /* ሪፕል */
  .fx-ripple{position:absolute;border-radius:50%;pointer-events:none;background:rgba(255,255,255,.55);transform:scale(0);animation:fxRip .65s ease-out forwards}
  @keyframes fxRip{to{transform:scale(1);opacity:0}}
  button,.btn,.tab-btn,.icon-btn{position:relative;overflow:hidden}

  /* መንገድና አውቶቡስ */
  #fxRoad{position:relative;height:74px;margin:10px 0 4px;border-radius:22px;overflow:hidden;
    background:linear-gradient(180deg,#1e3a8a 0,#6d28d9 55%,#f59e0b 100%);box-shadow:var(--fx-sh)}
  #fxRoad .sun{position:absolute;right:26px;top:10px;width:34px;height:34px;border-radius:50%;background:#fde68a;box-shadow:0 0 30px 10px rgba(253,224,71,.6);animation:fxSun 5s ease-in-out infinite}
  @keyframes fxSun{50%{transform:scale(1.12)}}
  #fxRoad .hills{position:absolute;left:0;right:0;bottom:16px;height:30px;opacity:.9;
    background:radial-gradient(40px 26px at 20px 30px,#0f172a 98%,transparent) 0 0/80px 30px repeat-x,radial-gradient(60px 20px at 50px 30px,#1e1b4b 98%,transparent) 0 0/110px 30px repeat-x;animation:fxHills 14s linear infinite}
  @keyframes fxHills{to{background-position:-160px 0,-220px 0}}
  #fxRoad .road{position:absolute;left:0;right:0;bottom:0;height:18px;background:#0f172a}
  #fxRoad .road::before{content:"";position:absolute;left:0;right:0;top:7px;height:3px;
    background:repeating-linear-gradient(90deg,#fbbf24 0 22px,transparent 22px 44px);animation:fxLane 1s linear infinite}
  @keyframes fxLane{to{background-position:-44px 0}}
  #fxBus{position:absolute;bottom:10px;left:-90px;width:78px;height:40px;animation:fxDrive 9s linear infinite}
  @keyframes fxDrive{to{left:calc(100% + 20px)}}
  #fxBus .bounce{animation:fxBounce .5s ease-in-out infinite}
  @keyframes fxBounce{50%{transform:translateY(-1.5px)}}
  #fxBus .wheel{transform-box:fill-box;transform-origin:center;animation:fxWheel .5s linear infinite}
  @keyframes fxWheel{to{transform:rotate(360deg)}}
  #fxRoad .cap{position:absolute;left:14px;top:10px;color:#fff;font-weight:800;font-size:.95rem;text-shadow:0 2px 8px rgba(0,0,0,.5)}
  #fxRoad .cap small{display:block;font-weight:600;color:#fde68a;font-size:.72rem}

  /* FAB እና ኮንፌቲ */
  #fabBtn{background:linear-gradient(135deg,#f59e0b,#e11d48,#7c3aed)!important;background-size:200% 200%!important;animation:fxFab 5s ease infinite!important;box-shadow:0 12px 30px rgba(225,29,72,.45)!important}
  @keyframes fxFab{50%{background-position:100% 50%}}
  #fxConfetti{position:fixed;inset:0;z-index:99999;pointer-events:none}

  body:has(#pinOverlay.open) #fabBtn,body:has(#pinOverlay.open) #fabMenu{display:none!important}
  .tab-btn #badgeDue{top:2px;right:2px}

  /* KPI ቁጥር */
  .kpi-val{background:linear-gradient(90deg,#2563eb,#7c3aed);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;font-size:1.35rem!important}
  .kpi-card.emerald .kpi-val{background:none;-webkit-text-fill-color:#fff}
  [data-theme="dark"] .kpi-val{background:linear-gradient(90deg,#93c5fd,#c4b5fd);-webkit-background-clip:text;background-clip:text}

  /* ሠንጠረዥ ረድፍ */
  tbody tr{transition:background .2s,transform .2s}
  tbody tr:hover{background:rgba(99,102,241,.08)!important}
  .today-row{box-shadow:inset 4px 0 0 #f59e0b,0 0 0 1px rgba(245,158,11,.4)!important;animation:fxToday 2.4s ease-in-out infinite}
  @keyframes fxToday{50%{background:rgba(251,191,36,.16)}}

  /* ማሸብለያ */
  ::-webkit-scrollbar{width:9px;height:9px}::-webkit-scrollbar-thumb{background:linear-gradient(#60a5fa,#a78bfa);border-radius:9px}
  @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.fx-in{opacity:1;transform:none;filter:none}#fxBg{display:none}}
  @media print{#fxBg,#fxRoad,#fxConfetti{display:none!important}body::before{display:none}.card,.table-card{backdrop-filter:none!important;background:#fff!important;box-shadow:none!important}}
  `;
  document.head.appendChild(css);

  /* ================= 2. ሕያው ዳራ፦ ከዋክብት + ተንሳፋፊ ብርሃን + ኮሜት ================= */
  function startBackground() {
    if (REDUCE || $('#fxBg')) return;
    var c = document.createElement('canvas'); c.id = 'fxBg'; document.body.prepend(c);
    var g = c.getContext('2d'), W, H, dpr = 1, stars = [], orbs = [], comets = [];
    function size() {
      W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(110, W * H / 9000)); stars = [];
      for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .3, p: Math.random() * 6.28, s: Math.random() * .02 + .008, z: Math.random() * .6 + .2 });
      orbs = [
        { x: W * .15, y: H * .2, r: 220, c: [96, 165, 250], ph: 0 },
        { x: W * .85, y: H * .35, r: 260, c: [167, 139, 250], ph: 2 },
        { x: W * .5, y: H * .9, r: 280, c: [34, 211, 238], ph: 4 }
      ];
    }
    size(); addEventListener('resize', size);
    var scrollY = 0; addEventListener('scroll', function () { scrollY = window.scrollY || 0; }, { passive: true });
    var last = 0;
    function frame(t) {
      requestAnimationFrame(frame);
      if (document.hidden || t - last < 42 || document.body.classList.contains('fx-typing')) return; last = t;
      var dk = isDark();
      g.clearRect(0, 0, W, H);
      orbs.forEach(function (o) {
        var ox = Math.sin(t / 5200 + o.ph) * 60, oy = Math.cos(t / 6100 + o.ph) * 50;
        var gr = g.createRadialGradient(o.x + ox, o.y + oy, 0, o.x + ox, o.y + oy, o.r);
        var a = dk ? .22 : .16; gr.addColorStop(0, 'rgba(' + o.c.join(',') + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + o.c.join(',') + ',0)');
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
      });
      stars.forEach(function (s) {
        var tw = .45 + .55 * Math.sin(t * s.s + s.p), yy = (s.y - scrollY * s.z * .25) % H; if (yy < 0) yy += H;
        g.beginPath(); g.arc(s.x, yy, s.r, 0, 6.283);
        g.fillStyle = dk ? 'rgba(255,255,255,' + (tw * .9) + ')' : 'rgba(99,102,241,' + (tw * .38) + ')'; g.fill();
      });
      if (Math.random() < .006 && comets.length < 2) comets.push({ x: Math.random() * W * .7, y: Math.random() * H * .35, vx: 7 + Math.random() * 4, vy: 3 + Math.random() * 2, l: 1 });
      comets = comets.filter(function (m) {
        m.x += m.vx; m.y += m.vy; m.l -= .018;
        var gr = g.createLinearGradient(m.x, m.y, m.x - m.vx * 9, m.y - m.vy * 9);
        gr.addColorStop(0, 'rgba(' + (dk ? '255,255,255' : '124,58,237') + ',' + m.l + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(m.x - m.vx * 9, m.y - m.vy * 9); g.stroke();
        return m.l > 0;
      });
    }
    requestAnimationFrame(frame);
  }

  /* ================= 3. ሮጪ አውቶቡስ ከመንገድ ጋር ================= */
  function busSvg() {
    return '<svg viewBox="0 0 78 40" width="78" height="40"><g class="bounce">' +
      '<rect x="2" y="6" width="68" height="25" rx="7" fill="#fbbf24" stroke="#b45309" stroke-width="1.2"/>' +
      '<rect x="8" y="10" width="11" height="9" rx="2" fill="#bae6fd"/><rect x="22" y="10" width="11" height="9" rx="2" fill="#bae6fd"/>' +
      '<rect x="36" y="10" width="11" height="9" rx="2" fill="#bae6fd"/><rect x="50" y="10" width="11" height="9" rx="2" fill="#bae6fd"/>' +
      '<rect x="62" y="9" width="9" height="13" rx="2" fill="#7dd3fc"/><rect x="2" y="21" width="68" height="3" fill="#0f172a" opacity=".75"/>' +
      '<rect x="70" y="22" width="6" height="5" rx="2" fill="#fde047"/><circle cx="76" cy="24" r="1.4" fill="#fff"/>' +
      '<rect x="10" y="3" width="52" height="3" rx="1.5" fill="#0f172a" opacity=".75"/>' +
      '<g class="wheel"><circle cx="18" cy="32" r="6" fill="#0f172a"/><circle cx="18" cy="32" r="2.4" fill="#cbd5e1"/><path d="M18 27v10M13 32h10" stroke="#64748b" stroke-width="1"/></g>' +
      '<g class="wheel"><circle cx="54" cy="32" r="6" fill="#0f172a"/><circle cx="54" cy="32" r="2.4" fill="#cbd5e1"/><path d="M54 27v10M49 32h10" stroke="#64748b" stroke-width="1"/></g></g></svg>';
  }
  function addRoad() {
    if ($('#fxHero')) return;
    var host = $('.topbar'); if (!host) return;
    var en = false; try { en = localStorage.getItem('fws_lang') === 'en'; } catch (e) {}
    var hr = new Date().getHours(), part = hr < 12 ? 0 : hr < 18 ? 1 : 2;
    var r = document.createElement('div'); r.id = 'fxHero';
    r.innerHTML = '<i class="fx-glow"></i><div class="fx-hi"><small></small><b></b><span></span></div>' +
      '<div class="fx-ring"><svg viewBox="0 0 80 80"><defs><linearGradient id="fxG"><stop stop-color="#22d3ee"/><stop offset="1" stop-color="#f472b6"/></linearGradient></defs><circle cx="40" cy="40" r="33"/><circle class="v" cx="40" cy="40" r="33" pathLength="100"/></svg><em></em></div>';
    host.after(r);
    $('.fx-hi small', r).textContent = [en ? '☀️ Good morning' : '☀️ እንደምን አደሩ', en ? '🌤️ Good afternoon' : '🌤️ እንደምን ዋሉ', en ? '🌙 Good evening' : '🌙 እንደምን አመሹ'][part];
    function update() {
      var body = $('#logTableBody'); if (!body) return;
      var cell = body.querySelector('.today-row .day-cell'), total = body.rows.length, done = 0;
      Array.prototype.forEach.call(body.rows, function (tr) {
        if (tr.querySelector('.note-cell:not(.soft)') || Array.prototype.some.call(tr.querySelectorAll('input[data-field$="EndKm"]'), function (i) { return i.value; })) done++;
      });
      $('.fx-hi b', r).textContent = cell ? cell.children[1].textContent : ($('#kpiMonthLabel') || {}).textContent || '';
      $('.fx-hi span', r).textContent = cell ? cell.children[0].textContent : (en ? 'Safe trips' : 'መልካም ጉዞ');
      $('em', r).innerHTML = done + '/' + total + '<small>' + (en ? 'days' : 'ቀናት') + '</small>';
      $('.v', r).style.strokeDashoffset = 100 - (total ? done / total * 100 : 0);
    }
    update();
    var body = $('#logTableBody');
    if (body) { new MutationObserver(update).observe(body, { childList: true }); body.addEventListener('change', function () { setTimeout(update, 50); }); }
  }

  /* ================= 5. 3D ዘንበል (ስልክ ንክኪና መዳፊት) ================= */
  function tiltable() {
    if (REDUCE) return;
    $$('.kpi-card,.alert-card,.chart-card').forEach(function (el) {
      if (el.dataset.fxTilt) return; el.dataset.fxTilt = '1'; el.classList.add('fx-tilt');
      function move(e) {
        var p = e.touches ? e.touches[0] : e, b = el.getBoundingClientRect();
        var x = (p.clientX - b.left) / b.width - .5, y = (p.clientY - b.top) / b.height - .5;
        el.classList.add('is-tilt'); el.style.transform = 'perspective(700px) rotateX(' + (-y * 9).toFixed(2) + 'deg) rotateY(' + (x * 11).toFixed(2) + 'deg) scale(1.015)';
      }
      function reset() { el.classList.remove('is-tilt'); el.style.transform = ''; }
      el.addEventListener('pointermove', move); el.addEventListener('pointerleave', reset); el.addEventListener('pointerup', reset); el.addEventListener('touchend', reset);
    });
  }

  /* ================= 6. ሲታዩ ተሰልፈው ይገባሉ ================= */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { var d = +e.target.dataset.fxD || 0; setTimeout(function () { e.target.classList.add('fx-show'); }, d); io.unobserve(e.target); } });
  }, { threshold: .08 }) : null;
  function reveal() {
    if (!io) return;
    $$('.tab-panel.active .card,.tab-panel.active .kpi-card,.tab-panel.active .table-card,.alert-card').forEach(function (el, i) {
      if (el.dataset.fxSeen) return; el.dataset.fxSeen = '1'; el.dataset.fxD = String(Math.min(i, 8) * 70); el.classList.add('fx-in'); io.observe(el);
    });
  }

  /* ================= 7. ሪፕል ================= */
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('button,.btn,.tab-btn,.icon-btn'); if (!b || REDUCE) return;
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, sp = document.createElement('span');
    sp.className = 'fx-ripple'; sp.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
    b.appendChild(sp); setTimeout(function () { sp.remove(); }, 700);
  }, { passive: true });

  /* ================= 8. ኮንፌቲ (ሲቀመጥ ደስታ) ================= */
  window.fxCelebrate = function () {
    if (REDUCE) return;
    var c = $('#fxConfetti') || (function () { var k = document.createElement('canvas'); k.id = 'fxConfetti'; document.body.appendChild(k); return k; })();
    var dpr = window.devicePixelRatio || 1, W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr, g = c.getContext('2d'), P = [], col = ['#fbbf24', '#60a5fa', '#a78bfa', '#34d399', '#fb7185', '#fff'];
    for (var i = 0; i < 110; i++) P.push({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .75, vx: (Math.random() - .5) * 16 * dpr, vy: -(Math.random() * 18 + 8) * dpr, s: (Math.random() * 7 + 4) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: col[i % col.length] });
    var t0 = performance.now();
    (function f(now) {
      g.clearRect(0, 0, W, H);
      P.forEach(function (p) { p.vy += .55 * dpr; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); });
      if (now - t0 < 2200) requestAnimationFrame(f); else g.clearRect(0, 0, W, H);
    })(t0);
  };
  var tEl = document.getElementById('toast');
  if (tEl) new MutationObserver(function () {
    var t = tEl.textContent || ''; if (tEl.className.indexOf('error') < 0 && tEl.className.indexOf('show') >= 0 && /ተቀምጧል|ተመዝግቧል|ተመልሷል|ተቆልፏል|Saved|saved/.test(t)) window.fxCelebrate();
  }).observe(tEl, { attributes: true, attributeFilter: ['class'] });

  /* ================= ሎጎ፦ አንጸባራቂ የፑል ኳስ ================= */
  var ballCss = document.createElement('style');
  ballCss.textContent = `
  .fx-ball{position:relative;display:inline-block;flex:none;line-height:0;border-radius:50%;perspective:500px;
    filter:drop-shadow(0 10px 10px rgba(0,0,0,.45));transition:transform .25s}
  .fx-ball::before{content:"";position:absolute;inset:0;z-index:2;border-radius:50%;pointer-events:none;
    background:
      radial-gradient(ellipse 34% 22% at 32% 18%,rgba(255,255,255,.95),rgba(255,255,255,.35) 55%,transparent 72%),
      radial-gradient(circle at 72% 82%,rgba(255,255,255,.35),transparent 18%),
      radial-gradient(circle at 36% 30%,transparent 45%,rgba(2,6,23,.22) 70%,rgba(2,6,23,.62) 100%);
    box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
  .fx-ball::after{content:"";position:absolute;inset:0;z-index:3;border-radius:50%;pointer-events:none;
    background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.75) 50%,transparent 60%) 160% 0/260% 100% no-repeat;
    animation:fxShine 4.5s ease-in-out infinite}
  @keyframes fxShine{0%,55%{background-position:160% 0}85%,100%{background-position:-60% 0}}
  .fx-ball:active{transform:rotateX(16deg) rotateY(-18deg) scale(1.1)}
  @media print{.fx-ball{filter:none}.fx-ball::before,.fx-ball::after{display:none}}`;
  document.head.appendChild(ballCss);
  function ballLogos() {
    $$('.brand-logo img, #splash img, #fwsLogin img').forEach(function (img) {
      if (img.parentElement.classList.contains('fx-ball')) return;
      var w = document.createElement('i'); w.className = 'fx-ball';
      img.parentNode.insertBefore(w, img); w.appendChild(img);
    });
  }

  /* ================= v20፦ የመዝገብ ገጽ አዲስ አቀማመጥ ================= */
  var v20 = document.createElement('style');
  v20.textContent = `
  .topbar{padding:10px 12px!important}
  .topbar .uiRow{margin-top:6px!important}
  .topbar .uiPow{width:40px!important;height:40px!important}
  .topbar .uiLang button{height:28px!important}
  .topbar select,.topbar .nav-btn{min-height:40px!important;height:40px!important}
  #fxRoad{height:96px}
  #fxRoad .cap{left:auto;right:74px;top:12px;text-align:right}
  #fxRoad .hills{bottom:14px;height:24px}
  .kpi-card.emerald{border-radius:24px!important;padding:16px 20px!important;background:linear-gradient(120deg,#047857,#0d9488 55%,#2563eb)!important}
  .kpi-card.emerald .kpi-val{font-size:2.3rem!important}
  #fxSpecial{position:absolute;right:16px;top:50%;transform:translateY(-50%);text-align:center;padding:8px 14px;border-radius:16px;background:rgba(255,255,255,.18);color:#fff;font-weight:700;font-size:.74rem}
  #fxSpecial b{display:block;font-size:1.2rem}
  .log-input{border-radius:10px!important}
  .log-input:focus{outline:0;box-shadow:0 0 0 3px rgba(99,102,241,.45)!important;background:#fff!important;color:#0f172a!important}
  #fabBtn{width:50px!important;height:50px!important;transition:translate .3s,opacity .3s}
  body.fx-down #fabBtn:not(.open){translate:90px 0;opacity:0}`;
  document.head.appendChild(v20);
  function polish() {
    var en = false; try { en = localStorage.getItem('fws_lang') === 'en'; } catch (e) {}
    var card = $('.kpi-card.emerald'), grand = $('#kpiGrandTotal');
    if (card && grand) {
      var val = function (id) { var el = $(id); return el ? parseFloat(el.textContent.replace(/,/g, '')) || 0 : 0; };
      var box = $('#fxSpecial');
      if (!box) { box = document.createElement('div'); box.id = 'fxSpecial'; card.appendChild(box); }
      var html = (en ? 'Special trips' : 'ልዩ ትእዛዝ') + '<b>' + Math.round((val('#kpiGrandTotal') - val('#kpiMorningTotal') - val('#kpiEveningTotal')) * 10) / 10 + '</b>';
      if (box.innerHTML !== html) box.innerHTML = html;
    }
    if (!en) return;
    var names = ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miazia', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'];
    $$('#monthSelect option').forEach(function (o) { var n = names[o.value - 1]; if (n && o.textContent !== n) o.textContent = n; });
    var cb = $('#autoNoOrder'), lab = cb && cb.closest('label');
    if (lab) Array.prototype.forEach.call(lab.childNodes, function (n) { if (n.nodeType === 3 && /[\u1200-\u137F]/.test(n.nodeValue)) n.nodeValue = ' Fill empty special order with “None”'; });
  }
  var v23 = document.createElement('style');
  v23.textContent = `
  .kpi-grid>.kpi-card:not(.emerald),.alert-card{border:2px solid transparent!important;background:linear-gradient(var(--fx-card,#fff),var(--fx-card,#fff)) padding-box,conic-gradient(from var(--fxA,0deg),#60a5fa,#a78bfa,#f59e0b,#34d399,#60a5fa) border-box!important;animation:fxBorder 6s linear infinite}
  .kpi-card:not(.emerald),.alert-card{border:2px solid transparent!important;background:linear-gradient(var(--fx-card,#fff),var(--fx-card,#fff)) padding-box,conic-gradient(from var(--fxA,0deg),#60a5fa,#a78bfa,#f59e0b,#34d399,#60a5fa) border-box!important;animation:fxBorder 6s linear infinite}
  [data-theme="dark"]{--fx-card:#121a30}
  @property --fxA{syntax:'<angle>';inherits:false;initial-value:0deg}
  @keyframes fxBorder{to{--fxA:360deg}}
  .modal-box .qa-grid input,.modal-box .qa-grid select{min-width:0}
  #qaModal .modal-box{max-height:88vh;overflow-y:auto;background:var(--fx-card,#fff)!important}
  body:has(#qaModal) #fabBtn{display:none!important}`;
  document.head.appendChild(v23);
  function startPolish() {
    polish();
    var g = $('#kpiGrandTotal'); if (g) new MutationObserver(polish).observe(g, { childList: true, characterData: true, subtree: true });
    var lastY = 0;
    addEventListener('scroll', function () { var y = window.scrollY; if (Math.abs(y - lastY) < 8) return; document.body.classList.toggle('fx-down', y > lastY && y > 300); lastY = y; }, { passive: true });
  }

  /* ================= v24፦ መግቢያ ገጽ፣ የቀን ካርዶች፣ ቁልፎች ================= */
  var v24 = document.createElement('style');
  v24.textContent = `
  .btn,.tab-btn{border-radius:16px!important}
  .btn:not(.btn-outline):not(.btn-danger){background-image:linear-gradient(135deg,#2563eb,#7c3aed)!important;color:#fff!important;border:0!important;box-shadow:0 8px 20px rgba(79,70,229,.35),inset 0 1px 0 rgba(255,255,255,.35)!important}
  .btn,.pin-key{transition:transform .15s,box-shadow .25s!important}.btn:active,.pin-key:active{transform:scale(.93)}
  .pin-key{border-radius:50%!important;aspect-ratio:1;background:linear-gradient(145deg,#fff,#e0e7ff)!important;box-shadow:0 8px 18px rgba(30,58,138,.18),inset 0 2px 0 #fff!important;color:#0f172a!important}
  #fwsLogin::before,#fwsLogin::after{content:"";position:fixed;width:300px;height:300px;border-radius:50%;filter:blur(60px);opacity:.6;pointer-events:none;animation:fxOrb 9s ease-in-out infinite alternate}
  #fwsLogin::before{background:#22d3ee;left:-100px;top:-60px}#fwsLogin::after{background:#f472b6;right:-110px;bottom:-60px;animation-delay:-4s}
  @keyframes fxOrb{to{transform:translate(70px,90px) scale(1.25)}}
  #fwsLogin .lg-box{position:relative;z-index:1;padding:26px 20px;border-radius:32px;border:2px solid transparent;background:linear-gradient(#10163a,#10163a) padding-box,conic-gradient(from var(--fxA,0deg),#22d3ee,#a78bfa,#f472b6,#fbbf24,#22d3ee) border-box;animation:fxBorder 5s linear infinite;backdrop-filter:blur(20px);box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 60px rgba(124,58,237,.35)}
  #fwsLogin .fx-field{position:relative;display:flex;align-items:center}
  #fwsLogin .fx-field>span{position:absolute;left:14px;font-size:1.1rem;pointer-events:none}
  #fwsLogin .fx-field input{width:100%;box-sizing:border-box;padding:16px 50px 16px 46px!important;border-radius:18px!important;border:1.5px solid rgba(255,255,255,.2)!important;background:rgba(255,255,255,.09)!important;color:#fff!important;transition:.3s}
  #fwsLogin .fx-field input::placeholder{color:#a5b4fc}
  #fwsLogin .fx-field input:focus{border-color:#22d3ee!important;background:rgba(255,255,255,.16)!important;box-shadow:0 0 0 4px rgba(34,211,238,.22),0 0 28px rgba(34,211,238,.45);transform:scale(1.02)}
  #fwsLogin .fx-eye{position:absolute;right:8px;width:38px;height:38px;border:0;border-radius:12px;background:rgba(255,255,255,.12);font-size:1.1rem;cursor:pointer}
  #fwsLogin .lg-btn{margin-top:4px;border-radius:18px!important;background:linear-gradient(90deg,#fbbf24,#f472b6,#a78bfa,#fbbf24)!important;background-size:300% 100%!important;animation:fxFlow 4s linear infinite;box-shadow:0 12px 30px rgba(244,114,182,.45)}
  @keyframes fxFlow{to{background-position:300% 0}}
  #fxDays{display:grid;gap:12px;padding:12px}
  .fx-day{border-radius:22px;background:var(--fx-card,#fff);box-shadow:0 8px 22px rgba(30,58,138,.14);overflow:hidden;border:1px solid rgba(99,102,241,.18)}
  .fx-head{width:100%;display:flex;align-items:center;gap:12px;padding:12px;border:0;background:none;color:inherit;font-family:inherit;text-align:left;cursor:pointer}
  .fx-num{flex:none;width:50px;height:50px;border-radius:16px;display:grid;place-items:center;font-weight:900;font-size:1.3rem;color:#fff;background:linear-gradient(135deg,#2563eb,#7c3aed);box-shadow:0 8px 16px rgba(79,70,229,.4),inset 0 2px 0 rgba(255,255,255,.35)}
  .fx-day.sun .fx-num{background:linear-gradient(135deg,#f43f5e,#be123c)}.fx-day.now{border:2px solid #f59e0b}.fx-day.now .fx-num{background:linear-gradient(135deg,#fbbf24,#ea580c)}
  .fx-t{flex:1;font-weight:800}.fx-t small{display:block;font-weight:600;color:#64748b;font-size:.76rem}
  .fx-km{font-weight:900;padding:6px 12px;border-radius:99px;background:rgba(16,185,129,.14);color:#059669}
  .fx-arr{transition:transform .35s}.fx-day.open .fx-arr{transform:rotate(180deg)}
  .fx-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .4s cubic-bezier(.2,.8,.2,1)}.fx-day.open .fx-body{grid-template-rows:1fr}
  .fx-in-b{overflow:hidden;min-height:0;visibility:hidden;transition:visibility .4s}.fx-day.open .fx-in-b{visibility:visible}
  .fx-sec{margin:0 12px 12px;padding:10px;border-radius:18px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .fx-sec h4{grid-column:1/-1;margin:0;font-size:.85rem}
  .fx-sec label{font-size:.7rem;font-weight:700;color:#64748b;min-width:0}
  .fx-sec input{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(99,102,241,.25);font:700 1rem inherit;font-family:inherit;background:#fff;color:#0f172a}
  .fx-m{background:rgba(56,189,248,.13)}.fx-e{background:rgba(167,139,250,.15)}.fx-s{background:rgba(251,191,36,.16)}
  .fx-choice{grid-column:1/-1;padding:11px;border-radius:14px;border:1.5px dashed rgba(99,102,241,.5);background:var(--fx-card,#fff);color:inherit;font:800 .85rem inherit;font-family:inherit;cursor:pointer}
  .fx-in-b>.fx-choice{display:block;width:calc(100% - 24px);margin:0 12px 12px}
  #quickBar{z-index:1500!important}
  #fxHero{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;margin:10px 0 4px;padding:18px 20px;border-radius:28px;color:#fff;background:linear-gradient(135deg,#0f172a,#312e81 55%,#831843);box-shadow:0 16px 40px rgba(49,46,129,.4)}
  .fx-glow{position:absolute;width:180px;height:180px;border-radius:50%;background:#22d3ee;filter:blur(55px);opacity:.45;left:-40px;top:-60px;animation:fxOrb 6s ease-in-out infinite alternate}
  .fx-hi{position:relative;flex:1}.fx-hi small{display:block;color:#fde68a;font-weight:700}.fx-hi b{display:block;font-size:1.55rem;line-height:1.5}.fx-hi span{opacity:.8;font-weight:600}
  .fx-ring{position:relative;width:88px;height:88px;flex:none}.fx-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
  .fx-ring circle{fill:none;stroke:rgba(255,255,255,.15);stroke-width:8}.fx-ring .v{stroke:url(#fxG);stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;transition:stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1);filter:drop-shadow(0 0 5px #22d3ee)}
  .fx-ring em{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-style:normal;font-weight:900}.fx-ring em small{display:block;font-size:.65rem;opacity:.75}
  #fxMaster{display:flex;align-items:center;gap:14px;width:calc(100% - 24px);margin:12px;padding:18px 16px;border-radius:26px;border:2px solid transparent;color:#fff;font-family:inherit;text-align:left;cursor:pointer;
    background:linear-gradient(120deg,#1d4ed8,#6d28d9) padding-box,conic-gradient(from var(--fxA,0deg),#22d3ee,#f472b6,#fbbf24,#22d3ee) border-box;animation:fxBorder 5s linear infinite;box-shadow:0 14px 34px rgba(79,70,229,.4)}
  #fxMaster .fx-t{font-size:1.1rem}#fxMaster small{color:#c7d2fe}#fxMaster.open .fx-arr{transform:rotate(180deg)}
  .fx-stack{width:56px;height:56px;border-radius:18px;display:grid;place-items:center;font-size:1.7rem;background:rgba(255,255,255,.18);box-shadow:7px -5px 0 -2px rgba(255,255,255,.14),inset 0 1px 0 rgba(255,255,255,.4)}
  #fxDays{animation:fxDrop .45s cubic-bezier(.2,.8,.2,1)}
  @keyframes fxDrop{from{opacity:0;transform:translateY(-18px)}}
  .fx-tools{display:flex;gap:8px;padding:10px 12px 0}.fx-tools button{flex:1}
  .fx-cards table{display:none!important}
  @media print{#fxDays,.fx-tools{display:none!important}.fx-cards table{display:table!important}}`;
  document.head.appendChild(v24);

  function lang() { try { return localStorage.getItem('fws_lang') === 'en'; } catch (e) { return false; } }
  function loginPlus() {
    $$('#fwsLogin input').forEach(function (i) {
      if (i.parentElement.classList.contains('fx-field') || !/email|password/.test(i.type)) return;
      var w = document.createElement('div'); w.className = 'fx-field'; var ic = document.createElement('span'); ic.textContent = i.type === 'email' ? '✉️' : '🔐';
      i.parentNode.insertBefore(w, i); w.appendChild(ic); w.appendChild(i);
      if (i.type === 'password') {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'fx-eye'; b.textContent = '👁'; b.setAttribute('aria-label', 'show password');
        b.onclick = function () { var hide = i.type === 'password'; i.type = hide ? 'text' : 'password'; b.textContent = hide ? '🙈' : '👁'; };
        w.appendChild(b);
      }
    });
  }

  var openDays = {};
  function dayCards() {
    var body = $('#logTableBody'); if (!body) return;
    var table = body.closest('table'), host = table.parentElement, en = lang();
    var T = function (a, b) { return en ? b : a; };
    var view = 'cards'; try { view = localStorage.getItem('fws_view') || 'cards'; } catch (e) {}
    var box = document.createElement('div'); box.id = 'fxDays';
    var tools = document.createElement('div'); tools.className = 'fx-tools';
    tools.innerHTML = '<button type="button" class="btn" data-a="view"></button><button type="button" class="btn btn-outline" data-a="all"></button>';
    var master = document.createElement('button'); master.type = 'button'; master.id = 'fxMaster';
    var monthOpen = false;
    master.innerHTML = '<span class="fx-stack">🗓️</span><span class="fx-t">' + T('የወሩ ጉዞ ማህደር', 'Monthly trip journal') + '<small></small></span><span class="fx-arr">⌄</span>';
    master.onclick = function () { monthOpen = !monthOpen; apply(); };
    host.before(master, tools, box);
    var src = function (d, f) { return body.querySelector('input[data-day="' + d + '"][data-field="' + f + '"]'); };
    var SECS = [['m', T('🌅 ጠዋት', '🌅 Morning'), ['StartTime', 'StartKm', 'EndKm', 'EndTime']], ['e', T('🌆 ማታ', '🌆 Evening'), ['StartTime', 'StartKm', 'EndKm', 'EndTime']], ['s', T('⭐ ልዩ ትእዛዝ', '⭐ Special'), ['OrderBy', 'Route', 'Reason', 'Time', 'StartKm', 'EndKm']]];
    var NAMES = { StartTime: T('መነሻ ሰዓት', 'Start time'), StartKm: T('መነሻ ኪ.ሜ', 'Start km'), EndKm: T('መጨረሻ ኪ.ሜ', 'End km'), EndTime: T('መጨረሻ ሰዓት', 'End time'), OrderBy: T('ያዘዘው', 'Ordered by'), Route: T('ጉዞ', 'Route'), Reason: T('የጉዞ ምክንያት', 'Trip reason'), Time: T('ሰዓት', 'Time') };
    function poke(d, special) {
      var cell = body.querySelector('[data-merged="' + d + '"]' + (special ? '[data-kind="s"]' : ':not([data-kind])'));
      if (cell) { cell.click(); return; }
      var i = src(d, special ? 'sRoute' : 'mStartKm'); if (i) i.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    }
    function choice(text, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'fx-choice'; b.textContent = text; b.onclick = fn; return b; }
    function kmOf(d) {
      return Math.round(['m', 'e', 's'].reduce(function (sum, p) { var a = src(d, p + 'StartKm'), b = src(d, p + 'EndKm'); var x = a && parseFloat(a.value), y = b && parseFloat(b.value); return sum + (y >= x ? y - x : 0); }, 0) * 10) / 10;
    }
    function refresh() {
      $$('input[data-f]', box).forEach(function (i) { var s = src(i.dataset.d, i.dataset.f); if (s && i !== document.activeElement) i.value = s.value; });
      $$('.fx-day', box).forEach(function (c) { var k = c.querySelector('.fx-km'); if (k && c.dataset.d) k.textContent = kmOf(c.dataset.d) + ' km'; });
    }
    function build() {
      box.innerHTML = '';
      Array.prototype.forEach.call(body.rows, function (tr, n) {
        var d = n + 1, cell = tr.querySelector('.day-cell'); if (!cell) return;
        var parts = cell.children, note = tr.querySelector('.note-tx'), closed = tr.querySelector('.note-cell:not(.soft)'), has = !!(src(d, 'mStartKm') || src(d, 'sOrderBy') || tr.querySelector('[data-kind="s"]'));
        var c = document.createElement('div'); c.className = 'fx-day' + (tr.classList.contains('sunday-row') ? ' sun' : '') + (tr.classList.contains('today-row') ? ' now' : '') + (openDays[d] ? ' open' : '');
        c.dataset.d = has ? d : '';
        if (closed) c.dataset.off = '1';
        c.innerHTML = '<button type="button" class="fx-head" aria-expanded="' + !!openDays[d] + '"><span class="fx-num">' + d + '</span><span class="fx-t"></span>' + (has ? '<span class="fx-km"></span><span class="fx-arr">⌄</span>' : '') + '</button>';
        var t = c.querySelector('.fx-t'); t.textContent = parts[0].textContent;
        var sm = document.createElement('small'); sm.textContent = closed ? closed.textContent : parts[1].textContent; t.appendChild(sm);
        if (has) {
          var w = document.createElement('div'); w.className = 'fx-body'; var inner = document.createElement('div'); inner.className = 'fx-in-b'; w.appendChild(inner);
          SECS.forEach(function (S) {
            if (closed && S[0] !== 's') return;
            var sec = document.createElement('div'); sec.className = 'fx-sec fx-' + S[0]; sec.innerHTML = '<h4>' + S[1] + '</h4>';
            S[2].forEach(function (f) {
              var s = src(d, S[0] + f); if (!s) return;
              var l = document.createElement('label'); l.textContent = NAMES[f];
              var i = document.createElement('input'); i.type = 'text'; if (/Km/.test(f)) i.inputMode = 'decimal';
              i.dataset.d = d; i.dataset.f = S[0] + f; i.value = s.value; i.disabled = s.disabled; l.appendChild(i); sec.appendChild(l);
            });
            var st = src(d, S[0] + 'StartTime');
            if (st && !st.disabled) sec.appendChild(choice(S[0] === 'm' ? T('🚫 ጠዋት የለም', '🚫 No morning run') : T('🚫 ማታ የለም', '🚫 No evening run'), function () {
              st.value = st.value === 'የለም' ? '' : 'የለም';
              st.dispatchEvent(new Event('input', { bubbles: true })); st.dispatchEvent(new Event('change', { bubbles: true })); refresh();
            }));
            if (S[0] === 's') {
              var sn = body.querySelector('[data-merged="' + d + '"][data-kind="s"]');
              var free = ['OrderBy', 'Route', 'Reason', 'Time', 'StartKm', 'EndKm'].every(function (f) { var x = src(d, 's' + f); return !x || !x.value; });
              if (sn) { var p = document.createElement('b'); p.style.gridColumn = '1/-1'; p.textContent = sn.textContent; sec.appendChild(p); }
              if (free) sec.appendChild(choice(T('📋 የልዩ ትእዛዝ ምርጫዎች', '📋 Special order choices'), function () { poke(d, true); }));
            }
            inner.appendChild(sec);
          });
          var none = !['mEndKm', 'eEndKm', 'sEndKm'].some(function (f) { var x = src(d, f); return x && x.value; });
          if (closed) inner.prepend(choice('🚫 ' + closed.textContent + ' ✎', function () { poke(d, false); }));
          else if (none && src(d, 'mStartKm') && !src(d, 'mStartKm').disabled) inner.prepend(choice(T('📋 ትምህርት ዝግ · ዕረፍት · በዓል …', '📋 No school · Day off · Holiday …'), function () { poke(d, false); }));
          c.appendChild(w);
          c.querySelector('.fx-head').onclick = function () { openDays[d] = !openDays[d]; c.classList.toggle('open'); this.setAttribute('aria-expanded', !!openDays[d]); };
        }
        if (note && !has) c.querySelector('.fx-head').onclick = function () { poke(d, false); };
        box.appendChild(c);
      });
      refresh(); sub();
    }
    function sub() {
      var n = $$('.fx-day', box).filter(function (c) { return c.dataset.off || !c.dataset.d || kmOf(c.dataset.d) > 0; }).length;
      master.querySelector('small').textContent = n + ' / ' + body.rows.length + T(' ቀናት ተመዝግበዋል · ', ' days recorded · ') + (monthOpen ? T('ለመሰብሰብ ይንኩ', 'tap to close') : T('ለማየት ይንኩ', 'tap to open'));
    }
    ['input', 'change'].forEach(function (type) {
      box.addEventListener(type, function (e) {
        var i = e.target, s = i.dataset.f && src(i.dataset.d, i.dataset.f); if (!s) return;
        s.value = i.value; s.dispatchEvent(new Event(type, { bubbles: true })); if (type === 'change') setTimeout(refresh, 0); else refresh();
      });
    });
    function apply() {
      var cards = view === 'cards'; host.classList.toggle('fx-cards', cards); box.style.display = cards && monthOpen ? '' : 'none';
      master.style.display = cards ? '' : 'none'; master.classList.toggle('open', monthOpen); master.setAttribute('aria-expanded', monthOpen);
      tools.children[0].textContent = cards ? T('▦ ሠንጠረዥ አሳይ', '▦ Table view') : T('▤ ካርድ አሳይ', '▤ Card view');
      tools.children[1].style.display = cards && monthOpen ? '' : 'none';
      tools.children[1].textContent = T('↕ ሁሉንም ዘርጋ / ሰብስብ', '↕ Open / close all');
      if (cards) build();
    }
    tools.onclick = function (e) {
      var a = e.target.dataset.a; if (!a) return;
      if (a === 'view') { view = view === 'cards' ? 'table' : 'cards'; try { localStorage.setItem('fws_view', view); } catch (x) {} apply(); }
      else { var any = $$('.fx-day.open', box).length; $$('.fx-day', box).forEach(function (c) { if (!c.dataset.d) return; openDays[c.dataset.d] = !any; c.classList.toggle('open', !any); }); }
    };
    new MutationObserver(function () { if (view === 'cards') build(); }).observe(body, { childList: true });
    apply();
  }

  /* ================= v27፦ ዘመናዊ PIN ገጽ ================= */
  var v27 = document.createElement('style');
  v27.textContent = `
  #pinOverlay{background:linear-gradient(135deg,#060a1f,#1e2a6b,#4c1d95,#0e7490)!important;background-size:300% 300%!important;animation:fxFlowBg 12s ease infinite;overflow-y:auto}
  @keyframes fxFlowBg{50%{background-position:100% 100%}}
  #pinOverlay .pin-card{margin:auto;padding:24px 20px!important;border-radius:36px!important;color:#fff;border:2px solid transparent!important;
    background:linear-gradient(#0f1538,#0f1538) padding-box,conic-gradient(from var(--fxA,0deg),#22d3ee,#a78bfa,#f472b6,#fbbf24,#22d3ee) border-box!important;
    animation:fxBorder 5s linear infinite;box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 70px rgba(124,58,237,.45)!important}
  #pinOverlay .pin-card h2,#pinOverlay .pin-card p{color:#fff!important}
  #pinOverlay .fx-pinlogo{display:block;width:104px;height:104px;margin:0 auto 6px;border-radius:50%;background:#fff}
  #pinDots>*{width:18px!important;height:18px!important;border-color:#67e8f9!important;transition:transform .2s,background .2s,box-shadow .2s}
  #pinDots>.filled,#pinDots>.active{background:#22d3ee!important;box-shadow:0 0 18px 4px rgba(34,211,238,.8);transform:scale(1.25)}
  #pinOverlay .pin-key{background:linear-gradient(145deg,rgba(255,255,255,.16),rgba(255,255,255,.05))!important;color:#fff!important;border:1px solid rgba(255,255,255,.22)!important;box-shadow:0 8px 20px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.25)!important;font-size:1.5rem;width:72px;height:72px;justify-self:center}
  #pinOverlay .pin-key:active{background:linear-gradient(135deg,#22d3ee,#a78bfa)!important;box-shadow:0 0 30px rgba(34,211,238,.8)!important}
  #pinClearKey,#pinBackKey{font-size:1rem!important}
  #pinOverlay .pin-forgot{color:#a5f3fc!important}
  #pinOverlay .pin-reset input{background:#fff;color:#0f172a}
  #pinOverlay .pin-reset-go{background:linear-gradient(90deg,#2563eb,#7c3aed)}
  #pinError:not(:empty){animation:fxShake .4s}
  @keyframes fxShake{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}
  body:has(#pinOverlay.open) #quickBar{display:none!important}`;
  document.head.appendChild(v27);
  function pinPlus() {
    var card = $('#pinOverlay .pin-card'); if (!card || $('.fx-pinlogo', card)) return;
    var h = $('h2', card); if (!h) return;
    var img = document.createElement('img'); img.src = './logo.png'; img.alt = ''; img.className = 'fx-pinlogo';
    var icon = h.previousElementSibling; if (icon) icon.style.display = 'none';
    var w = document.createElement('div'); w.style.textAlign = 'center';
    var ball = document.createElement('i'); ball.className = 'fx-ball'; ball.appendChild(img); w.appendChild(ball); h.before(w);
  }

  /* ================= v29፦ ፍጥነት (ላግ የሚያመጡ ነገሮች ጠፍተዋል) ================= */
  var fast = document.createElement('style');
  fast.textContent = `
  /* እነማዎቹ እንዳሉ ናቸው፤ ከባዱ የማደብዘዝ ስሌት ብቻ ቀርቷል */
  *,*::before,*::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
  #fwsLogin::before{filter:none!important;background:radial-gradient(circle,rgba(34,211,238,.9),transparent 70%)!important;will-change:transform}
  #fwsLogin::after{filter:none!important;background:radial-gradient(circle,rgba(244,114,182,.9),transparent 70%)!important;will-change:transform}
  .fx-glow{filter:none!important;background:radial-gradient(circle,rgba(34,211,238,.8),transparent 70%)!important;will-change:transform;opacity:.8!important}
  .topbar::before,.brand-logo img,#fwsLogin img{will-change:transform}
  .card,.table-card,.kpi-card,.modal-box{background-color:var(--fx-card,#fff)}
  .fx-day{content-visibility:auto;contain-intrinsic-size:auto 76px}
  body.fx-typing *,body.fx-typing *::before,body.fx-typing *::after{animation-play-state:paused!important}
  button,input,select{touch-action:manipulation}`;
  // በሚተይቡበት ቅጽበት ብቻ ስልኩ ለመጻፍ ቅድሚያ ይሰጣል
  var typeTimer;
  document.addEventListener('input', function () {
    document.body.classList.add('fx-typing'); clearTimeout(typeTimer);
    typeTimer = setTimeout(function () { document.body.classList.remove('fx-typing'); }, 700);
  }, true);
  document.head.appendChild(fast);

  /* ================= 9. መጀመር ================= */
  function init() {
    ballLogos(); startBackground(); addRoad(); startPolish(); dayCards(); loginPlus(); pinPlus(); tiltable(); reveal();
    $$('.tab-btn').forEach(function (b) { b.addEventListener('click', function () { setTimeout(function () { reveal(); tiltable(); }, 80); }); });
    var pending = false; new MutationObserver(function () { if (pending) return; pending = true; setTimeout(function () { pending = false; ballLogos(); loginPlus(); reveal(); }, 250); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
