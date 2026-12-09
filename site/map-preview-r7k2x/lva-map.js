/* LVA Mayan Stucco project map. <lva-map mode="home|projects" link="/map-preview-r7k2x/projects">
   Self-contained: no third-party requests. Reads window.LVA_PROJECTS and window.LVA_GEO.
   Lives in a shadow root so the page runtime never touches its contents. */
(function () {
  'use strict';
  var PINK = '#E7286F', PINK2 = '#F4689C', INK = '#121216';
  var CATS = ['Commercial', 'Residential Tract', 'Residential Custom'];

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var CSS = `
:host{display:block;container-type:inline-size;font-family:'Jost',system-ui,sans-serif;color:#fff}
*{box-sizing:border-box}
a{color:inherit;text-decoration:none}
.sec{position:relative;background:${INK};overflow:hidden}
.wrap{max-width:1440px;margin:0 auto}
.eyebrow{display:flex;align-items:center;gap:14px;font-size:13px;letter-spacing:.32em;text-transform:uppercase;color:${PINK2};font-weight:500}
.eyebrow:before{content:'';width:36px;height:1px;background:${PINK2}}
h2{font-family:'Cinzel',serif;font-weight:400;font-size:clamp(40px,4.4vw,64px);line-height:1.06;margin:22px 0 0;letter-spacing:.01em}
h2 span{display:block;font-family:'Cormorant Garamond',serif;font-style:italic;text-transform:none;color:${PINK2};font-size:1.12em;letter-spacing:0}
.lede{font-size:18px;line-height:1.7;color:#C8C4CC;font-weight:300;margin:22px 0 0;max-width:470px}
.stats{display:flex;gap:34px;margin-top:30px}
.stat b{display:block;font-family:'Cinzel',serif;font-weight:400;font-size:38px;line-height:1;color:#fff}
.stat i{display:block;font-style:normal;font-size:11px;letter-spacing:.26em;text-transform:uppercase;color:#8E8A96;margin-top:10px}
.btn{display:inline-flex;align-items:center;gap:12px;height:54px;padding:0 30px;background:#C21C5A;color:#fff;font-size:13px;letter-spacing:.24em;text-transform:uppercase;font-weight:500;border:0;cursor:pointer}
.btn:hover{background:${PINK}}
.pill{display:inline-flex;align-items:center;gap:9px;height:34px;padding:0 16px;border:1px solid rgba(255,255,255,.22);border-radius:40px;background:rgba(18,18,22,.72);color:#fff;font:500 11px 'Jost',sans-serif;letter-spacing:.22em;text-transform:uppercase;cursor:pointer;backdrop-filter:blur(6px)}
.pill .d{width:7px;height:7px;border-radius:50%;background:#6E6A76}
.pill.on .d{background:${PINK};box-shadow:0 0 0 0 ${PINK};animation:pulse 1.8s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(231,40,111,.7)}70%{box-shadow:0 0 0 9px rgba(231,40,111,0)}100%{box-shadow:0 0 0 0 rgba(231,40,111,0)}}

/* map */
.map{position:relative;overflow:hidden;background:#141418;touch-action:none;cursor:grab;user-select:none}
.map.drag{cursor:grabbing}
.map canvas{position:absolute;inset:0;width:100%;height:100%}
.ov{position:absolute;inset:0;pointer-events:none}
.city{position:absolute;transform:translate(-50%,-50%);font-size:10.5px;letter-spacing:.26em;text-transform:uppercase;color:#7E7A86;white-space:nowrap;font-weight:500}
.pin{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;border:3px solid ${PINK};box-shadow:0 0 0 5px rgba(231,40,111,.18),0 0 18px 4px rgba(231,40,111,.55);pointer-events:auto;cursor:pointer;transition:transform .2s}
.pin:hover{transform:scale(1.25)}
.pin.act{background:${PINK};border-color:#fff;transform:scale(1.35);animation:pulse 1.8s infinite}
.pin.dim{opacity:.25}
.clu{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:${INK};border:2px solid ${PINK};color:#fff;font:600 12px 'Jost',sans-serif;display:flex;align-items:center;justify-content:center;pointer-events:auto;cursor:pointer;box-shadow:0 0 22px 4px rgba(231,40,111,.5)}
.clu.act{background:${PINK}}
.tag{position:absolute;transform:translate(-50%,calc(-100% - 18px));background:#fff;color:${INK};font:600 12.5px 'Jost',sans-serif;padding:6px 11px;white-space:nowrap;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.4)}
.tag:after{content:'';position:absolute;left:50%;bottom:-5px;margin-left:-5px;border:5px solid transparent;border-bottom:0;border-top-color:#fff}
.ctrls{position:absolute;right:18px;bottom:18px;display:flex;flex-direction:column;gap:6px;z-index:3}
.ctrls button{width:36px;height:36px;border:1px solid rgba(255,255,255,.2);background:rgba(18,18,22,.8);color:#fff;font:400 18px 'Jost',sans-serif;cursor:pointer}
.ctrls button:hover{border-color:${PINK2}}
.tl{position:absolute;left:20px;bottom:20px;z-index:3;display:flex;gap:8px;align-items:center}
.legend{position:absolute;left:20px;top:20px;z-index:3;display:flex;flex-direction:column;gap:8px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#B9B5C0;background:rgba(18,18,22,.72);padding:12px 14px;border:1px solid rgba(255,255,255,.08)}
.legend span{display:flex;align-items:center;gap:10px}
.legend .jd{width:12px;height:12px;border-radius:50%;background:#C21C5A;border:1.5px solid rgba(255,190,214,.85)}
.legend .fp{width:11px;height:11px;border-radius:50%;background:#fff;border:2.5px solid ${PINK}}
.mark{position:absolute;right:20px;top:18px;width:30px;opacity:.85;z-index:3}
.cc{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#E7286F,#B0174F);border:2px solid rgba(255,190,214,.85);color:#fff;display:flex;align-items:center;justify-content:center;font:500 15px 'Cinzel',serif;pointer-events:auto;cursor:pointer;box-shadow:0 0 0 6px rgba(231,40,111,.12),0 8px 24px rgba(0,0,0,.45);transform:translate(-50%,-50%);transition:opacity .3s,background .3s,box-shadow .2s}
.cc:hover{box-shadow:0 0 0 8px rgba(231,40,111,.22),0 8px 24px rgba(0,0,0,.45)}
.cc.sm{font-size:12px}
.cc.ghost{background:rgba(231,40,111,.08);border-color:rgba(244,104,156,.45);color:rgba(255,255,255,.7);box-shadow:none}
.cc.on{border-color:#fff;box-shadow:0 0 0 8px rgba(255,255,255,.14)}
.ccn{position:absolute;transform:translate(-50%,0);font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:#D6D2DA;white-space:nowrap;font-weight:600;text-shadow:0 1px 6px #000}
.rank{list-style:none;margin:0;padding:0;border-top:1px solid rgba(255,255,255,.1)}
.rank li{display:flex;justify-content:space-between;align-items:center;padding:11px 2px;border-bottom:1px solid rgba(255,255,255,.08);font-size:15px;color:#E4E0E8;cursor:pointer}
.rank li:hover{color:#fff}
.rank li b{font-family:'Cinzel',serif;font-weight:400;font-size:17px;color:${PINK2}}
.rank li.more{color:${PINK2};font-size:12px;letter-spacing:.2em;text-transform:uppercase;cursor:default}

/* project card */
.card{display:flex;gap:16px;align-items:stretch;background:#1A1A20;border:1px solid rgba(255,255,255,.08);cursor:pointer;transition:border-color .2s,background .2s;position:relative}
.card:hover{border-color:rgba(244,104,156,.45)}
.card.act{border-color:${PINK};background:#202027}
.card .ph{width:132px;flex:none;background:#222 center/cover no-repeat;position:relative}
.card .bd{padding:14px 16px 14px 0;min-width:0;display:flex;flex-direction:column;justify-content:center}
.card .nm{font-weight:500;font-size:16px;line-height:1.3;color:#fff}
.card .mt{font-size:12.5px;color:#9C98A4;margin-top:5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.card .mt .dot{width:6px;height:6px;border-radius:50%;background:${PINK}}
.cr{position:absolute;left:6px;bottom:5px;font-size:9.5px;color:#fff;background:rgba(0,0,0,.55);padding:1px 5px;letter-spacing:.02em}

/* HOME desktop */
.home .grid{display:grid;grid-template-columns:minmax(380px,40%) 1fr;min-height:720px}
.home .left{padding:110px 64px 90px max(40px,calc((100vw - 1440px)/2 + 64px));display:flex;flex-direction:column;position:relative;z-index:2}
.home .grid .map{min-height:720px}
.home .feat{margin-top:38px}
.home .feat .lab{font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:#8E8A96;margin-bottom:12px;display:flex;justify-content:space-between}
.home .feat .card{min-height:112px}
.home .feat .card .ph{width:160px}
.home .go{margin-top:30px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.fade{position:absolute;top:0;bottom:0;left:0;width:90px;background:linear-gradient(90deg,${INK},rgba(18,18,22,0));pointer-events:none;z-index:2}

/* PROJECTS desktop */
.proj .grid{display:grid;grid-template-columns:1fr 520px;height:820px;border-top:1px solid rgba(255,255,255,.06)}
.proj .map{height:100%}
.proj .rail{display:flex;flex-direction:column;min-height:0;background:#17171C;border-left:1px solid rgba(255,255,255,.06)}
.proj .rh{padding:34px 34px 22px}
.proj .rh h3{font-family:'Cinzel',serif;font-weight:400;font-size:34px;margin:10px 0 0;line-height:1.1}
.proj .rh p{margin:8px 0 0;color:#9C98A4;font-size:14px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}
.chip{height:34px;padding:0 15px;border:1px solid rgba(255,255,255,.18);border-radius:40px;background:transparent;color:#D6D2DA;font:500 11px 'Jost',sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer;white-space:nowrap}
.chip:hover{border-color:${PINK2}}
.chip.on{background:${PINK};border-color:${PINK};color:#fff}
.tgl{display:flex;align-items:center;gap:10px;margin-top:16px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#B9B5C0;cursor:pointer;background:none;border:0;padding:0;font-family:'Jost',sans-serif}
.tgl .sw{width:34px;height:18px;border-radius:20px;background:#3A3A42;position:relative;transition:background .2s}
.tgl .sw:after{content:'';position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .2s}
.tgl.on .sw{background:${PINK}}
.tgl.on .sw:after{left:18px}
.list{flex:1;overflow:auto;padding:4px 34px 34px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#3A3A42 transparent}
.list .card{min-height:96px}
.proj .head{padding:120px 40px 50px;max-width:1440px;margin:0 auto}

/* MOBILE (M1) */
.m{display:none}
@container (max-width: 860px){
  .d{display:none !important}
  .m{display:block}
  .msec{background:${INK};padding:70px 0 110px}
  .mhead{padding:0 22px 26px}
  .mhead h2{font-size:38px}
  .mhead .lede{font-size:16px}
  .mmap{height:56vh;min-height:360px;max-height:520px}
  .sheet{background:#17171C;border-top:1px solid rgba(255,255,255,.08);margin-top:-18px;position:relative;z-index:4;border-radius:18px 18px 0 0;padding:12px 0 20px}
  .grab{width:44px;height:4px;border-radius:4px;background:#45454E;margin:0 auto 14px}
  .mchips{display:flex;gap:8px;overflow-x:auto;padding:0 18px 14px;scrollbar-width:none}
  .mchips::-webkit-scrollbar{display:none}
  .rail2{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 calc(50% - 140px);scrollbar-width:none}
  .rail2::-webkit-scrollbar{display:none}
  .mc{flex:none;width:280px;scroll-snap-align:center;background:#1F1F26;border:1px solid rgba(255,255,255,.1);overflow:hidden;transition:transform .25s,opacity .25s;opacity:.55;transform:scale(.94)}
  .mc.act{opacity:1;transform:none;border-color:rgba(244,104,156,.6)}
  .rail2:not(.has) .mc{opacity:1;transform:none}
  .mc .ph{height:150px;background:#222 center/cover no-repeat;position:relative}
  .mc .bd{padding:13px 15px 15px}
  .mc .nm{font-weight:500;font-size:16.5px;line-height:1.25}
  .mc .mt{font-size:12.5px;color:#9C98A4;margin-top:4px}
  .mc .rw{display:flex;justify-content:space-between;align-items:center;margin-top:12px}
  .mc .cat{font-size:10px;letter-spacing:.16em;text-transform:uppercase;border:1px solid rgba(255,255,255,.2);border-radius:30px;padding:5px 10px;display:flex;align-items:center;gap:6px}
  .mc .cat:before{content:'';width:6px;height:6px;border-radius:50%;background:${PINK}}
  .mc .op{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:${PINK2};font-weight:600}
  .nav{display:flex;align-items:center;gap:14px;padding:16px 20px 0}
  .nav .cnt{font-size:12px;letter-spacing:.14em;color:#C8C4CC;font-weight:600;min-width:58px}
  .nav .bar{flex:1;height:2px;background:#34343C;position:relative}
  .nav .bar i{position:absolute;left:0;top:0;bottom:0;background:${PINK};transition:width .3s}
  .nav button{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font-size:16px;cursor:pointer}
  .mstats{display:flex;gap:26px;padding:0 22px 22px}
  .mstats .stat b{font-size:30px}
  .mgo{padding:22px 20px 0}
  .mgo .btn{width:100%;justify-content:center}
  .tl{left:14px;bottom:30px}
  .legend{left:12px;top:12px;padding:9px 11px;font-size:9.5px;gap:6px}
  .ctrls{right:12px;bottom:30px}
  .mark{display:none}
}
`;

  class LvaMap extends HTMLElement {}

  LvaMap.prototype.connectedCallback = function () {
    if (this._init) return; this._init = true;
    var self = this;
    this.mode = this.getAttribute('mode') || 'home';
    this.link = this.getAttribute('link') || '/projects';
    this.P = (window.LVA_PROJECTS || []).map(function (p) { var o = Object.assign({}, p); o.xy = self.proj(p.lat, p.lng); return o; });
    this.G = window.LVA_GEO;
    this.C = (this.G.jobCities || []).map(function (c) { var o = Object.assign({}, c); o.xy = self.proj(c.lat, c.lng); return o; });
    this.city = null;
    this.filter = 'All'; this.showDots = true; this.active = null; this.touring = true; this.maps = [];
    var root = this.attachShadow({ mode: 'open' });
    root.appendChild(el('style', null, CSS));
    this.root = root;
    if (this.mode === 'home') this.buildHome(); else this.buildProjects();
    // start tour when visible
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { self.visible = e.isIntersecting; if (self.visible && self.touring) self.startTour(); else self.pauseTour(); }); }, { threshold: 0.35 });
    io.observe(this);
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (this.mode === 'projects' && h && this.byslug(h)) {
      this.touring = false; this.updateTourPills();
      setTimeout(function () { self.select(h, { fly: true, scroll: true }); self.scrollIntoView({ behavior: 'smooth' }); }, 400);
    }
  };

  LvaMap.prototype.proj = function (lat, lng) { var o = (window.LVA_GEO || {}).origin; return [(lng - o.lng) * o.kx, (o.lat - lat) * o.ky]; };
  LvaMap.prototype.byslug = function (s) { for (var i = 0; i < this.P.length; i++) if (this.P[i].slug === s) return this.P[i]; return null; };
  LvaMap.prototype.visibleP = function () { var f = this.filter, c = this.city; return this.P.filter(function (p) { return (f === 'All' || p.cat === f) && (!c || p.city.indexOf(c.n) > -1); }); };
  LvaMap.prototype.href = function (p) { return this.link + '#' + p.slug; };

  /* ---------- builders ---------- */
  LvaMap.prototype.statsHTML = function () {
    return '<div class="stat"><b>' + this.G.jobsLabel + '</b><i>Finished jobs</i></div><div class="stat"><b>' + this.G.citiesLabel + '</b><i>Cities</i></div><div class="stat"><b>' + this.P.length + '</b><i>Featured projects</i></div>';
  };
  LvaMap.prototype.buildHome = function () {
    var self = this, R = this.root;
    var sec = el('section', 'sec home');
    // desktop
    var d = el('div', 'd'); var g = el('div', 'grid');
    var left = el('div', 'left');
    left.innerHTML = '<div class="eyebrow">Where we have worked</div>' +
      '<h2>Walls across<span>Dallas Fort Worth.</span></h2>' +
      '<p class="lede">Each circle counts the LVA Mayan Stucco jobs we have finished in that city. Zoom in and the pins open projects you can see on this site, with photos and films.</p>' +
      '<div class="stats">' + this.statsHTML() + '</div>' +
      '<div class="feat"><div class="lab"><span class="lb">Now showing</span><span class="ix"></span></div><div class="slot"></div></div>' +
      '<div class="go"><a class="btn" href="' + this.link + '">Explore every project <span>&rarr;</span></a></div>';
    var mapBox = el('div', 'map');
    g.appendChild(left); g.appendChild(mapBox); d.appendChild(g);
    var fade = el('div', 'fade'); mapBox.appendChild(fade);
    sec.appendChild(d);
    this.homeSlot = left.querySelector('.slot'); this.homeIx = left.querySelector('.ix');
    this.addMap(mapBox, { legend: true });
    // mobile
    sec.appendChild(this.buildMobile(true));
    R.appendChild(sec);
    this.showOverviewCard();
    this.maps.forEach(function (m) { self.fitAll(m, false); });
  };
  LvaMap.prototype.showOverviewCard = function () {
    if (!this.homeSlot) return;
    var self = this;
    this.homeIx.textContent = 'Finished jobs';
    var top = this.C.slice(0, 5), rest = this.C.slice(5), restN = rest.reduce(function (a, c) { return a + c.jobs; }, 0);
    var ul = el('ul', 'rank');
    top.forEach(function (c) { var li = el('li', null, '<span>' + esc(c.n) + '</span><b>' + c.jobs + '</b>'); li.onclick = function () { self.stopTour(); self.cityFocus(c); }; ul.appendChild(li); });
    ul.appendChild(el('li', 'more', '<span>+ ' + rest.length + ' more cities</span><b>' + restN + '</b>'));
    this.homeSlot.innerHTML = ''; this.homeSlot.appendChild(ul);
  };

  LvaMap.prototype.buildProjects = function () {
    var self = this, R = this.root;
    var sec = el('section', 'sec proj');
    var d = el('div', 'd'); var g = el('div', 'grid');
    var mapBox = el('div', 'map');
    var rail = el('div', 'rail');
    rail.innerHTML = '<div class="rh"><div class="eyebrow">Project map</div><h3><span class="n"></span> projects</h3><p>' + this.G.jobsLabel + ' finished jobs across ' + this.G.citiesLabel + ' cities</p><div class="chips"></div><button class="tgl on" type="button"><span class="sw"></span>Show finished jobs by city</button></div><div class="list"></div>';
    g.appendChild(mapBox); g.appendChild(rail); d.appendChild(g); sec.appendChild(d);
    this.railN = rail.querySelector('.n'); this.listEl = rail.querySelector('.list');
    this.buildChips(rail.querySelector('.chips'));
    var tg = rail.querySelector('.tgl');
    tg.onclick = function () { self.showDots = !self.showDots; tg.classList.toggle('on', self.showDots); self.redraw(); };
    this.addMap(mapBox, { legend: true });
    sec.appendChild(this.buildMobile(false));
    R.appendChild(sec);
    this.renderList();
    this.maps.forEach(function (m) { self.fitAll(m, false); });
  };

  LvaMap.prototype.buildChips = function (box) {
    var self = this; this.chipBoxes = this.chipBoxes || []; if (this.chipBoxes.indexOf(box) < 0) this.chipBoxes.push(box);
    var opts = ['All'].concat(CATS);
    box.innerHTML = '';
    opts.forEach(function (o) {
      var n = o === 'All' ? self.P.length : self.P.filter(function (p) { return p.cat === o; }).length;
      var b = el('button', 'chip' + (self.filter === o ? ' on' : ''), esc(o) + ' (' + n + ')'); b.type = 'button';
      b.onclick = function () { self.setFilter(o); };
      box.appendChild(b);
    });
  };
  LvaMap.prototype.setFilter = function (o) {
    var self = this; this.filter = o; this.stopTour();
    this.chipBoxes.forEach(function (b) { self.buildChips(b); });
    this.renderCityChip();
    this.renderList();
    var vp = this.visibleP();
    if (this.active && vp.indexOf(this.active) < 0) this.active = null;
    this.maps.forEach(function (m) { self.fitAll(m, true); });
    if (this.mrail) this.renderMCards();
  };

  LvaMap.prototype.cardHTML = function (p) {
    return '<div class="ph" style="background-image:url(' + p.photo + ')">' + (p.credit ? '<span class="cr">&copy; ' + esc(p.credit) + '</span>' : '') + '</div>' +
      '<div class="bd"><div class="nm">' + esc(p.name) + '</div><div class="mt"><span class="dot"></span>' + esc(p.city) + ' &middot; ' + esc(p.cat) + '</div></div>';
  };
  LvaMap.prototype.renderList = function () {
    if (!this.listEl) return;
    var self = this, vp = this.visibleP();
    this.railN.textContent = vp.length;
    this.listEl.innerHTML = '';
    this.cardEls = {};
    vp.forEach(function (p) {
      var c = el('div', 'card' + (self.active === p ? ' act' : ''), self.cardHTML(p));
      c.onclick = function () { self.stopTour(); self.select(p.slug, { fly: true }); };
      c.onmouseenter = function () { self.hover = p; self.redraw(); };
      c.onmouseleave = function () { self.hover = null; self.redraw(); };
      self.cardEls[p.slug] = c; self.listEl.appendChild(c);
    });
  };

  LvaMap.prototype.buildMobile = function (home) {
    var self = this;
    var m = el('div', 'm msec');
    if (home) m.innerHTML = '<div class="mhead"><div class="eyebrow">Where we have worked</div><h2>Walls across<span>Dallas Fort Worth.</span></h2><p class="lede">Each circle counts the LVA Mayan Stucco jobs we have finished in that city. Swipe the projects to fly the map.</p></div><div class="mstats">' + this.statsHTML() + '</div>';
    var mapBox = el('div', 'map mmap');
    m.appendChild(mapBox);
    var sheet = el('div', 'sheet');
    sheet.innerHTML = '<div class="grab"></div>' + (home ? '' : '<div class="mchips"></div>') + '<div class="rail2"></div><div class="nav"><span class="cnt"></span><span class="bar"><i></i></span><button type="button" class="pv" aria-label="Previous">&#8249;</button><button type="button" class="nx" aria-label="Next">&#8250;</button></div>' + (home ? '<div class="mgo"><a class="btn" href="' + this.link + '">Explore every project &rarr;</a></div>' : '');
    m.appendChild(sheet);
    if (!home) this.buildChips(sheet.querySelector('.mchips'));
    this.mrail = sheet.querySelector('.rail2'); this.mcnt = sheet.querySelector('.cnt'); this.mbar = sheet.querySelector('.bar i');
    sheet.querySelector('.pv').onclick = function () { self.stopTour(); self.step(-1); };
    sheet.querySelector('.nx').onclick = function () { self.stopTour(); self.step(1); };
    var t;
    this.mrail.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        if (self._progScroll) return;
        var r = self.mrail.getBoundingClientRect(), mid = r.left + r.width / 2, best = null, bd = 1e9;
        self.mrail.querySelectorAll('.mc').forEach(function (c) { var b = c.getBoundingClientRect(), dd = Math.abs(b.left + b.width / 2 - mid); if (dd < bd) { bd = dd; best = c; } });
        if (best && best.dataset.slug !== (self.active && self.active.slug)) self.select(best.dataset.slug, { fly: true, noScroll: true });
      }, 120);
    }, { passive: true });
    this.mrail.addEventListener('touchstart', function () { self.stopTour(); }, { passive: true });
    this.addMap(mapBox, { legend: true, mobile: true });
    this.renderMCards();
    return m;
  };
  LvaMap.prototype.renderMCards = function () {
    var self = this, list = this.mode === 'home' ? this.tourList() : this.visibleP();
    this.mrail.innerHTML = '';
    list.forEach(function (p) {
      var c = el('div', 'mc' + (self.active === p ? ' act' : ''));
      c.dataset.slug = p.slug;
      c.innerHTML = '<div class="ph" style="background-image:url(' + p.photo + ')">' + (p.credit ? '<span class="cr">&copy; ' + esc(p.credit) + '</span>' : '') + '</div><div class="bd"><div class="nm">' + esc(p.name) + '</div><div class="mt">' + esc(p.city) + '</div><div class="rw"><span class="cat">' + esc(p.cat) + '</span><a class="op" href="' + self.href(p) + '">Open &#8599;</a></div></div>';
      c.onclick = function (e) { if (e.target.closest('a')) return; self.stopTour(); self.select(p.slug, { fly: true }); };
      self.mrail.appendChild(c);
    });
    this.updateNav();
  };
  LvaMap.prototype.updateNav = function () {
    if (!this.mcnt) return;
    var list = this.mode === 'home' ? this.tourList() : this.visibleP();
    this.mrail.classList.toggle('has', !!this.active);
    var i = Math.max(0, list.indexOf(this.active));
    this.mcnt.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
    this.mbar.style.width = ((i + 1) / list.length * 100) + '%';
  };

  /* ---------- map ---------- */
  LvaMap.prototype.addMap = function (box, opt) {
    var self = this;
    var m = { box: box, cv: el('canvas'), ov: el('div', 'ov'), cx: 0, cy: 0, s: 10, w: 0, h: 0, opt: opt };
    box.appendChild(m.cv); box.appendChild(m.ov);
    if (opt.legend) {
      var lg = el('div', 'legend', '<span><i class="jd"></i>Finished jobs, by city</span><span><i class="fp"></i>Featured project</span>');
      box.appendChild(lg);
    }
    var mk = el('img', 'mark'); mk.src = '/img/tri-pink.png'; mk.alt = ''; box.appendChild(mk);
    var tl = el('div', 'tl');
    var pill = el('button', 'pill on', '<span class="d"></span>Auto tour'); pill.type = 'button';
    pill.onclick = function (e) { e.stopPropagation(); if (self.touring) self.stopTour(); else { self.touring = true; self.updateTourPills(); self.startTour(true); } };
    tl.appendChild(pill); box.appendChild(tl);
    m.pill = pill;
    var ct = el('div', 'ctrls', '<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">&minus;</button><button type="button" aria-label="Show all" style="font-size:12px">&#9711;</button>');
    var bs = ct.querySelectorAll('button');
    bs[0].onclick = function (e) { e.stopPropagation(); self.stopTour(); self.flyTo(m, { cx: m.cx, cy: m.cy, s: m.s * 1.6 }, 450); };
    bs[1].onclick = function (e) { e.stopPropagation(); self.stopTour(); self.flyTo(m, { cx: m.cx, cy: m.cy, s: m.s / 1.6 }, 450); };
    bs[2].onclick = function (e) { e.stopPropagation(); self.stopTour(); self.fitAll(m, true); };
    box.appendChild(ct);
    // drag pan
    var st = null;
    box.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.pin,.clu,button,.pill')) return;
      self.stopTour(); st = { x: e.clientX, y: e.clientY, cx: m.cx, cy: m.cy }; box.classList.add('drag'); box.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', function (e) { if (!st) return; m.cx = st.cx - (e.clientX - st.x) / m.s; m.cy = st.cy - (e.clientY - st.y) / m.s; m.anim = null; self.draw(m); });
    function up() { st = null; box.classList.remove('drag'); }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !e.metaKey) return; // pinch-zoom on trackpads, ctrl+wheel; plain scroll keeps scrolling the page
      e.preventDefault(); self.stopTour();
      var r = box.getBoundingClientRect(), mx = e.clientX - r.left - m.w / 2, my = e.clientY - r.top - m.h / 2;
      var wx = m.cx + mx / m.s, wy = m.cy + my / m.s, f = Math.exp(-e.deltaY * 0.01);
      m.s = Math.max(2, Math.min(120, m.s * f)); m.cx = wx - mx / m.s; m.cy = wy - my / m.s; self.draw(m);
    }, { passive: false });
    new ResizeObserver(function () {
      var r = box.getBoundingClientRect(); if (!r.width) return;
      var first = !m.w; m.w = r.width; m.h = r.height;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      m.cv.width = Math.round(m.w * dpr); m.cv.height = Math.round(m.h * dpr); m.dpr = dpr;
      if (first) { if (self.active && self.mode === 'home') self.focus(m, self.active, false); else self.fitAll(m, false); }
      self.draw(m);
    }).observe(box);
    this.maps.push(m);
    return m;
  };

  LvaMap.prototype.bounds = function (list) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    list.forEach(function (p) { x0 = Math.min(x0, p.xy[0]); y0 = Math.min(y0, p.xy[1]); x1 = Math.max(x1, p.xy[0]); y1 = Math.max(y1, p.xy[1]); });
    return [x0, y0, x1, y1];
  };
  LvaMap.prototype.fitTarget = function (m, b, pad) {
    var w = Math.max(1, m.w), h = Math.max(1, m.h);
    var bw = Math.max(6, b[2] - b[0]), bh = Math.max(6, b[3] - b[1]);
    var lpad = (m.opt.mobile ? 0 : (this.mode === 'home' ? 0.16 : 0)) * w;
    var s = Math.min((w - lpad - pad * 2) / bw, (h - pad * 2) / bh);
    s = Math.max(2, Math.min(60, s));
    return { cx: (b[0] + b[2]) / 2 - lpad / 2 / s, cy: (b[1] + b[3]) / 2, s: s };
  };
  LvaMap.prototype.fitAll = function (m, anim) {
    var vp = this.visibleP().filter(function (p) { return p.city !== 'Eustace'; });
    if (!vp.length) vp = this.visibleP();
    var b = this.bounds(vp);
    // include the job dot core so the overview shows the full glow
    if (this.filter === 'All' && !this.city && this.showDots) { var cb = this.bounds(this.C.filter(function (c) { return c.n !== 'Eustace'; })); b = [Math.min(b[0], cb[0]), Math.min(b[1], cb[1]), Math.max(b[2], cb[2]), Math.max(b[3], cb[3])]; }
    var t = this.fitTarget(m, b, m.opt.mobile ? 28 : 60);
    if (anim) this.flyTo(m, t, 900); else { m.cx = t.cx; m.cy = t.cy; m.s = t.s; m.anim = null; this.draw(m); }
  };
  LvaMap.prototype.focus = function (m, p, anim) {
    var s = Math.max(19, Math.min(m.w, m.h) / 26);
    var lpad = (m.opt.mobile ? 0 : (this.mode === 'home' ? 0.16 : 0)) * m.w;
    var t = { cx: p.xy[0] - lpad / 2 / s, cy: p.xy[1] + (m.opt.mobile ? 0 : 0), s: s };
    if (anim) this.flyTo(m, t, 1300); else { m.cx = t.cx; m.cy = t.cy; m.s = t.s; this.draw(m); }
  };
  LvaMap.prototype.flyTo = function (m, t, dur) {
    var self = this, a = { cx: m.cx, cy: m.cy, s: m.s }, t0 = performance.now();
    var dist = Math.hypot(t.cx - a.cx, t.cy - a.cy) * Math.min(a.s, t.s);
    var dip = Math.min(0.45, dist / Math.max(1, m.w) * 0.45);
    var id = {}; m.anim = id;
    function fr(now) {
      if (m.anim !== id) return;
      var k = Math.min(1, (now - t0) / dur), e = ease(k);
      m.cx = a.cx + (t.cx - a.cx) * e; m.cy = a.cy + (t.cy - a.cy) * e;
      m.s = Math.exp(Math.log(a.s) + (Math.log(t.s) - Math.log(a.s)) * e) * (1 - dip * Math.sin(Math.PI * k));
      self.draw(m);
      if (k < 1) requestAnimationFrame(fr); else m.anim = null;
    }
    requestAnimationFrame(fr);
  };
  LvaMap.prototype.redraw = function () { var self = this; this.maps.forEach(function (m) { self.draw(m); }); };

  LvaMap.prototype.draw = function (m) {
    if (!m.w) return;
    var self = this, c = m.cv.getContext('2d'), dpr = m.dpr || 1, w = m.w, h = m.h, s = m.s;
    var X = function (x) { return (x - m.cx) * s + w / 2; }, Y = function (y) { return (y - m.cy) * s + h / 2; };
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#141418'; c.fillRect(0, 0, w, h);
    // grid, 1 or 5 mile spacing
    var gs = s * 1 < 14 ? 5 : 1;
    c.strokeStyle = 'rgba(255,255,255,0.035)'; c.lineWidth = 1; c.beginPath();
    var gx0 = Math.floor((m.cx - w / 2 / s) / gs) * gs, gy0 = Math.floor((m.cy - h / 2 / s) / gs) * gs;
    for (var gx = gx0; gx < m.cx + w / 2 / s; gx += gs) { var px = Math.round(X(gx)) + 0.5; c.moveTo(px, 0); c.lineTo(px, h); }
    for (var gy = gy0; gy < m.cy + h / 2 / s; gy += gs) { var py = Math.round(Y(gy)) + 0.5; c.moveTo(0, py); c.lineTo(w, py); }
    c.stroke();
    // rings around focus
    var f = this.active && this.mode === 'home' ? this.active.xy : (this.active ? this.active.xy : [m.cx, m.cy]);
    var span = Math.min(w, h) / s; var step = span > 60 ? 10 : span > 26 ? 5 : span > 12 ? 2 : 1;
    c.setLineDash([2, 5]); c.strokeStyle = 'rgba(255,255,255,0.12)'; c.fillStyle = 'rgba(255,255,255,0.38)';
    c.font = '500 10px Jost, sans-serif'; c.textAlign = 'left';
    for (var k = 1; k <= 3; k++) {
      var rr = step * k * s; c.beginPath(); c.arc(X(f[0]), Y(f[1]), rr, 0, Math.PI * 2); c.stroke();
      c.fillText((step * k) + ' MI', X(f[0]) + rr * 0.7 + 4, Y(f[1]) - rr * 0.7 - 4);
    }
    c.setLineDash([]);
    // overlay: city labels, pins, tag
    var ov = m.ov; ov.innerHTML = '';
    var placed = [];
    function hit(x, y, ww, hh) { for (var q = 0; q < placed.length; q++) { var b = placed[q]; if (x < b[0] + b[2] && x + ww > b[0] && y < b[1] + b[3] && y + hh > b[1]) return true; } return false; }
    var zl = s < 6 ? 1 : s < 13 ? 2 : 3;
    // pins first so labels avoid them
    var pinMode = s >= 16;
    var circ = [];
    if (this.showDots) {
      this.C.forEach(function (ci) {
        var x = X(ci.xy[0]), y = Y(ci.xy[1]), kf = Math.max(0.5, Math.min(1, s / 13)), d = Math.round((26 + Math.sqrt(ci.jobs) * 3.6) * kf);
        d = Math.max(20, d);
        if (pinMode) d = Math.max(22, Math.round(d * 0.7));
        if (x < -d || y < -d || x > w + d || y > h + d) return;
        var e = el('div', 'cc' + (ci.jobs < 10 ? ' sm' : '') + (pinMode ? ' ghost' : '') + (self.city === ci ? ' on' : ''), String(ci.jobs));
        e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + d + 'px;height:' + d + 'px;z-index:' + (pinMode ? 0 : 1000 - ci.jobs);
        e.title = ci.n + ': ' + ci.jobs + ' finished jobs';
        e.onclick = function (ev) { ev.stopPropagation(); self.stopTour(); self.cityFocus(ci); };
        ov.appendChild(e);
        placed.push([x - d / 2, y - d / 2, d, d]);
        circ.push({ ci: ci, x: x, y: y, d: d });
      });
    }
    circ.forEach(function (q) {
      var lw = q.ci.n.length * 8.4 + 8, lx = q.x - lw / 2, ly = q.y + q.d / 2 + 3;
      var own = [q.x - q.d / 2, q.y - q.d / 2, q.d, q.d], others = placed.filter(function (b) { return b !== own && !(b[0] === own[0] && b[1] === own[1]); });
      var clash = others.some(function (b) { return lx < b[0] + b[2] && lx + lw > b[0] && ly < b[1] + b[3] && ly + 15 > b[1]; });
      if (clash && q.ci.jobs < 40) return;
      var nm = el('div', 'ccn', esc(q.ci.n)); nm.style.left = q.x + 'px'; nm.style.top = (ly + 2) + 'px'; ov.appendChild(nm);
      placed.push([lx, ly, lw, 15]);
    });
    var vp = this.visibleP().filter(function (p) { return pinMode || !self.showDots || p === self.active; }), pts = vp.map(function (p) { return { p: p, x: X(p.xy[0]), y: Y(p.xy[1]) }; });
    var cl = [];
    pts.forEach(function (q) {
      if (q.x < -20 || q.y < -20 || q.x > w + 20 || q.y > h + 20) return;
      for (var j = 0; j < cl.length; j++) { if (Math.hypot(cl[j].x - q.x, cl[j].y - q.y) < 22) { cl[j].m.push(q); return; } }
      cl.push({ x: q.x, y: q.y, m: [q] });
    });
    cl.forEach(function (g) {
      placed.push([g.x - 16, g.y - 16, 32, 32]);
      if (g.m.length === 1) {
        var p = g.m[0].p, e = el('div', 'pin' + (self.active === p ? ' act' : '') + (self.hover && self.hover !== p ? ' dim' : ''));
        e.style.left = g.x + 'px'; e.style.top = g.y + 'px'; e.title = p.name;
        e.onclick = function () { self.pinClick(p, m); };
        ov.appendChild(e);
      } else {
        var isAct = g.m.some(function (q) { return q.p === self.active; });
        var e2 = el('div', 'clu' + (isAct ? ' act' : ''), String(g.m.length));
        e2.style.left = g.x + 'px'; e2.style.top = g.y + 'px';
        e2.onclick = function () { self.stopTour(); var t = self.fitTarget(m, self.bounds(g.m.map(function (q) { return q.p; })), 90); t.s = Math.max(t.s, m.s * 2.2); self.flyTo(m, t, 900); };
        ov.appendChild(e2);
      }
    });
    this.G.cities.forEach(function (ci) {
      if (ci.z > zl) return;
      var x = X(ci.xy[0]), y = Y(ci.xy[1]), tw = ci.n.length * 8.6 + 10;
      if (x < 30 || y < 20 || x > w - 30 || y > h - 20) return;
      if (hit(x - tw / 2, y - 8, tw, 16)) return;
      placed.push([x - tw / 2, y - 8, tw, 16]);
      var e = el('div', 'city', esc(ci.n)); e.style.left = x + 'px'; e.style.top = y + 'px'; ov.appendChild(e);
    });
    var tp = this.hover || this.active;
    if (tp && this.visibleP().indexOf(tp) > -1 && (pinMode || tp === this.active || !this.showDots)) {
      var tx = X(tp.xy[0]), ty = Y(tp.xy[1]);
      if (tx > 0 && ty > 0 && tx < w && ty < h) { var tg = el('div', 'tag', esc(tp.name)); tg.style.left = tx + 'px'; tg.style.top = ty + 'px'; ov.appendChild(tg); }
    }
  };

  LvaMap.prototype.cityFocus = function (ci) {
    var self = this;
    this.active = null;
    if (this.mode === 'projects') { this.city = ci; this.renderList(); this.renderCityChip(); if (this.mrail) this.renderMCards(); }
    this.maps.forEach(function (m) {
      var list = self.P.filter(function (p) { return p.city.indexOf(ci.n) > -1; });
      var t = list.length > 1 ? self.fitTarget(m, self.bounds(list.concat([ci])), 90) : { cx: ci.xy[0], cy: ci.xy[1], s: 0 };
      t.s = Math.max(t.s, 24); if (t.s > 40) t.s = 40;
      var lpad = (m.opt.mobile ? 0 : (self.mode === 'home' ? 0.16 : 0)) * m.w; t.cx = (list.length > 1 ? t.cx : ci.xy[0] - lpad / 2 / t.s);
      self.flyTo(m, t, 1100);
    });
    if (this.homeSlot) {
      var list = this.P.filter(function (p) { return p.city.indexOf(ci.n) > -1; });
      this.homeIx.textContent = ci.jobs + ' finished job' + (ci.jobs === 1 ? '' : 's');
      this.homeSlot.innerHTML = '';
      var hd = el('div', 'card act', '<div class="bd" style="padding:16px 18px"><div class="nm">' + esc(ci.n) + '</div><div class="mt">' + (list.length ? list.length + ' featured project' + (list.length > 1 ? 's' : '') : 'No featured project here yet') + '</div></div>');
      this.homeSlot.appendChild(hd);
      list.slice(0, 2).forEach(function (p) { var a = el('a', 'card', self.cardHTML(p)); a.href = self.href(p); a.style.marginTop = '8px'; self.homeSlot.appendChild(a); });
      if (list.length > 2) { var mr = el('a', null, 'See all ' + list.length + ' on the project map &rarr;'); mr.href = this.link; mr.style.cssText = 'display:block;margin-top:12px;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#F4689C'; this.homeSlot.appendChild(mr); }
    }
  };
  LvaMap.prototype.renderCityChip = function () {
    var self = this;
    (this.chipBoxes || []).forEach(function (b) {
      var old = b.querySelector('.cityc'); if (old) old.remove();
      if (!self.city) return;
      var c = el('button', 'chip on cityc', esc(self.city.n) + ' &times;'); c.type = 'button';
      c.onclick = function () { self.city = null; c.remove(); self.renderList(); if (self.mrail) self.renderMCards(); self.maps.forEach(function (m) { self.fitAll(m, true); }); };
      b.appendChild(c);
    });
  };
  LvaMap.prototype.pinClick = function (p, m) {
    this.stopTour();
    if (this.mode === 'home' && !m.opt.mobile) { location.href = this.href(p); return; }
    this.select(p.slug, { fly: true, scroll: true });
  };

  LvaMap.prototype.select = function (slug, o) {
    o = o || {};
    var self = this, p = this.byslug(slug); if (!p) return;
    this.active = p;
    if (o.fly) this.maps.forEach(function (m) { self.focus(m, p, true); });
    else this.redraw();
    // desktop home card
    if (this.homeSlot) {
      var tl = this.tourList(), i = tl.indexOf(p);
      this.homeIx.textContent = 'Project ' + String(i + 1).padStart(2, '0') + ' / ' + String(tl.length).padStart(2, '0');
      var a = el('a', 'card act', this.cardHTML(p)); a.href = this.href(p);
      this.homeSlot.innerHTML = ''; this.homeSlot.appendChild(a);
    }
    // desktop list
    if (this.cardEls) {
      Object.keys(this.cardEls).forEach(function (k) { self.cardEls[k].classList.toggle('act', k === slug); });
      var ce = this.cardEls[slug];
      if (ce && (o.scroll || this.touring)) { var L = this.listEl; L.scrollTo({ top: ce.offsetTop - L.offsetTop - 12, behavior: 'smooth' }); }
    }
    // mobile cards
    if (this.mrail) {
      var mc = null;
      this.mrail.querySelectorAll('.mc').forEach(function (c) { var on = c.dataset.slug === slug; c.classList.toggle('act', on); if (on) mc = c; });
      if (mc && !o.noScroll) { this._progScroll = true; this.mrail.scrollTo({ left: mc.offsetLeft - (this.mrail.clientWidth - mc.offsetWidth) / 2, behavior: o.quiet ? 'auto' : 'smooth' }); clearTimeout(this._ps); this._ps = setTimeout(function () { self._progScroll = false; }, 700); }
      this.updateNav();
    }
  };
  LvaMap.prototype.step = function (d) {
    var list = this.mode === 'home' ? this.tourList() : this.visibleP(); if (!list.length) return;
    var i = list.indexOf(this.active); i = (i + d + list.length) % list.length;
    this.select(list[i].slug, { fly: true });
  };

  /* ---------- tour ---------- */
  LvaMap.prototype.tourList = function () { return this.mode === 'home' ? this.P : this.visibleP(); };
  LvaMap.prototype.tourStep = function () {
    var self = this, list = this.tourList(); if (!list.length) return;
    var i = list.indexOf(this.active);
    if (this.active && i === list.length - 1 && this.mode === 'home') {
      this.active = null; this.city = null; this.showOverviewCard(); this.maps.forEach(function (m) { self.fitAll(m, true); });
      if (this.mrail) this.updateNav();
      return;
    }
    this.select(list[(i + 1) % list.length].slug, { fly: true });
  };
  LvaMap.prototype.startTour = function (now) {
    var self = this; if (!this.touring || this._tt) return;
    if (now) this.tourStep();
    this._tt = setInterval(function () { if (self.visible && !document.hidden) self.tourStep(); }, 4800);
  };
  LvaMap.prototype.pauseTour = function () { clearInterval(this._tt); this._tt = null; };
  LvaMap.prototype.stopTour = function () { this.touring = false; this.pauseTour(); this.updateTourPills(); };
  LvaMap.prototype.updateTourPills = function () { var t = this.touring; this.maps.forEach(function (m) { m.pill.classList.toggle('on', t); }); };

  if (!customElements.get('lva-map')) customElements.define('lva-map', LvaMap);
})();
