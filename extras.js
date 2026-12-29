/* Fairway School Logbook - extras.js (v18)
   ዳሽቦርድ ግራፎች · ማንቂያዎች · ፈጣን ምዝገባ (+) · እንግሊዝኛ ትርጉም */
(function () {
  'use strict';
  var V2 = 'fairway_v2_';
  var EN = false; try { EN = localStorage.getItem('fws_lang') === 'en'; } catch (e) {}
  var T = function (am, en) { return EN ? en : am; };
  var $ = function (s) { return document.querySelector(s); };
  function jget(k, fb) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function activeVeh() { var a = localStorage.getItem(V2 + 'active_vehicle'); if (a) return a; var v = jget(V2 + 'vehicles', []); return v[0] ? v[0].id : 'v1'; }
  function P() { return V2 + 'veh_' + activeVeh() + '_'; }
  function toast(msg, err) {
    var t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.className = (err ? 'error ' : '') + 'show';
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.className = ''; }, 2400);
  }
  function dark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* ---------- የኢትዮጵያ ቀን ---------- */
  var MONTHS = ['መስከረም','ጥቅምት','ኅዳር','ታኅሣሥ','ጥር','የካቲት','መጋቢት','ሚያዝያ','ግንቦት','ሰኔ','ሐምሌ','ነሐሴ','ጳጉሜ'];
  var MONTHS_EN = ['Meskerem','Tikimt','Hidar','Tahsas','Tir','Yekatit','Megabit','Miazia','Ginbot','Sene','Hamle','Nehase','Pagume'];
  function greg2jdn(y, m, d) { var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; }
  function eth2jdn(y, m, d) { return 1723856 + 365 + 365 * (y - 1) + Math.floor(y / 4) + 30 * m + d - 31; }
  function todayEth() {
    var n = new Date(), jdn = greg2jdn(n.getFullYear(), n.getMonth() + 1, n.getDate()), y = n.getFullYear() - 8;
    for (var yy = y + 2; yy >= y - 1; yy--) { if (eth2jdn(yy, 1, 1) <= jdn) { y = yy; break; } }
    var doy = jdn - eth2jdn(y, 1, 1), m = Math.min(13, Math.floor(doy / 30) + 1), d = doy - (m - 1) * 30 + 1;
    return { y: y, m: m, d: d };
  }
  function pad(n) { return String(n).padStart(2, '0'); }

  /* ================= 2. ዳሽቦርድ ግራፎች ================= */
  function collectMonths() {
    var pref = P() + 'log_', list = {}, fuel = jget(P() + 'fuel', []), maint = jget(P() + 'maint', []);
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(pref) === 0) {
        var parts = k.slice(pref.length).split('_'), y = +parts[0], m = +parts[1];
        if (!y || !m) continue;
        var rows = jget(k, {}), km = 0;
        Object.keys(rows).forEach(function (d) {
          var r = rows[d] || {};
          [['mStartKm','mEndKm'],['eStartKm','eEndKm'],['sStartKm','sEndKm']].forEach(function (p) {
            var s = parseFloat(r[p[0]]), e = parseFloat(r[p[1]]); if (!isNaN(s) && !isNaN(e) && e >= s) km += e - s;
          });
        });
        list[y + '_' + pad(m)] = { y: y, m: m, km: km, fuelB: 0, liters: 0, maintB: 0 };
      }
    }
    fuel.forEach(function (f) { var key = f.year + '_' + pad(f.month); var o = list[key] || (list[key] = { y: +f.year, m: +f.month, km: 0, fuelB: 0, liters: 0, maintB: 0 }); o.fuelB += num(f.totalBirr); o.liters += num(f.liters); });
    maint.forEach(function (x) { var key = x.year + '_' + pad(x.month); var o = list[key] || (list[key] = { y: +x.year, m: +x.month, km: 0, fuelB: 0, liters: 0, maintB: 0 }); o.maintB += (x.parts || []).reduce(function (a, b) { return a + num(b.totalPrice); }, 0) + num(x.laborCost); });
    return Object.keys(list).sort().map(function (k) { return list[k]; }).slice(-8);
  }

  function sizeCanvas(c, h) {
    var dpr = window.devicePixelRatio || 1, w = c.parentElement.clientWidth || 320;
    c.style.width = w + 'px'; c.style.height = h + 'px'; c.width = w * dpr; c.height = h * dpr;
    var g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return { g: g, w: w, h: h };
  }
  function drawChart(canvas, data, opt) {
    var s = sizeCanvas(canvas, 190), g = s.g, w = s.w, h = s.h;
    var txt = dark() ? '#cbd5e1' : '#334155', grid = dark() ? '#223052' : '#e2e8f0';
    var padL = 10, padB = 34, padT = 20, plotH = h - padB - padT, n = data.length;
    var max = Math.max.apply(null, data.map(function (d) { return d.v; }).concat([1]));
    var slot = (w - padL * 2) / Math.max(n, 1), bw = Math.min(46, slot * .62), t0 = performance.now(), DUR = 800;
    function frame(now) {
      var p = Math.min(1, (now - t0) / DUR), e = 1 - Math.pow(1 - p, 3);
      g.clearRect(0, 0, w, h);
      g.strokeStyle = grid; g.lineWidth = 1;
      for (var i = 0; i <= 3; i++) { var y = padT + plotH * i / 3; g.beginPath(); g.moveTo(padL, y); g.lineTo(w - padL, y); g.stroke(); }
      g.font = '700 11px sans-serif'; g.textAlign = 'center';
      var pts = [];
      data.forEach(function (d, idx) {
        var bh = Math.max(d.v > 0 ? 4 : 0, d.v / max * plotH * e), x = padL + slot * idx + (slot - bw) / 2, y = padT + plotH - bh;
        var gr = g.createLinearGradient(0, y, 0, y + bh); gr.addColorStop(0, opt.c1); gr.addColorStop(1, opt.c2);
        g.fillStyle = gr; g.beginPath(); if (g.roundRect) g.roundRect(x, y, bw, bh, 7); else g.rect(x, y, bw, bh); g.fill();
        g.fillStyle = txt; if (d.v > 0 && p > .6) g.fillText(opt.fmt(d.v), x + bw / 2, y - 5);
        g.fillStyle = txt; g.font = '600 10px sans-serif'; g.fillText(d.l, x + bw / 2, h - 14); g.font = '700 11px sans-serif';
        pts.push([x + bw / 2, y]);
      });
      if (opt.line && n > 1) { g.strokeStyle = opt.line; g.lineWidth = 2.4; g.beginPath(); pts.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); pts.forEach(function (q) { g.fillStyle = opt.line; g.beginPath(); g.arc(q[0], q[1], 3.5, 0, 6.3); g.fill(); }); }
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function mlabel(o) { return (EN ? MONTHS_EN : MONTHS)[o.m - 1].slice(0, EN ? 3 : 3) + ' ' + String(o.y).slice(-2); }
  function renderCharts() {
    var host = $('#tab-dashboard'); if (!host) return;
    var box = document.getElementById('fwsCharts');
    if (!box) {
      box = document.createElement('div'); box.id = 'fwsCharts'; box.className = 'card chart-card'; box.style.marginTop = '12px';
      box.innerHTML = '<div class="fws-chart-title" data-k="km"></div><canvas id="chKm"></canvas><div class="fws-chart-title" data-k="fuel"></div><canvas id="chFuel"></canvas><div class="fws-chart-title" data-k="eff"></div><canvas id="chEff"></canvas>';
      host.appendChild(box);
    }
    box.querySelector('[data-k=km]').textContent = T('📏 የወሩ ኪሎ ሜትር', '📏 Kilometres per month');
    box.querySelector('[data-k=fuel]').textContent = T('⛽ የነዳጅ ወጪ (ብር)', '⛽ Fuel cost (birr)');
    box.querySelector('[data-k=eff]').textContent = T('📈 ፍጆታ (ኪ.ሜ / ሊትር)', '📈 Economy (km / litre)');
    var months = collectMonths();
    if (!months.length) { box.style.display = 'none'; return; } box.style.display = '';
    var fm = function (v) { return v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(Math.round(v)); };
    drawChart($('#chKm'), months.map(function (m) { return { l: mlabel(m), v: m.km }; }), { c1: '#60a5fa', c2: '#2952e3', fmt: fm });
    drawChart($('#chFuel'), months.map(function (m) { return { l: mlabel(m), v: m.fuelB }; }), { c1: '#fbbf24', c2: '#d97706', fmt: fm });
    drawChart($('#chEff'), months.map(function (m) { return { l: mlabel(m), v: m.liters > 0 ? m.km / m.liters : 0 }; }), { c1: '#34d399', c2: '#047857', line: '#f59e0b', fmt: function (v) { return v.toFixed(1); } });
  }

  /* ================= 3. ማስታወሻዎች (ሰርቪስ / ኢንሹራንስ / ቦሎ) ================= */
  var DOC_KEYS = [['insurance', '🛡️', 'ኢንሹራንስ', 'Insurance'], ['bolo', '🪪', 'ቦሎ', 'Bolo (inspection)']];
  function daysLeft(iso) { if (!iso) return null; var d = new Date(iso + 'T00:00:00'); var n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((d - n) / 86400000); }
  function maxOdo() {
    var pref = P() + 'log_', mx = 0;
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(pref) === 0) { var rows = jget(k, {}); Object.keys(rows).forEach(function (d) { var r = rows[d] || {}; ['mStartKm','mEndKm','eStartKm','eEndKm','sStartKm','sEndKm'].forEach(function (f) { var v = parseFloat(r[f]); if (!isNaN(v) && v > mx) mx = v; }); }); }
    }
    jget(P() + 'fuel', []).forEach(function (f) { var v = parseFloat(f.km); if (!isNaN(v) && v > mx) mx = v; });
    jget(P() + 'maint', []).forEach(function (f) { var v = parseFloat(f.km); if (!isNaN(v) && v > mx) mx = v; });
    return mx;
  }
  function serviceRemaining() {
    var prof = jget(P() + 'profile', {}), interval = parseFloat(prof.serviceInterval) || 5000, last = parseFloat(prof.svcBaselineKm) || 0;
    jget(P() + 'maint', []).forEach(function (m) { if (m.serviceType === 'የዘይት ቅያሬ' || m.serviceType === 'አጠቃላይ ሰርቪስ') { var v = parseFloat(m.km); if (!isNaN(v) && v > last) last = v; } });
    if (last <= 0) return null; return (last + interval) - maxOdo();
  }
  function level(days) { return days === null ? '' : days < 0 ? 'due' : days <= 30 ? 'warn' : ''; }
  function renderAlerts() {
    var host = $('#tab-dashboard'); if (!host) return;
    var card = document.getElementById('fwsAlerts');
    if (!card) { card = document.createElement('div'); card.id = 'fwsAlerts'; card.className = 'alert-card'; host.insertBefore(card, host.firstChild); }
    var docs = jget(P() + 'docs', {}), rows = '', due = 0;
    var rem = serviceRemaining();
    if (rem !== null) {
      var lv = rem <= 0 ? 'due' : rem <= 500 ? 'warn' : ''; if (lv) due++;
      rows += '<div class="alert-row ' + lv + '"><span>🔧 ' + T('የዘይት ቅያሬ / ሰርቪስ', 'Oil change / service') + '</span><span>' + (rem <= 0 ? T('ደርሷል! ', 'Due! ') + Math.abs(Math.round(rem)) + ' ' + T('ኪ.ሜ አልፏል', 'km over') : Math.round(rem) + ' ' + T('ኪ.ሜ ይቀራል', 'km left')) + '</span></div>';
    }
    DOC_KEYS.forEach(function (d) {
      var dl = daysLeft(docs[d[0]]);
      if (dl === null) { rows += '<div class="alert-row warn"><span>' + d[1] + ' ' + T(d[2], d[3]) + '</span><span>' + T('ቀን አልገባም', 'No date set') + '</span></div>'; return; }
      var lv = level(dl); if (lv) due++;
      rows += '<div class="alert-row ' + lv + '"><span>' + d[1] + ' ' + T(d[2], d[3]) + '</span><span>' + (dl < 0 ? T('ጊዜው አልፏል! ', 'Expired! ') + Math.abs(dl) + ' ' + T('ቀን', 'days ago') : dl + ' ' + T('ቀን ይቀራል', 'days left')) + '</span></div>';
    });
    card.innerHTML = '<h3>🔔 ' + T('ማስታወሻዎች', 'Reminders') + '</h3>' + rows +
      '<div class="alert-dates"><label>🛡️ ' + T('ኢንሹራንስ የሚያበቃበት', 'Insurance expires') + '<input type="date" id="docInsurance" value="' + (docs.insurance || '') + '"></label>' +
      '<label>🪪 ' + T('ቦሎ የሚያበቃበት', 'Bolo expires') + '<input type="date" id="docBolo" value="' + (docs.bolo || '') + '"></label></div>';
    ['insurance', 'bolo'].forEach(function (k) {
      var el = document.getElementById('doc' + k.charAt(0).toUpperCase() + k.slice(1));
      el.onchange = function () { var dd = jget(P() + 'docs', {}); dd[k] = el.value; jset(P() + 'docs', dd); renderAlerts(); toast(T('ተቀምጧል', 'Saved')); };
    });
    badge(due);
  }
  function badge(n) {
    var b = document.getElementById('badgeDue'), tab = document.querySelector('.tab-btn[data-tab="dashboard"]'); if (!tab) return;
    if (!b) { b = document.createElement('span'); b.id = 'badgeDue'; tab.style.position = 'relative'; tab.appendChild(b); }
    b.textContent = n; b.style.display = n ? 'block' : 'none';
  }

  /* ================= 5. ፈጣን ምዝገባ (+) ================= */
  function mkFab() {
    if (document.getElementById('fabBtn')) return;
    var fab = document.createElement('button'); fab.id = 'fabBtn'; fab.type = 'button'; fab.setAttribute('aria-label', 'Add'); fab.textContent = '+';
    var menu = document.createElement('div'); menu.id = 'fabMenu';
    menu.innerHTML = '<button type="button" data-q="trip">🚌 ' + T('የዛሬ ጉዞ', "Today's trip") + '</button><button type="button" data-q="fuel">⛽ ' + T('ነዳጅ', 'Fuel') + '</button><button type="button" data-q="pay">💳 ' + T('ክፍያ', 'Payment') + '</button>';
    document.body.appendChild(menu); document.body.appendChild(fab);
    fab.onclick = function () { fab.classList.toggle('open'); menu.classList.toggle('open'); };
    menu.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; fab.classList.remove('open'); menu.classList.remove('open'); openQuick(b.dataset.q); };
  }
  function openQuick(kind) {
    var old = document.getElementById('qaModal'); if (old) old.remove();
    var td = todayEth(), dateTxt = MONTHS[td.m - 1] + ' ' + td.d;
    var body = '', title = '';
    if (kind === 'trip') {
      title = '🚌 ' + T('የዛሬ ጉዞ', "Today's trip");
      body = '<div class="qa-grid"><select id="qaPart" class="field-input" style="grid-column:1/-1"><option value="m">' + T('ጠዋት', 'Morning') + '</option><option value="e">' + T('ማታ', 'Evening') + '</option><option value="s">' + T('ልዩ ትእዛዝ', 'Special') + '</option></select>' +
        '<b style="grid-column:1/-1">🟢 ' + T('መነሻ', 'Start') + '</b>' +
        '<input id="qaST" type="text" class="field-input" placeholder="' + T('መነሻ ሰዓት', 'Start time') + '"><button type="button" class="btn btn-outline qa-now" data-for="qaST">🕒 ' + T('አሁን', 'Now') + '</button>' +
        '<input id="qaS" type="number" inputmode="decimal" class="field-input" style="grid-column:1/-1" placeholder="' + T('መነሻ ኪ.ሜ', 'Start km') + '">' +
        '<b class="qa-end" style="grid-column:1/-1">🏁 ' + T('መጨረሻ (በኋላ መሙላት ይቻላል)', 'End (can be filled later)') + '</b>' +
        '<input id="qaET" type="text" class="field-input" placeholder="' + T('መጨረሻ ሰዓት', 'End time') + '"><button type="button" class="btn btn-outline qa-now" data-for="qaET">🕒 ' + T('አሁን', 'Now') + '</button>' +
        '<input id="qaE" type="number" inputmode="decimal" class="field-input" style="grid-column:1/-1" placeholder="' + T('መጨረሻ ኪ.ሜ', 'End km') + '">' +
        '</div>';
    } else if (kind === 'fuel') {
      title = '⛽ ' + T('ነዳጅ', 'Fuel');
      body = '<div class="qa-grid"><select id="qaType" class="field-input"><option value="ናፍታ">' + T('ናፍታ', 'Diesel') + '</option><option value="ቤንዚን">' + T('ቤንዚን', 'Petrol') + '</option></select><input id="qaKm" type="number" inputmode="decimal" class="field-input" placeholder="' + T('ኪ.ሜ ንባብ', 'Odometer') + '">' +
        '<input id="qaL" type="number" inputmode="decimal" step="0.01" class="field-input" placeholder="' + T('ሊትር', 'Litres') + '"><input id="qaPr" type="number" inputmode="decimal" step="0.01" class="field-input" placeholder="' + T('የሊትር ዋጋ', 'Price / L') + '"></div><div id="qaTot" style="font-weight:800;text-align:center"></div>';
    } else {
      title = '💳 ' + T('ክፍያ', 'Payment');
      body = '<div class="qa-grid"><input id="qaCode" type="text" class="field-input" placeholder="' + T('ኮድ / ስም', 'Code / name') + '"><input id="qaAmt" type="number" inputmode="decimal" class="field-input" placeholder="' + T('መጠን (ብር)', 'Amount (birr)') + '"><input id="qaTx" type="text" class="field-input" style="grid-column:1/-1" placeholder="' + T('ደረሰኝ (Tx ID)', 'Receipt (Tx ID)') + '"></div>';
    }
    var m = document.createElement('div'); m.id = 'qaModal'; m.className = 'modal-backdrop open'; m.setAttribute('role', 'dialog');
    m.innerHTML = '<div class="modal-box"><h3>' + title + '</h3><p>' + T('ቀን፦ ', 'Date: ') + dateTxt + '</p>' + body +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn btn-outline" id="qaCancel">' + T('ተው', 'Cancel') + '</button><button type="button" class="btn btn-sky" id="qaSave">' + T('አስቀምጥ', 'Save') + '</button></div></div>';
    document.body.appendChild(m);
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    $('#qaCancel').onclick = function () { m.remove(); };
    if (kind === 'trip') {
      var rows = jget(P() + 'log_' + td.y + '_' + pad(td.m), {});
      var fill = function () {
        var p = $('#qaPart').value, r = rows[td.d] || {}, special = p === 's';
        $('#qaST').value = r[special ? 'sTime' : p + 'StartTime'] || '';
        $('#qaS').value = r[p + 'StartKm'] || '';
        $('#qaE').value = r[p + 'EndKm'] || '';
        $('#qaET').value = special ? '' : (r[p + 'EndTime'] || '');
        $('#qaET').style.display = $('[data-for="qaET"]').style.display = special ? 'none' : '';
        if (!$('#qaS').value) {
          var last = 0;
          Object.keys(rows).forEach(function (d) { if (+d <= td.d) ['mEndKm', 'eEndKm', 'sEndKm'].forEach(function (f) { last = Math.max(last, num(rows[d][f])); }); });
          if (last) $('#qaS').value = last;
        }
      };
      $('#qaPart').value = new Date().getHours() < 12 ? 'm' : 'e';
      $('#qaPart').onchange = fill; fill();
      Array.prototype.forEach.call(m.querySelectorAll('.qa-now'), function (btn) {
        btn.onclick = function () { var n = new Date(); $('#' + btn.dataset.for).value = ((n.getHours() + 6) % 12 || 12) + ':' + pad(n.getMinutes()); };
      });
    }
    if (kind === 'fuel') { var upd = function () { $('#qaTot').textContent = (num($('#qaL').value) * num($('#qaPr').value)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + T('ብር', 'birr'); }; $('#qaL').oninput = upd; $('#qaPr').oninput = upd; }
    $('#qaSave').onclick = function () { if (saveQuick(kind, td, dateTxt)) { m.remove(); setTimeout(function () { location.reload(); }, 1400); } };
  }
  function saveQuick(kind, td, dateTxt) {
    var pad2 = pad;
    if (kind === 'trip') {
      var part = $('#qaPart').value, s = $('#qaS').value.trim(), e = $('#qaE').value.trim();
      var st = $('#qaST').value.trim(), et = $('#qaET').value.trim();
      if (!s && !e && !st && !et) { toast(T('ቢያንስ አንድ ነገር ይሙሉ', 'Fill at least one field'), true); return false; }
      if (s && e && num(e) < num(s)) { toast(T('መጨረሻ ከመነሻ ያንሳል!', 'End is below start!'), true); return false; }
      if (localStorage.getItem(P() + 'lock_' + td.y + '_' + pad2(td.m)) === '1' || localStorage.getItem(P() + 'lock_' + td.y + '_' + pad2(td.m)) === 'true') { toast(T('ወሩ ተቆልፏል!', 'Month is locked!'), true); return false; }
      var key = P() + 'log_' + td.y + '_' + pad2(td.m), rows = jget(key, {}), r = rows[td.d] || {};
      r[part + 'StartKm'] = s; r[part + 'EndKm'] = e;
      if (part === 's') r.sTime = st; else { r[part + 'StartTime'] = st; r[part + 'EndTime'] = et; }
      rows[td.d] = r; jset(key, rows);
    } else if (kind === 'fuel') {
      var l = num($('#qaL').value), u = num($('#qaPr').value);
      if (!l || !u) { toast(T('ሊትርና ዋጋ ያስገቡ', 'Enter litres and price'), true); return false; }
      var list = jget(P() + 'fuel', []);
      list.unshift({ year: td.y, month: td.m, date: dateTxt, fuelType: $('#qaType').value, liters: l, unitPrice: u, totalBirr: l * u, km: $('#qaKm').value.trim(), note: '' });
      jset(P() + 'fuel', list);
    } else {
      var code = $('#qaCode').value.trim(), amt = num($('#qaAmt').value), tx = $('#qaTx').value.trim();
      if (!code || !amt || !tx) { toast(T('ኮድ፣ መጠንና ደረሰኝ ያስገቡ', 'Enter code, amount and receipt'), true); return false; }
      var pays = jget(P() + 'payments', []);
      if (pays.some(function (x) { return String(x.txId || '').toLowerCase() === tx.toLowerCase(); })) { toast(T('የተደገመ ደረሰኝ ቁጥር!', 'Duplicate receipt number!'), true); return false; }
      var rec = { code: code, amount: String(amt), date: dateTxt, txId: tx, note: '' };
      pays.unshift(rec); jset(P() + 'payments', pays);
    }
    toast(T('ተቀምጧል ✓', 'Saved ✓')); return true;
  }

  /* ================= 6. ትርጉም (እንግሊዝኛ) ================= */
  var EXTRA = ('ቀን (ታኅሣሥ 5)=Date (e.g. Tahsas 5)|ጠቅላላ፦=Total:|ብር=birr|ኪ.ሜ=km|የወራት ኪሎሜትር ንጽጽር ግራፍ=Monthly kilometres chart|ለተመረጠው ተሽከርካሪ የተመዘገቡ ወራት ንጽጽር።=Comparison of recorded months for the selected vehicle.|አጠቃላይ ኪ.ሜ (ሁሉም ወራት)=Total km (all months)|የልዩ ትእዛዝ ኪ.ሜ=Special trip km|ጠቅላላ ነዳጅና ጥገና=Total fuel & service|የወሩ ፍጆታ (KM / L)=Month economy (km/L)|ጠቅላላ ክፍያ (ገቢ)=Total payments (income)|በዚህ ወር የነዳጅ መዝገብ የለም።=No fuel records this month.|በዚህ ወር የጥገና መዝገብ የለም።=No service records this month.|ግራፍ ለማሳየት የኪሎሜትር ንባቦችን ያስገቡ።=Enter km readings to show the chart.|የወሩ ማስታወሻ=Month notes|ተሽከርካሪ ጨምር=Add vehicle|ተሽከርካሪ አስተዳድር=Manage vehicles|ዕረፍት=Rest day|በዓል=Holiday|እንቅስቃሴ የለም=No activity|ትምህርት ዝግ ነው=School closed|መኪናው ጥገና ላይ=Vehicle in repair|ሌላ…=Other…|ልዩ ትእዛዝ የለም=No special trip|ዛሬ አልተንቀሳቀስኩም=Did not move today|ኪ.ሜ ጻፍ=Enter km|ትእዛዝ ጻፍ=Write order|ሁሉም ቅዳሜ/እሁድ ዕረፍት=All Sat/Sun rest|ሰኞ=Monday|ማክሰኞ=Tuesday|ረቡዕ=Wednesday|ሐሙስ=Thursday|አርብ=Friday|ቅዳሜ=Saturday|ዋጋ=Price|አስቀምጥ=Save|ሰርዝ=Delete|ቀን አልገባም=No date set|ክፍያ መዝግብ=Add payment|በራሱ ተቀምጧል=Saved|ተቀምጧል=Saved|ተሰርዟል=Deleted|ወሩ ተቆልፏል!=Month is locked!|የአሽከርካሪ ስም=Driver name|ስኩል ዲን / ኃላፊ=School dean / head|የአሽከርካሪ ፊርማ=Driver signature|የዲን ፊርማ=Dean signature|የነዳጅ መዝገብ ተቀምጧል=Fuel record saved|አዲስ ስሪት ተገኝቷል። መተግበሪያውን ዝጉና እንደገና ይክፈቱ።=A new version is available. Close and reopen the app.|ማከማቻው ሞልቷል!=Storage is full!|ፊርማ=Signature|የተሽከርካሪ ዝርዝር=Vehicle list').split('|');
  var D = {}; EXTRA.forEach(function (p) { var i = p.indexOf('='); if (i > 0) D[p.slice(0, i)] = p.slice(i + 1); });
  function trExtra(root) {
    if (!EN || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n = root.nodeType === 3 ? root : w.nextNode();
    for (; n; n = w.nextNode()) {
      var p = n.parentElement; if (!p || /SCRIPT|STYLE|TEXTAREA/.test(p.tagName)) continue;
      var k = n.nodeValue.trim(); if (!D[k]) continue;
      if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.value);
      n.nodeValue = n.nodeValue.replace(k, D[k]);
    }
    if (root.querySelectorAll) root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(function (e) {
      ['placeholder', 'aria-label', 'title'].forEach(function (a) { var v = e.getAttribute(a); if (v && D[v]) e.setAttribute(a, D[v]); });
    });
  }
  function startI18n() {
    if (!EN) return;
    document.documentElement.lang = 'en';
    document.title = 'Fairway School - Vehicle Logbook v18';
    trExtra(document.body);
    new MutationObserver(function (list) { list.forEach(function (m) { m.type === 'characterData' ? trExtra(m.target) : m.addedNodes.forEach(trExtra); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ---------- መጀመር ---------- */
  function refresh() { renderAlerts(); renderCharts(); }
  function watchReminder() {
    var r = document.getElementById('backupReminder'); if (!r) return;
    var f = function () { document.body.classList.toggle('has-reminder', r.style.display !== 'none' && r.style.display !== ''); };
    new MutationObserver(f).observe(r, { attributes: true, attributeFilter: ['style'] }); f();
  }
  function init() {
    mkFab(); startI18n(); watchReminder();
    setTimeout(refresh, 250);
    document.querySelectorAll('.tab-btn[data-tab="dashboard"]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(refresh, 60); }); });
    var vs = document.getElementById('vehicleSelect'); if (vs) vs.addEventListener('change', function () { setTimeout(refresh, 120); });
    window.addEventListener('resize', function () { var p = document.getElementById('tab-dashboard'); if (p && p.classList.contains('active')) renderCharts(); });
    new MutationObserver(function () { var p = document.getElementById('tab-dashboard'); if (p && p.classList.contains('active')) renderCharts(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
