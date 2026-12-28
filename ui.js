(function () {
  const $ = s => document.querySelector(s), sheet = $('#menuSheet'), root = document.documentElement;
  if (!sheet) return;
  let en = false; try { en = localStorage.getItem('fws_lang') === 'en'; } catch (e) {}
  const css = document.createElement('style');
  css.textContent = `
  @keyframes aur{50%{background-position:100% 50%}}
  @keyframes up{from{opacity:0;transform:translateY(18px)}}
  @keyframes in{from{opacity:0;transform:translateX(40px)}}
  @keyframes glow{50%{box-shadow:0 0 22px #60a5fa}}
  .topbar{background:linear-gradient(120deg,#0b1026,#1e3a8a,#6d28d9,#0e7490)!important;background-size:300% 300%!important;animation:aur 12s ease infinite}
  .tab-panel.active .card,.tab-panel.active .table-card,.tab-panel.active .kpi-card{animation:up .5s ease backwards}
  button{transition:transform .15s,box-shadow .25s}button:active{transform:scale(.93)}
  .tab-btn.active{box-shadow:0 6px 18px rgba(79,70,229,.35)}
  .menu-sheet{position:fixed!important;top:0!important;bottom:0!important;right:0!important;left:auto!important;width:min(84vw,340px)!important;max-height:none!important;margin:0!important;border-radius:28px 0 0 28px!important;overflow-y:auto!important;transform:translateX(105%)!important;transition:transform .4s cubic-bezier(.2,.9,.25,1.1),visibility .4s;visibility:hidden;opacity:1!important}
  .menu-sheet.open{transform:none!important;visibility:visible}
  .menu-sheet.open>*{animation:in .4s ease backwards}
  .menu-sheet.open>:nth-child(3){animation-delay:.07s}.menu-sheet.open>:nth-child(n+4){animation-delay:.14s}
  .menu-sheet .mi-ic{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:14px;background:linear-gradient(135deg,#2563eb,#7c3aed)!important;color:#fff!important;box-shadow:0 5px 12px rgba(79,70,229,.4)}
  #themeBtn{display:none!important}
  #uiHero{margin:6px 0 10px;padding:14px;border-radius:22px;text-align:center;color:#fff;background:linear-gradient(135deg,#111c44,#4c1d95)}
  #uiClock{font-size:2.1rem;font-weight:800;margin-bottom:10px}
  .uiRow{display:flex;justify-content:center;align-items:center;gap:14px}
  .uiPow{width:58px;height:58px;border-radius:50%;border:2px solid #64748b;background:#1e293b;color:#94a3b8;display:flex;align-items:center;justify-content:center;cursor:pointer}
  [data-theme="dark"] .uiPow{color:#fff;border-color:#93c5fd;background:radial-gradient(circle,#3b82f6,#1d4ed8);animation:glow 2s infinite}
  .uiLang{position:relative;display:flex;padding:4px;border-radius:30px;background:rgba(255,255,255,.14)}
  .uiLang i{position:absolute;top:4px;bottom:4px;left:4px;width:46px;border-radius:30px;background:#fbbf24;transition:transform .35s}
  .uiLang.am i{transform:translateX(46px)}
  .uiLang button{position:relative;width:46px;height:34px;border:0;background:none;color:#fff;font-weight:800;cursor:pointer}
  .uiLang:not(.am) button:nth-of-type(1),.uiLang.am button:nth-of-type(2){color:#111827}
  .topbar .uiRow{margin-top:10px;justify-content:space-between;color:#fff}.topbar .uiPow{width:42px;height:42px}
  @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
  @media print{.uiRow,#uiHero{display:none!important}}`;
  document.head.appendChild(css);

  const power = '<button type="button" class="uiPow" aria-label="Dark mode"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 3v8"/><path d="M6.3 7a8 8 0 1 0 11.4 0"/></svg></button>';
  const lang = '<div class="uiLang' + (en ? '' : ' am') + '"><i></i><button type="button" data-l="en">EN</button><button type="button" data-l="am">አማ</button></div>';
  const hero = document.createElement('div'); hero.id = 'uiHero';
  hero.innerHTML = '<div id="uiClock"></div><div class="uiRow">' + power + lang + '</div>';
  const first = sheet.querySelector('.menu-item'); sheet.insertBefore(hero, first);
  const bar = document.createElement('div'); bar.className = 'uiRow'; bar.innerHTML = power + lang;
  $('.topbar-main').after(bar);
  document.querySelectorAll('.uiPow').forEach(b => b.onclick = () => {
    const t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', t); try { localStorage.setItem('fws_theme', t); } catch (e) {}
  });
  document.querySelectorAll('.uiLang button').forEach(b => b.onclick = () => {
    if ((b.dataset.l === 'en') === en) return;
    localStorage.setItem('fws_lang', b.dataset.l); location.reload();
  });
  const tick = () => $('#uiClock').textContent = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  tick(); setInterval(tick, 10000);
  const add = (icon, text, tab) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'menu-item';
    b.innerHTML = '<span class="mi-ic">' + icon + '</span><span>' + text + '</span>';
    b.onclick = () => { $('.tab-btn[data-tab="' + tab + '"]').click(); $('#menuCloseBtn').click(); };
    sheet.insertBefore(b, first);
  };
  [['📒', 'መዝገብ', 'logbook'], ['⛽', 'ነዳጅና ጥገና', 'fuel'], ['💳', 'ክፍያ', 'payments'], ['📊', 'ማጠቃለያ', 'dashboard']].forEach(t => add(...t));
  if (!en) return;

  const D = {};
  `ፌርዌይ ስኩል=Fairway School|ምናሌ=Menu|ስልክ ላይ ጫን (Install)=Install on phone|ዳርክ ሞድ=Dark mode|PIN ቁልፍ=PIN lock|Backup አውርድ=Download backup|Restore (መልስ)=Restore|የወሩን መረጃ አጽዳ=Clear this month|ዝጋ=Close|መዝገብ=Logbook|ነዳጅና ጥገና=Fuel & Service|ክፍያ=Payments|ማጠቃለያ=Summary|አጽዳ=Clear|የአሽከርካሪና ታርጋ ዝርዝር ▾=Driver & plate ▾|የአሽከርካሪው ስም=Driver name|ታርጋ ቁጥር=Plate number|ሙሉ ስም=Full name|የተመረጠው ወር=Selected month|ጠዋት=Morning|ማታ=Evening|ጠዋት ሰርቪስ ድምር=Morning total|ማታ ሰርቪስ ድምር=Evening total|የወሩ ጠቅላላ ድምር=Month total|ጠቅላላ=Total|ጠቅላላ፦=Total:|ድምር=Total|ድምር፦=Total:|ኪ.ሜ=km|ሰኞ–ቅዳሜ=Mon–Sat|እሁድ=Sunday|መነሻ ኪ.ሜ በራሱ ሙላ=Auto-fill start km|የወር መዝገብ PDF=Month PDF|ክፍት ነው=Open|ተቆልፏል=Locked|ወሩን ቆልፍ=Lock month|ቁልፉን ክፈት=Unlock|ቀን=Date|መነሻ=Start|መጨረሻ=End|ሰዓት=Time|ኪ.ሜ ድምር=Total km|የዕለቱ ጠቅላላ=Day total|ትእዛዝ የሰጠው=Ordered by|ከሰርቪስ ውጪ ልዩ ትእዛዞች=Special trips|ጠዋት ሰርቪስ (1ኛ - 3ኛ ዙር)=Morning runs (1–3)|ማታ ሰርቪስ (1ኛ - 3ኛ ዙር)=Evening runs (1–3)|የዘይት ቅያሬ እና ሰርቪስ አስታዋሽ=Oil change & service reminder|ገደብ (በየ):=Every:|የመጨረሻ ሰርቪስ ኪ.ሜ:=Last service km:|የመጨረሻ ሰርቪስ ኪ.ሜ=Last service km|የአሁኑ ከፍተኛ ኪ.ሜ=Current km|ለቀጣይ ሰርቪስ የሚቀረው=Left until service|ሰርቪስ ደርሷል!=Service is due!|ሰርቪስ ሊደርስ ነው!=Service soon!|መጀመሪያ የመጨረሻ ሰርቪስ ኪ.ሜ ያስገቡ=Enter last service km first|የነዳጅ መመዝገቢያ (Fuel Log)=Fuel log|የነዳጅ PDF=Fuel PDF|ጠቅላላ ሊትር=Total litres|አማካይ ዋጋ/L=Avg price/L|ጠቅላላ ብር=Total birr|ፍጆታ (KM / L)=Economy (km/L)|ናፍታ=Diesel|ቤንዚን=Petrol|ሊትር=Litres|የሊትር ዋጋ (ብር)=Price per litre|ኪ.ሜ ንባብ=Odometer|ማስታወሻ / ማደያ=Note / station|ብር=birr|+ ነዳጅ መዝግብ=+ Add fuel|ዓይነት=Type|ዋጋ/L=Price/L|ማስታወሻ=Note|ጥገናና የሰርቪስ ዕቃዎች=Maintenance & parts|የሰርቪስ PDF=Service PDF|የዕቃዎች ድምር=Parts total|የጋራዥ/ሠራተኛ=Labour|ጠቅላላ ወጪ=Total cost|የዘይት ቅያሬ=Oil change|ጎማ=Tyres|ብሬክ=Brakes|አጠቃላይ ሰርቪስ=Full service|ሌላ ጥገና=Other repair|የጋራዥ ዋጋ=Labour cost|የተጠቀምንባቸው ዕቃዎች ዝርዝር=Parts used|+ ዕቃ ጨምር=+ Add part|+ ጥገና መዝግብ=+ Add service|ዕቃዎች=Parts|ጋራዥ=Garage|ጠቅላላ የተመዘገበ ክፍያ=Total payments|ኮድ / ስም=Code / name|መጠን (ብር)=Amount (birr)|ደረሰኝ (Tx ID)=Receipt (Tx ID)|+ ክፍያ መዝግብ=+ Add payment|ኮድ=Code|መጠን=Amount|የወሩ ማስታወሻ (Notes)=Month notes|በራሱ ተቀምጧል=Saved|CSV አውርድ=Download CSV|Telegram / WhatsApp ላክ=Share to Telegram / WhatsApp|ተው=Cancel|አዎ=Yes|አዎ፣ አጽዳ=Yes, clear|እርግጠኛ ነዎት?=Are you sure?|አሁን Backup አድርግ=Back up now|በኋላ=Later|ቀላል ገጽታ=Light mode|ተሽከርካሪ=Vehicle|ወር=Month|ዓ.ም=Year`
    .split('|').forEach(p => { const i = p.indexOf('='); D[p.slice(0, i)] = p.slice(i + 1); });
  const tr = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n = root.nodeType === 3 ? root : w.nextNode();
    for (; n; n = w.nextNode()) {
      const k = n.nodeValue.trim(), p = n.parentElement;
      if (!D[k] || !p || /SCRIPT|STYLE|TEXTAREA/.test(p.tagName)) continue;
      if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.value);
      n.nodeValue = n.nodeValue.replace(k, D[k]);
    }
    if (root.querySelectorAll) root.querySelectorAll('[placeholder]').forEach(e => { if (D[e.placeholder]) e.placeholder = D[e.placeholder]; });
  };
  tr(document.body);
  new MutationObserver(list => list.forEach(m => m.type === 'characterData' ? tr(m.target) : m.addedNodes.forEach(tr)))
    .observe(document.body, { childList: true, subtree: true, characterData: true });
})();
