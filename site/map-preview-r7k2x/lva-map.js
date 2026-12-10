/* LVA Mayan Stucco project map. <lva-map mode="home|projects" link="/map-preview-r7k2x/projects">
   Self-contained: no third-party requests. Reads window.LVA_PROJECTS and window.LVA_GEO.
   Lives in a shadow root so the page runtime never touches its contents. */
(function () {
  'use strict';
  var PINK = '#E7286F', PINK2 = '#F4689C', INK = '#121216';
  var CATS = ['Commercial', 'Residential Tract', 'Residential Custom'];
  var PLATE = { 'Commercial': 'Commercial project', 'Residential Tract': 'Residential community', 'Residential Custom': 'Private residence' };

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function pad2(n) { return String(n).padStart(2, '0'); }

  var CSS = `
:host{display:block;container-type:inline-size;font-family:'Jost',system-ui,sans-serif;color:#fff}
*{box-sizing:border-box}
a{color:inherit;text-decoration:none}
button{font-family:'Jost',sans-serif}
.sec{position:relative;background:${INK};overflow:hidden}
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
.btn.sm{height:42px;padding:0 20px;font-size:11.5px}
.btn.ghost{background:transparent;border:1px solid rgba(255,255,255,.3)}
.btn.ghost:hover{border-color:${PINK2};background:transparent}

/* map */
.map{position:relative;overflow:hidden;background:#131317;touch-action:none;cursor:grab;user-select:none}
.map.drag{cursor:grabbing}
.map canvas{position:absolute;inset:0;width:100%;height:100%}
.ov{position:absolute;inset:0;pointer-events:none;z-index:1}
.city{position:absolute;transform:translate(-50%,-50%);font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:#77737F;white-space:nowrap;font-weight:500}
.pin{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;border:3px solid ${PINK};box-shadow:0 0 0 5px rgba(231,40,111,.18),0 0 16px 3px rgba(231,40,111,.5);pointer-events:auto;cursor:pointer;transition:transform .2s;z-index:5}
.pin:hover{transform:scale(1.3)}
.pin.act{background:${PINK};border-color:#fff;transform:scale(1.4)}
.clu{position:absolute;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;background:#fff;border:2px solid ${PINK};color:${INK};font:700 12px 'Jost',sans-serif;display:flex;align-items:center;justify-content:center;pointer-events:auto;cursor:pointer;box-shadow:0 0 16px 3px rgba(231,40,111,.45);z-index:5}
.cc{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#E7286F,#B0174F);border:2px solid rgba(255,190,214,.85);color:#fff;display:flex;align-items:center;justify-content:center;font:500 15px 'Cinzel',serif;pointer-events:auto;cursor:pointer;box-shadow:0 0 0 6px rgba(231,40,111,.12),0 8px 24px rgba(0,0,0,.45);transform:translate(-50%,-50%);transition:box-shadow .2s}
.cc:hover{box-shadow:0 0 0 9px rgba(231,40,111,.25),0 8px 24px rgba(0,0,0,.45)}
.cc.sm{font-size:12px}
.cc.ghost{background:rgba(231,40,111,.10);border-color:rgba(244,104,156,.5);color:rgba(255,255,255,.75);box-shadow:none}
.cc.on{border-color:#fff;box-shadow:0 0 0 8px rgba(255,255,255,.16)}
.ccn{position:absolute;transform:translate(-50%,0);font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:#E4E0E8;white-space:nowrap;font-weight:600;text-shadow:0 1px 6px #000}
.ctrls{position:absolute;right:18px;bottom:18px;display:flex;flex-direction:column;gap:6px;z-index:8}
.ctrls button{width:36px;height:36px;border:1px solid rgba(255,255,255,.2);background:rgba(18,18,22,.85);color:#fff;font:400 18px 'Jost',sans-serif;cursor:pointer}
.ctrls button:hover{border-color:${PINK2}}
.legend{position:absolute;left:18px;bottom:18px;z-index:8;display:flex;flex-direction:column;gap:8px;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:#B9B5C0;background:rgba(18,18,22,.82);padding:11px 13px;border:1px solid rgba(255,255,255,.08)}
.legend span{display:flex;align-items:center;gap:10px}
.legend .jd{width:13px;height:13px;border-radius:50%;background:#C21C5A;border:1.5px solid rgba(255,190,214,.85)}
.legend .fp{width:11px;height:11px;border-radius:50%;background:#fff;border:2.5px solid ${PINK}}
.legend .rd{width:16px;height:0;border-top:2px solid rgba(255,255,255,.32)}
.inset{position:absolute;right:18px;top:18px;z-index:8;background:rgba(18,18,22,.85);border:1px solid rgba(255,255,255,.1);padding:10px 12px 9px;cursor:pointer;text-align:left;color:#fff}
.inset svg{display:block}
.inset b{display:block;font:600 10px 'Jost',sans-serif;letter-spacing:.2em;text-transform:uppercase;margin-top:6px;color:#E4E0E8}
.inset i{display:block;font-style:normal;font-size:10px;color:#8E8A96;margin-top:2px}
.map.locked{touch-action:pan-y;cursor:default}
.lock{position:absolute;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center;padding-bottom:22%;background:linear-gradient(180deg,rgba(18,18,22,0) 40%,rgba(18,18,22,.55));border:0;width:100%;cursor:pointer;touch-action:pan-y}
.lock span{display:inline-flex;align-items:center;gap:10px;height:46px;padding:0 22px;border-radius:40px;background:#C21C5A;color:#fff;font:600 12px 'Jost',sans-serif;letter-spacing:.2em;text-transform:uppercase;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.done{position:absolute;left:10px;top:10px;z-index:21;height:36px;padding:0 16px;border-radius:40px;border:1px solid rgba(255,255,255,.35);background:rgba(18,18,22,.9);color:#fff;font:600 11px 'Jost',sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer;display:none}
.map.open .done{display:block}
.hint{position:absolute;left:50%;top:16px;transform:translateX(-50%);z-index:7;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#B9B5C0;background:rgba(18,18,22,.8);padding:7px 14px;border:1px solid rgba(255,255,255,.08);pointer-events:none;white-space:nowrap}

/* popup on the map */
.pop{position:absolute;z-index:9;width:290px;background:#1C1C22;border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 50px rgba(0,0,0,.6);pointer-events:auto;cursor:default}
.pop .x{position:absolute;right:6px;top:6px;width:28px;height:28px;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:16px;cursor:pointer;z-index:2}
.pop .im{height:150px;background:#222 center/cover no-repeat;position:relative}
.pop .bd{padding:14px 16px 16px}
.pop .t{font-family:'Cinzel',serif;font-size:19px;line-height:1.2}
.pop .m{font-size:12.5px;color:#A9A5B1;margin-top:6px;line-height:1.5}
.pop .big{font-family:'Cinzel',serif;font-size:34px;color:${PINK2};line-height:1}
.pop .row{display:flex;gap:10px;align-items:center;margin-top:12px;flex-wrap:wrap}
.pop .mini{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid rgba(255,255,255,.08);cursor:pointer}
.pop .mini:hover .mn{color:${PINK2}}
.pop .mini .th{width:54px;height:40px;flex:none;background:#222 center/cover}
.pop .mini .mn{font-size:13.5px;line-height:1.3}
.pop .mini .ms{font-size:11.5px;color:#8E8A96}
.pop .lab{font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;color:#8E8A96;margin:14px 0 4px}

/* cards */
.card{display:flex;gap:16px;align-items:stretch;background:#1A1A20;border:1px solid rgba(255,255,255,.08);cursor:pointer;transition:border-color .2s,background .2s;position:relative}
.card:hover{border-color:rgba(244,104,156,.45)}
.card.act{border-color:${PINK};background:#202027}
.card .ph{width:132px;flex:none;background:#222 center/cover no-repeat;position:relative}
.card .bd{padding:14px 16px 14px 0;min-width:0;display:flex;flex-direction:column;justify-content:center}
.card .nm{font-weight:500;font-size:16px;line-height:1.3;color:#fff}
.card .mt{font-size:12.5px;color:#9C98A4;margin-top:5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.card .mt .dot{width:6px;height:6px;border-radius:50%;background:${PINK}}
.card .vw{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:${PINK2};margin-top:8px;font-weight:600}
.cr{position:absolute;left:6px;bottom:5px;font-size:9.5px;color:#fff;background:rgba(0,0,0,.55);padding:1px 5px;letter-spacing:.02em}

/* HOME desktop */
.home .grid{display:grid;grid-template-columns:minmax(380px,40%) 1fr;min-height:740px}
.home .left{padding:100px 60px 80px max(40px,calc((100vw - 1440px)/2 + 64px));display:flex;flex-direction:column;position:relative;z-index:2}
.home .grid .map{min-height:740px}
.home .feat{margin-top:34px}
.home .feat .lab{font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:#8E8A96;margin-bottom:12px;display:flex;justify-content:space-between}
.home .go{margin-top:28px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.rank{list-style:none;margin:0;padding:0;border-top:1px solid rgba(255,255,255,.1)}
.rank li{display:flex;justify-content:space-between;align-items:center;padding:11px 2px;border-bottom:1px solid rgba(255,255,255,.08);font-size:15px;color:#E4E0E8;cursor:pointer}
.rank li:hover{color:#fff}
.rank li:hover b{color:#fff}
.rank li b{font-family:'Cinzel',serif;font-weight:400;font-size:17px;color:${PINK2}}
.rank li.more{color:#8E8A96;font-size:12px;letter-spacing:.2em;text-transform:uppercase;cursor:default}
.back{background:none;border:0;color:${PINK2};font-size:11px;letter-spacing:.2em;text-transform:uppercase;cursor:pointer;padding:0;font-weight:600}

/* PROJECTS desktop */
.proj .grid{display:grid;grid-template-columns:1fr 500px;height:820px;border-top:1px solid rgba(255,255,255,.06)}
.proj .grid .map{height:100%}
.proj .rail{display:flex;flex-direction:column;min-height:0;background:#17171C;border-left:1px solid rgba(255,255,255,.06)}
.proj .rh{padding:32px 32px 20px}
.proj .rh h3{font-family:'Cinzel',serif;font-weight:400;font-size:34px;margin:10px 0 0;line-height:1.1}
.proj .rh p{margin:8px 0 0;color:#9C98A4;font-size:14px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.chip{height:34px;padding:0 15px;border:1px solid rgba(255,255,255,.18);border-radius:40px;background:transparent;color:#D6D2DA;font:500 11px 'Jost',sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer;white-space:nowrap}
.chip:hover{border-color:${PINK2}}
.chip.on{background:${PINK};border-color:${PINK};color:#fff}
.list{flex:1;overflow:auto;padding:4px 32px 32px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#3A3A42 transparent}
.list .card{min-height:100px}

/* viewer */
.vw-wrap{position:fixed;inset:0;z-index:2147483000;background:rgba(10,10,12,.94);display:flex;align-items:center;justify-content:center;padding:28px}
.vwb{width:min(1180px,100%);max-height:100%;display:grid;grid-template-columns:minmax(0,1fr) 340px;background:#17171C;border:1px solid rgba(255,255,255,.1);overflow:hidden;position:relative}
.stage{position:relative;background:#000;height:min(640px,calc(100vh - 120px))}
.stage img,.stage video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.stage video{object-fit:contain;background:#000}
.nv{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(18,18,22,.6);color:#fff;font-size:22px;cursor:pointer}
.nv.l{left:14px}.nv.r{right:14px}
.ct{position:absolute;left:14px;bottom:12px;font-size:12px;letter-spacing:.16em;background:rgba(0,0,0,.55);padding:4px 9px}
.info{padding:30px 28px;display:flex;flex-direction:column;overflow:auto}
.x2{align-self:flex-end;width:38px;height:38px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#fff;font-size:18px;cursor:pointer;margin:-10px -6px 10px 0}
.pl{font-size:11px;letter-spacing:.26em;text-transform:uppercase;color:${PINK2};font-weight:600}
.info h3{font-family:'Cinzel',serif;font-weight:400;font-size:30px;line-height:1.15;margin:12px 0 0}
.loc{color:#B9B5C0;margin-top:10px;font-size:15px}
.facts{margin:22px 0 0;padding:0;list-style:none;border-top:1px solid rgba(255,255,255,.1)}
.facts li{display:flex;justify-content:space-between;gap:12px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:14px;color:#E4E0E8}
.facts li span{color:#8E8A96;font-size:11px;letter-spacing:.2em;text-transform:uppercase}
.thumbs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:20px}
.thumbs i{aspect-ratio:4/3;background:#222 center/cover;cursor:pointer;opacity:.6;border:2px solid transparent}
.thumbs i.on{opacity:1;border-color:${PINK}}
.acts{display:flex;gap:10px;margin-top:22px;flex-wrap:wrap}
.crd{font-size:11px;color:#8E8A96;margin-top:14px}

/* MOBILE */
.m{display:none}
@container (max-width: 860px){
  .d{display:none !important}
  .m{display:block}
  .msec{background:${INK};padding:70px 0 110px}
  .mhead{padding:0 22px 22px}
  .mhead h2{font-size:38px}
  .mhead .lede{font-size:16px}
  .mmap{height:58vh;min-height:380px;max-height:540px}
  .sheet{background:#17171C;border-top:1px solid rgba(255,255,255,.08);margin-top:-18px;position:relative;z-index:9;border-radius:18px 18px 0 0;padding:12px 0 20px}
  .grab{width:44px;height:4px;border-radius:4px;background:#45454E;margin:0 auto 14px}
  .mchips{display:flex;gap:8px;overflow-x:auto;padding:0 18px 14px;scrollbar-width:none}
  .mchips::-webkit-scrollbar{display:none}
  .rail2{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 calc(50% - 140px);scrollbar-width:none}
  .rail2::-webkit-scrollbar{display:none}
  .mc{flex:none;width:280px;scroll-snap-align:center;background:#1F1F26;border:1px solid rgba(255,255,255,.1);overflow:hidden;transition:transform .25s,opacity .25s;opacity:.55;transform:scale(.94)}
  .rail2:not(.has) .mc{opacity:1;transform:none}
  .mc.act{opacity:1;transform:none;border-color:rgba(244,104,156,.6)}
  .mc .ph{height:150px;background:#222 center/cover no-repeat;position:relative}
  .mc .bd{padding:13px 15px 15px}
  .mc .nm{font-weight:500;font-size:16.5px;line-height:1.25}
  .mc .mt{font-size:12.5px;color:#9C98A4;margin-top:4px}
  .mc .rw{display:flex;justify-content:space-between;align-items:center;margin-top:12px}
  .mc .cat{font-size:10px;letter-spacing:.16em;text-transform:uppercase;border:1px solid rgba(255,255,255,.2);border-radius:30px;padding:5px 10px;display:flex;align-items:center;gap:6px}
  .mc .cat:before{content:'';width:6px;height:6px;border-radius:50%;background:${PINK}}
  .mc .op{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:${PINK2};font-weight:600;background:none;border:0;cursor:pointer;padding:0}
  .nav{display:flex;align-items:center;gap:14px;padding:16px 20px 0}
  .nav .cnt{font-size:12px;letter-spacing:.14em;color:#C8C4CC;font-weight:600;min-width:58px}
  .nav .bar{flex:1;height:2px;background:#34343C;position:relative}
  .nav .bar i{position:absolute;left:0;top:0;bottom:0;background:${PINK};transition:width .3s}
  .nav button{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font-size:16px;cursor:pointer}
  .mstats{display:flex;gap:26px;padding:0 22px 22px}
  .mstats .stat b{font-size:30px}
  .mgo{padding:22px 20px 0}
  .mgo .btn{width:100%;justify-content:center}
  .legend{left:10px;bottom:28px;padding:8px 10px;font-size:9px;gap:5px}
  .legend .rdl{display:none}
  .ctrls{right:10px;bottom:28px}
  .inset{right:10px;top:10px;padding:6px}
  .inset svg{width:44px;height:40px}
  .inset b,.inset i{display:none}
  .pop{width:250px}
  .pop .im{height:120px}
  .hint{display:none}
}
@media (max-width: 860px){
  .vw-wrap{padding:0;align-items:stretch}
  .vwb{display:block;overflow:auto;max-height:none;height:100%}
  .stage{height:75vw;max-height:60vh}
  .info{padding:22px 20px 40px;overflow:visible}
  .x2{position:absolute;right:12px;top:12px;margin:0;background:rgba(0,0,0,.55);z-index:3}
}
`;

  class LvaMap extends HTMLElement {}

  LvaMap.prototype.connectedCallback = function () {
    if (this._init) return; this._init = true;
    var self = this;
    this.mode = this.getAttribute('mode') || 'home';
    this.link = this.getAttribute('link') || '/projects';
    this.G = window.LVA_GEO;
    this.P = (window.LVA_PROJECTS || []).map(function (p) { var o = Object.assign({}, p); o.xy = self.proj(p.lat, p.lng); return o; });
    this.C = (this.G.jobCities || []).map(function (c) { var o = Object.assign({}, c); o.xy = self.proj(c.lat, c.lng); return o; });
    this.ctx = this.G.ctx || {};
    this.filter = 'All'; this.city = null; this.active = null; this.popup = null; this.maps = [];
    var root = this.attachShadow({ mode: 'open' });
    root.appendChild(el('style', null, CSS));
    this.root = root;
    if (this.mode === 'home') this.buildHome(); else this.buildProjects();
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (h && this.byslug(h)) {
      setTimeout(function () { self.select(h, { fly: true, scroll: true, pop: true }); self.scrollIntoView({ behavior: 'smooth' }); }, 400);
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') self.closeViewer(); });
  };

  LvaMap.prototype.proj = function (lat, lng) { var o = (window.LVA_GEO || {}).origin; return [(lng - o.lng) * o.kx, (o.lat - lat) * o.ky]; };
  LvaMap.prototype.byslug = function (s) { for (var i = 0; i < this.P.length; i++) if (this.P[i].slug === s) return this.P[i]; return null; };
  LvaMap.prototype.inCity = function (p, c) { return p.city.indexOf(c.n) > -1; };
  LvaMap.prototype.visibleP = function () { var f = this.filter, c = this.city, self = this; return this.P.filter(function (p) { return (f === 'All' || p.cat === f) && (!c || self.inCity(p, c)); }); };
  LvaMap.prototype.cityOf = function (p) { for (var i = 0; i < this.C.length; i++) if (this.inCity(p, this.C[i])) return this.C[i]; return null; };

  /* ---------- builders ---------- */
  LvaMap.prototype.statsHTML = function () {
    return '<div class="stat"><b>' + this.G.jobsLabel + '</b><i>Finished jobs</i></div><div class="stat"><b>' + this.G.citiesLabel + '</b><i>Cities</i></div><div class="stat"><b>' + this.P.length + '</b><i>Featured projects</i></div>';
  };
  LvaMap.prototype.buildHome = function () {
    var R = this.root;
    var sec = el('section', 'sec home');
    var d = el('div', 'd'); var g = el('div', 'grid');
    var left = el('div', 'left');
    left.innerHTML = '<div class="eyebrow">Where we have worked</div>' +
      '<h2>Walls across<span>Dallas Fort Worth.</span></h2>' +
      '<p class="lede">Each circle counts the LVA Mayan Stucco jobs we have finished in that city. Click a city to see what we built there.</p>' +
      '<div class="stats">' + this.statsHTML() + '</div>' +
      '<div class="feat"><div class="lab"><span class="lb"></span><span class="ix"></span></div><div class="slot"></div></div>' +
      '<div class="go"><a class="btn" href="' + this.link + '">Explore every project <span>&rarr;</span></a></div>';
    var mapBox = el('div', 'map');
    g.appendChild(left); g.appendChild(mapBox); d.appendChild(g);
    sec.appendChild(d);
    this.homeSlot = left.querySelector('.slot'); this.homeIx = left.querySelector('.ix'); this.homeLb = left.querySelector('.lb');
    this.addMap(mapBox, {});
    sec.appendChild(this.buildMobile(true));
    R.appendChild(sec);
    this.showOverviewCard();
  };
  LvaMap.prototype.showOverviewCard = function () {
    if (!this.homeSlot) return;
    var self = this;
    this.homeLb.textContent = 'Finished jobs by city'; this.homeIx.textContent = '';
    var top = this.C.slice(0, 6), rest = this.C.slice(6), restN = rest.reduce(function (a, c) { return a + c.jobs; }, 0);
    var ul = el('ul', 'rank');
    top.forEach(function (c) { var li = el('li', null, '<span>' + esc(c.n) + '</span><b>' + c.jobs + '</b>'); li.onclick = function () { self.cityFocus(c); }; ul.appendChild(li); });
    ul.appendChild(el('li', 'more', '<span>+ ' + rest.length + ' more cities on the map</span><b>' + restN + '</b>'));
    this.homeSlot.innerHTML = ''; this.homeSlot.appendChild(ul);
  };
  LvaMap.prototype.backBtn = function () {
    var self = this; this.homeLb.innerHTML = '';
    var bk = el('button', 'back', '&larr; All cities'); bk.type = 'button';
    bk.onclick = function () { self.active = null; self.clearCity(); };
    this.homeLb.appendChild(bk);
  };

  LvaMap.prototype.buildProjects = function () {
    var R = this.root;
    var sec = el('section', 'sec proj');
    var d = el('div', 'd'); var g = el('div', 'grid');
    var mapBox = el('div', 'map');
    var rail = el('div', 'rail');
    rail.innerHTML = '<div class="rh"><div class="eyebrow">Project map</div><h3><span class="n"></span> projects</h3><p>' + this.G.jobsLabel + ' finished jobs across ' + this.G.citiesLabel + ' cities. Click a project or a city.</p><div class="chips"></div></div><div class="list"></div>';
    g.appendChild(mapBox); g.appendChild(rail); d.appendChild(g); sec.appendChild(d);
    this.railN = rail.querySelector('.n'); this.listEl = rail.querySelector('.list');
    this.buildChips(rail.querySelector('.chips'));
    this.addMap(mapBox, {});
    sec.appendChild(this.buildMobile(false));
    R.appendChild(sec);
    this.renderList();
  };

  LvaMap.prototype.buildChips = function (box) {
    var self = this; this.chipBoxes = this.chipBoxes || []; if (this.chipBoxes.indexOf(box) < 0) this.chipBoxes.push(box);
    box.innerHTML = '';
    ['All'].concat(CATS).forEach(function (o) {
      var n = o === 'All' ? self.P.length : self.P.filter(function (p) { return p.cat === o; }).length;
      var b = el('button', 'chip' + (self.filter === o ? ' on' : ''), esc(o) + ' (' + n + ')'); b.type = 'button';
      b.onclick = function () { self.setFilter(o); };
      box.appendChild(b);
    });
    if (this.city) {
      var c = el('button', 'chip on', esc(this.city.n) + ' &times;'); c.type = 'button';
      c.onclick = function () { self.clearCity(); };
      box.appendChild(c);
    }
  };
  LvaMap.prototype.refreshChips = function () { var self = this; (this.chipBoxes || []).forEach(function (b) { self.buildChips(b); }); };
  LvaMap.prototype.setFilter = function (o) {
    var self = this; this.filter = o; this.closePop();
    if (this.active && this.active.cat !== o && o !== 'All') this.active = null;
    this.refreshChips(); this.renderList(); if (this.mrail) this.renderMCards();
    this.maps.forEach(function (m) { self.fitAll(m, true); });
  };
  LvaMap.prototype.clearCity = function () {
    var self = this; this.city = null; this.closePop();
    this.refreshChips(); this.renderList(); if (this.mrail) this.renderMCards();
    if (this.homeSlot) this.showOverviewCard();
    this.maps.forEach(function (m) { self.fitAll(m, true); });
  };

  LvaMap.prototype.cardHTML = function (p, view) {
    return '<div class="ph" style="background-image:url(' + p.photos[0] + ')">' + (p.credit ? '<span class="cr">&copy; ' + esc(p.credit) + '</span>' : '') + '</div>' +
      '<div class="bd"><div class="nm">' + esc(p.name) + '</div><div class="mt"><span class="dot"></span>' + esc(p.city) + ' &middot; ' + esc(p.cat) + '</div>' + (view ? '<div class="vw">View ' + p.photos.length + ' photos' + (p.film ? ' and film' : '') + ' &rarr;</div>' : '') + '</div>';
  };
  LvaMap.prototype.renderList = function () {
    if (!this.listEl) return;
    var self = this, vp = this.visibleP();
    this.railN.textContent = vp.length;
    this.listEl.innerHTML = '';
    this.cardEls = {};
    vp.forEach(function (p) {
      var c = el('div', 'card' + (self.active === p ? ' act' : ''), self.cardHTML(p, true));
      c.onclick = function (e) { if (e.target.closest('.vw') || self.active === p) self.openViewer(p); else self.select(p.slug, { fly: true, pop: true }); };
      self.cardEls[p.slug] = c; self.listEl.appendChild(c);
    });
  };

  LvaMap.prototype.buildMobile = function (home) {
    var self = this;
    var m = el('div', 'm msec');
    if (home) m.innerHTML = '<div class="mhead"><div class="eyebrow">Where we have worked</div><h2>Walls across<span>Dallas Fort Worth.</span></h2><p class="lede">Each circle counts the LVA Mayan Stucco jobs we have finished in that city. Tap a city, or swipe the projects below.</p></div><div class="mstats">' + this.statsHTML() + '</div>';
    var mapBox = el('div', 'map mmap');
    m.appendChild(mapBox);
    var sheet = el('div', 'sheet');
    sheet.innerHTML = '<div class="grab"></div>' + (home ? '' : '<div class="mchips"></div>') + '<div class="rail2"></div><div class="nav"><span class="cnt"></span><span class="bar"><i></i></span><button type="button" class="pv" aria-label="Previous">&#8249;</button><button type="button" class="nx" aria-label="Next">&#8250;</button></div>' + (home ? '<div class="mgo"><a class="btn" href="' + this.link + '">Explore every project &rarr;</a></div>' : '');
    m.appendChild(sheet);
    if (!home) this.buildChips(sheet.querySelector('.mchips'));
    this.mrail = sheet.querySelector('.rail2'); this.mcnt = sheet.querySelector('.cnt'); this.mbar = sheet.querySelector('.bar i');
    sheet.querySelector('.pv').onclick = function () { self.step(-1); };
    sheet.querySelector('.nx').onclick = function () { self.step(1); };
    var t;
    this.mrail.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        if (self._progScroll || !self._userSwiped) return;
        var r = self.mrail.getBoundingClientRect(), mid = r.left + r.width / 2, best = null, bd = 1e9;
        self.mrail.querySelectorAll('.mc').forEach(function (c) { var b = c.getBoundingClientRect(), dd = Math.abs(b.left + b.width / 2 - mid); if (dd < bd) { bd = dd; best = c; } });
        if (best && best.dataset.slug !== (self.active && self.active.slug)) self.select(best.dataset.slug, { fly: true, noScroll: true });
      }, 140);
    }, { passive: true });
    this.mrail.addEventListener('touchstart', function () { self._userSwiped = true; }, { passive: true });
    this.mrail.addEventListener('wheel', function () { self._userSwiped = true; }, { passive: true });
    this.addMap(mapBox, { mobile: true });
    this.renderMCards();
    return m;
  };
  LvaMap.prototype.renderMCards = function () {
    var self = this, list = this.visibleP();
    this.mrail.innerHTML = '';
    list.forEach(function (p) {
      var c = el('div', 'mc' + (self.active === p ? ' act' : ''));
      c.dataset.slug = p.slug;
      c.innerHTML = '<div class="ph" style="background-image:url(' + p.photos[0] + ')">' + (p.credit ? '<span class="cr">&copy; ' + esc(p.credit) + '</span>' : '') + '</div><div class="bd"><div class="nm">' + esc(p.name) + '</div><div class="mt">' + esc(p.city) + ' &middot; ' + p.photos.length + ' photos' + (p.film ? ' &middot; film' : '') + '</div><div class="rw"><span class="cat">' + esc(p.cat) + '</span><button type="button" class="op">View &#8599;</button></div></div>';
      c.querySelector('.op').onclick = function (e) { e.stopPropagation(); self.openViewer(p); };
      c.onclick = function () { self.select(p.slug, { fly: true }); };
      self.mrail.appendChild(c);
    });
    this.updateNav();
  };
  LvaMap.prototype.updateNav = function () {
    if (!this.mcnt) return;
    var list = this.visibleP();
    this.mrail.classList.toggle('has', !!this.active);
    var i = Math.max(0, list.indexOf(this.active));
    this.mcnt.textContent = pad2(this.active ? i + 1 : 0) + ' / ' + pad2(list.length);
    this.mbar.style.width = (this.active ? (i + 1) / list.length * 100 : 0) + '%';
  };

  /* ---------- map ---------- */
  LvaMap.prototype.insetSVG = function () {
    var T = this.ctx.texas || []; if (!T.length) return '';
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    T.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    var W = 70, H = 64, k = Math.min(W / ((x1 - x0) * 0.86), H / (y1 - y0));
    function px(p) { return [((p[0] - x0) * k * 0.86).toFixed(1), ((y1 - p[1]) * k).toFixed(1)]; }
    var d = 'M' + T.map(function (p) { return px(p).join(','); }).join('L') + 'Z';
    var c = px(this.ctx.dfw || [-97, 32.85]);
    return '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><path d="' + d + '" fill="#2A2A32" stroke="#6E6A76" stroke-width=".8"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="6" fill="none" stroke="' + PINK2 + '" stroke-width="1.4"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="2.4" fill="' + PINK + '"/></svg>';
  };
  LvaMap.prototype.addMap = function (box, opt) {
    var self = this;
    var m = { box: box, cv: el('canvas'), ov: el('div', 'ov'), cx: 0, cy: 0, s: 10, w: 0, h: 0, opt: opt };
    box.appendChild(m.cv); box.appendChild(m.ov);
    box.appendChild(el('div', 'legend', '<span><i class="jd"></i>Finished jobs, by city</span><span><i class="fp"></i>Featured project</span><span class="rdl"><i class="rd"></i>Highway</span>'));
    var ins = el('button', 'inset', this.insetSVG() + '<b>Dallas Fort Worth</b><i>Texas</i>'); ins.type = 'button'; ins.title = 'Show all of DFW';
    ins.onclick = function (e) { e.stopPropagation(); self.closePop(); self.active = null; if (self.city) self.clearCity(); else { if (self.homeSlot) self.showOverviewCard(); self.fitAll(m, true); } };
    box.appendChild(ins);
    m.hint = el('div', 'hint', 'Click a city or a pin'); box.appendChild(m.hint);
    var ct = el('div', 'ctrls', '<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">&minus;</button>');
    var bs = ct.querySelectorAll('button');
    bs[0].onclick = function (e) { e.stopPropagation(); self.flyTo(m, { cx: m.cx, cy: m.cy, s: Math.min(90, m.s * 1.6) }, 450); };
    bs[1].onclick = function (e) { e.stopPropagation(); self.flyTo(m, { cx: m.cx, cy: m.cy, s: Math.max(3, m.s / 1.6) }, 450); };
    box.appendChild(ct);
    if (opt.mobile) {
      var lk = el('button', 'lock', '<span>&#9757; Tap to explore the map</span>'); lk.type = 'button';
      var dn = el('button', 'done', '&#10003; Done'); dn.type = 'button';
      box.appendChild(lk); box.appendChild(dn);
      var lock = function (on) { m.locked = on; box.classList.toggle('locked', on); box.classList.toggle('open', !on); lk.style.display = on ? '' : 'none'; if (on) self.closePop(); };
      lk.onclick = function (e) { e.stopPropagation(); lock(false); };
      dn.onclick = function (e) { e.stopPropagation(); lock(true); };
      new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting && !m.locked) lock(true); }); }, { threshold: 0.15 }).observe(box);
      lock(true);
    }
    var st = null, moved = false;
    box.addEventListener('pointerdown', function (e) {
      if (m.locked || e.target.closest('.pin,.clu,.cc,button,.pop')) return;
      st = { x: e.clientX, y: e.clientY, cx: m.cx, cy: m.cy }; moved = false; box.classList.add('drag'); box.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', function (e) { if (!st) return; if (Math.abs(e.clientX - st.x) + Math.abs(e.clientY - st.y) > 4) moved = true; m.cx = st.cx - (e.clientX - st.x) / m.s; m.cy = st.cy - (e.clientY - st.y) / m.s; m.anim = null; self.draw(m); });
    function up() { if (st && !moved) self.closePop(); st = null; box.classList.remove('drag'); }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', function () { st = null; box.classList.remove('drag'); });
    box.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      var r = box.getBoundingClientRect(), mx = e.clientX - r.left - m.w / 2, my = e.clientY - r.top - m.h / 2;
      var wx = m.cx + mx / m.s, wy = m.cy + my / m.s, f = Math.exp(-e.deltaY * 0.01);
      m.s = Math.max(3, Math.min(90, m.s * f)); m.cx = wx - mx / m.s; m.cy = wy - my / m.s; self.draw(m);
    }, { passive: false });
    new ResizeObserver(function () {
      var r = box.getBoundingClientRect(); if (!r.width) return;
      var first = !m.w; m.w = r.width; m.h = r.height;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      m.cv.width = Math.round(m.w * dpr); m.cv.height = Math.round(m.h * dpr); m.dpr = dpr;
      if (first) self.fitAll(m, false);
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
    var bw = Math.max(4, b[2] - b[0]), bh = Math.max(4, b[3] - b[1]);
    var s = Math.min((w - pad * 2) / bw, (h - pad * 2) / bh);
    s = Math.max(3, Math.min(60, s));
    return { cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, s: s };
  };
  LvaMap.prototype.fitAll = function (m, anim) {
    var items = this.C.filter(function (c) { return c.n !== 'Eustace'; }).concat(this.visibleP().filter(function (p) { return p.city !== 'Eustace'; }));
    var t = this.fitTarget(m, this.bounds(items), m.opt.mobile ? 30 : 70);
    if (anim) this.flyTo(m, t, 900); else { m.cx = t.cx; m.cy = t.cy; m.s = t.s; m.anim = null; this.draw(m); }
  };
  LvaMap.prototype.flyTo = function (m, t, dur) {
    var self = this, a = { cx: m.cx, cy: m.cy, s: m.s }, t0 = performance.now();
    if (!m.w) { m.cx = t.cx; m.cy = t.cy; m.s = t.s; return; }
    var dist = Math.hypot(t.cx - a.cx, t.cy - a.cy) * Math.min(a.s, t.s);
    var dip = Math.min(0.4, dist / Math.max(1, m.w) * 0.4);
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
    var self = this, c = m.cv.getContext('2d'), dpr = m.dpr || 1, w = m.w, h = m.h, s = m.s, K = this.ctx;
    var X = function (x) { return (x - m.cx) * s + w / 2; }, Y = function (y) { return (y - m.cy) * s + h / 2; };
    function path(pts, close) { c.beginPath(); pts.forEach(function (p, i) { var x = X(p[0]), y = Y(p[1]); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); if (close) c.closePath(); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#121216'; c.fillRect(0, 0, w, h);
    (K.counties || []).forEach(function (co, i) {
      co.rings.forEach(function (r) { path(r, true); c.fillStyle = i % 2 ? '#17171C' : '#15151A'; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]); });
    });
    c.fillStyle = '#18232F'; c.strokeStyle = 'rgba(110,150,190,0.3)'; c.lineWidth = 1;
    (K.lakes || []).forEach(function (r) { path(r, true); c.fill(); c.stroke(); });
    var rw = s < 8 ? 1.4 : s < 20 ? 2 : 2.8;
    c.lineJoin = 'round'; c.lineCap = 'round';
    (K.roads || []).forEach(function (rd) { path(rd.pts, false); c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = rw + 2; c.stroke(); c.strokeStyle = 'rgba(205,200,214,0.30)'; c.lineWidth = rw; c.stroke(); });
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (s < 16) {
      c.font = '600 10px Jost, sans-serif'; c.fillStyle = 'rgba(255,255,255,0.17)';
      (K.counties || []).forEach(function (co) { var x = X(co.c[0]), y = Y(co.c[1]); if (x > 0 && y > 0 && x < w && y < h) c.fillText((co.n + ' County').toUpperCase(), x, y); });
    }
    c.font = 'italic 400 13px "Cormorant Garamond", serif'; c.fillStyle = 'rgba(140,175,210,0.75)';
    if (s > 5) (K.lakeNames || []).forEach(function (l) { var x = X(l.xy[0]), y = Y(l.xy[1]); if (x > 0 && y > 0 && x < w && y < h) c.fillText(l.n, x, y); });
    c.font = '700 9.5px Jost, sans-serif';
    (K.roads || []).forEach(function (rd) {
      var best = null;
      for (var i = 0; i < rd.pts.length - 1; i++) {
        var mx = X((rd.pts[i][0] + rd.pts[i + 1][0]) / 2), my = Y((rd.pts[i][1] + rd.pts[i + 1][1]) / 2);
        if (mx > 40 && my > 40 && mx < w - 40 && my < h - 40) { var dc = Math.abs(mx - w * 0.4) + Math.abs(my - h * 0.6); if (!best || dc < best.d) best = { x: mx, y: my, d: dc }; }
      }
      if (!best) return;
      var tw = c.measureText(rd.n).width + 10;
      c.fillStyle = '#26262E'; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1;
      c.beginPath(); c.rect(best.x - tw / 2, best.y - 8, tw, 16); c.fill(); c.stroke();
      c.fillStyle = '#D6D2DA'; c.fillText(rd.n, best.x, best.y + 0.5);
    });
    var f = this.active ? this.active.xy : (this.city ? this.city.xy : null);
    if (f) {
      var span = Math.min(w, h) / s, step = span > 60 ? 10 : span > 26 ? 5 : span > 12 ? 2 : 1;
      c.setLineDash([2, 5]); c.strokeStyle = 'rgba(244,104,156,0.3)'; c.fillStyle = 'rgba(244,104,156,0.65)'; c.font = '500 10px Jost, sans-serif'; c.textAlign = 'left';
      for (var k = 1; k <= 2; k++) { var rr = step * k * s; c.beginPath(); c.arc(X(f[0]), Y(f[1]), rr, 0, Math.PI * 2); c.stroke(); c.fillText((step * k) + ' MI', X(f[0]) + rr * 0.7 + 4, Y(f[1]) - rr * 0.7 - 4); }
      c.setLineDash([]);
    }
    var ov = m.ov; ov.innerHTML = '';
    var placed = [];
    function hit(x, y, ww, hh) { for (var q = 0; q < placed.length; q++) { var b = placed[q]; if (x < b[0] + b[2] && x + ww > b[0] && y < b[1] + b[3] && y + hh > b[1]) return true; } return false; }
    var pinMode = s >= 16 || !!this.city;
    var circ = [];
    this.C.forEach(function (ci) {
      var x = X(ci.xy[0]), y = Y(ci.xy[1]), kf = Math.max(0.5, Math.min(1, s / 13)), d = Math.max(20, Math.round((26 + Math.sqrt(ci.jobs) * 3.6) * kf));
      if (pinMode) d = Math.max(24, Math.round(d * 0.72));
      if (x < -d || y < -d || x > w + d || y > h + d) return;
      var e = el('div', 'cc' + (ci.jobs < 10 ? ' sm' : '') + (pinMode && self.city !== ci ? ' ghost' : '') + (self.city === ci ? ' on' : ''), String(ci.jobs));
      e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + d + 'px;height:' + d + 'px;z-index:' + (pinMode ? 1 : 1000 - ci.jobs);
      e.title = ci.n + ': ' + ci.jobs + ' finished job' + (ci.jobs === 1 ? '' : 's');
      e.onclick = function (ev) { ev.stopPropagation(); self.cityFocus(ci); };
      ov.appendChild(e);
      placed.push([x - d / 2, y - d / 2, d, d]);
      circ.push({ ci: ci, x: x, y: y, d: d });
    });
    circ.forEach(function (q) {
      var lw = q.ci.n.length * 8.4 + 8, lx = q.x - lw / 2, ly = q.y + q.d / 2 + 3;
      var clash = placed.some(function (b) { if (b[0] === q.x - q.d / 2 && b[1] === q.y - q.d / 2) return false; return lx < b[0] + b[2] && lx + lw > b[0] && ly < b[1] + b[3] && ly + 15 > b[1]; });
      if (clash && q.ci.jobs < 40 && self.city !== q.ci) return;
      var nm = el('div', 'ccn', esc(q.ci.n)); nm.style.left = q.x + 'px'; nm.style.top = (ly + 2) + 'px'; ov.appendChild(nm);
      placed.push([lx, ly, lw, 15]);
    });
    var vp = this.visibleP().filter(function (p) { return pinMode || p === self.active; });
    var cl = [];
    vp.forEach(function (p) {
      var x = X(p.xy[0]), y = Y(p.xy[1]);
      if (x < -20 || y < -20 || x > w + 20 || y > h + 20) return;
      for (var j = 0; j < cl.length; j++) { if (Math.hypot(cl[j].x - x, cl[j].y - y) < 18) { cl[j].m.push(p); return; } }
      cl.push({ x: x, y: y, m: [p] });
    });
    cl.forEach(function (g) {
      if (g.m.length === 1) {
        var p = g.m[0], e = el('div', 'pin' + (self.active === p ? ' act' : ''));
        e.style.left = g.x + 'px'; e.style.top = g.y + 'px'; e.title = p.name;
        e.onclick = function (ev) { ev.stopPropagation(); self.select(p.slug, { pop: true, fly: false, scroll: true }); };
        ov.appendChild(e);
      } else {
        var e2 = el('div', 'clu', String(g.m.length)); e2.title = g.m.map(function (p) { return p.name; }).join(', ');
        e2.style.left = g.x + 'px'; e2.style.top = g.y + 'px';
        e2.onclick = function (ev) { ev.stopPropagation(); var t = self.fitTarget(m, self.bounds(g.m), 120); t.s = Math.max(t.s, m.s * 2.4); self.flyTo(m, t, 800); };
        ov.appendChild(e2);
      }
      placed.push([g.x - 10, g.y - 10, 20, 20]);
    });
    (this.G.cities || []).forEach(function (ci) {
      if (ci.z > (s < 6 ? 1 : s < 13 ? 2 : 3)) return;
      var x = X(ci.xy[0]), y = Y(ci.xy[1]), tw = ci.n.length * 8.2 + 10;
      if (x < 30 || y < 20 || x > w - 30 || y > h - 20 || hit(x - tw / 2, y - 8, tw, 16)) return;
      placed.push([x - tw / 2, y - 8, tw, 16]);
      var e = el('div', 'city', esc(ci.n)); e.style.left = x + 'px'; e.style.top = y + 'px'; ov.appendChild(e);
    });
    if (m.hint) m.hint.style.display = (this.active || this.city || this.popup) ? 'none' : '';
    if (this.popup && this.popup.m === m) this.placePop(m, X, Y);
  };

  /* ---------- popup ---------- */
  LvaMap.prototype.closePop = function () { if (this.popup) { var m = this.popup.m; this.popup.el.remove(); this.popup = null; this.draw(m); } };
  LvaMap.prototype.openPop = function (m, anchor, html, bind) {
    if (this.popup) { this.popup.el.remove(); this.popup = null; }
    var self = this, e = el('div', 'pop', '<button type="button" class="x" aria-label="Close">&times;</button>' + html);
    e.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
    e.querySelector('.x').onclick = function (ev) { ev.stopPropagation(); self.closePop(); };
    m.box.appendChild(e);
    this.popup = { m: m, el: e, xy: anchor };
    if (bind) bind(e);
    this.draw(m);
  };
  LvaMap.prototype.placePop = function (m, X, Y) {
    var e = this.popup.el, x = X(this.popup.xy[0]), y = Y(this.popup.xy[1]);
    var pw = e.offsetWidth, ph = e.offsetHeight;
    var left = x + 26, top = y - ph / 2;
    if (left + pw > m.w - 12) left = x - pw - 26;
    if (left < 12) { left = Math.max(12, Math.min(m.w - pw - 12, x - pw / 2)); top = y + 26; if (top + ph > m.h - 12) top = y - ph - 26; }
    top = Math.max(12, Math.min(m.h - ph - 12, top));
    e.style.left = left + 'px'; e.style.top = top + 'px';
  };
  LvaMap.prototype.mapFor = function () { var ms = this.maps.filter(function (m) { return m.w > 0 && m.box.offsetParent !== null; }); return ms[0] || this.maps[0]; };
  LvaMap.prototype.showProjectPop = function (p) {
    var self = this, m = this.mapFor();
    var html = '<div class="im" style="background-image:url(' + p.photos[0] + ')">' + (p.credit ? '<span class="cr">&copy; ' + esc(p.credit) + '</span>' : '') + '</div><div class="bd"><div class="t">' + esc(p.name) + '</div><div class="m">' + PLATE[p.cat] + ' &middot; ' + esc(p.city) + '<br>' + p.photos.length + ' photos' + (p.film ? ' &middot; drone film' : '') + '</div><div class="row"><button type="button" class="btn sm vbtn">View project</button>' + (p.film ? '<button type="button" class="btn sm ghost fbtn">&#9654; Film</button>' : '') + '</div></div>';
    this.openPop(m, p.xy, html, function (e) {
      e.querySelector('.vbtn').onclick = function () { self.openViewer(p); };
      var fb = e.querySelector('.fbtn'); if (fb) fb.onclick = function () { self.openViewer(p, true); };
    });
  };

  /* ---------- selection ---------- */
  LvaMap.prototype.focusTarget = function (m, p) {
    var s = Math.max(Math.min(m.w, m.h) / 18, 22);
    return { cx: p.xy[0], cy: p.xy[1], s: Math.min(s, 40) };
  };
  LvaMap.prototype.cityFocus = function (ci) {
    var self = this;
    this.active = null; this.city = ci;
    var list = this.P.filter(function (p) { return self.inCity(p, ci); });
    if (this.mode === 'projects') { this.refreshChips(); this.renderList(); }
    if (this.mrail) this.renderMCards();
    this.maps.forEach(function (m) {
      var t;
      if (list.length > 1) { t = self.fitTarget(m, self.bounds(list.concat([ci])), m.opt.mobile ? 70 : 140); t.s = Math.max(16, Math.min(34, t.s)); }
      else t = { cx: ci.xy[0], cy: ci.xy[1], s: Math.max(m.s, 18) };
      self.flyTo(m, t, 900);
    });
    var near = list.length ? [] : this.P.slice().sort(function (a, b) { return Math.hypot(a.xy[0] - ci.xy[0], a.xy[1] - ci.xy[1]) - Math.hypot(b.xy[0] - ci.xy[0], b.xy[1] - ci.xy[1]); }).slice(0, 2);
    var rows = (list.length ? list : near).slice(0, 4).map(function (p) {
      var mi = Math.max(1, Math.round(Math.hypot(p.xy[0] - ci.xy[0], p.xy[1] - ci.xy[1])));
      return '<div class="mini" data-s="' + p.slug + '"><span class="th" style="background-image:url(' + p.photos[0] + ')"></span><span><span class="mn">' + esc(p.name) + '</span><br><span class="ms">' + (list.length ? esc(p.cat) : esc(p.city) + ', ' + mi + ' mi away') + '</span></span></div>';
    }).join('');
    var html = '<div class="bd"><div class="m" style="margin:0 0 6px;letter-spacing:.2em;text-transform:uppercase;font-size:10.5px">' + esc(ci.n) + '</div><div class="big">' + ci.jobs + '</div><div class="m">finished LVA Mayan Stucco job' + (ci.jobs === 1 ? '' : 's') + ' in ' + esc(ci.n) + '</div>' +
      '<div class="lab">' + (list.length ? 'Featured here' : 'No featured project here yet. Nearest:') + '</div>' + rows + (list.length > 4 ? '<div class="m">+ ' + (list.length - 4) + ' more in the list</div>' : '') + '</div>';
    var m = this.mapFor();
    clearTimeout(this._pt);
    this._pt = setTimeout(function () {
      if (self.city !== ci || self.active) return;
      self.openPop(m, ci.xy, html, function (e) {
        e.querySelectorAll('.mini').forEach(function (r) { r.onclick = function () { self.select(r.dataset.s, { fly: true, pop: true, scroll: true }); }; });
      });
    }, 920);
    if (this.homeSlot) {
      this.backBtn();
      this.homeIx.textContent = ci.jobs + ' finished job' + (ci.jobs === 1 ? '' : 's');
      this.homeSlot.innerHTML = '';
      this.homeSlot.appendChild(el('div', 'card act', '<div class="bd" style="padding:16px 18px"><div class="nm" style="font-family:Cinzel,serif;font-size:22px">' + esc(ci.n) + '</div><div class="mt">' + (list.length ? list.length + ' featured project' + (list.length > 1 ? 's' : '') : 'No featured project here yet. Nearest below.') + '</div></div>'));
      (list.length ? list : near).slice(0, 3).forEach(function (p) {
        var a = el('div', 'card', self.cardHTML(p, true)); a.style.marginTop = '8px';
        a.onclick = function () { self.select(p.slug, { fly: true, pop: true }); };
        self.homeSlot.appendChild(a);
      });
    }
  };

  LvaMap.prototype.select = function (slug, o) {
    o = o || {};
    var self = this, p = this.byslug(slug); if (!p) return;
    this.active = p; clearTimeout(this._pt);
    if (this.city && !this.inCity(p, this.city)) { this.city = null; this.refreshChips(); this.renderList(); if (this.mrail) this.renderMCards(); }
    if (this.popup) { this.popup.el.remove(); this.popup = null; }
    if (o.fly) this.maps.forEach(function (m) { self.flyTo(m, self.focusTarget(m, p), 900); });
    else this.redraw();
    if (o.pop) { if (o.fly) this._pt = setTimeout(function () { if (self.active === p) self.showProjectPop(p); }, 920); else this.showProjectPop(p); }
    if (this.homeSlot) {
      var ci = this.cityOf(p);
      this.backBtn();
      this.homeIx.textContent = ci ? ci.n + ': ' + ci.jobs + ' finished' : '';
      var a = el('div', 'card act', this.cardHTML(p, true)); a.onclick = function () { self.openViewer(p); };
      this.homeSlot.innerHTML = ''; this.homeSlot.appendChild(a);
    }
    if (this.cardEls) {
      Object.keys(this.cardEls).forEach(function (k) { self.cardEls[k].classList.toggle('act', k === slug); });
      var ce = this.cardEls[slug];
      if (ce && o.scroll) { var L = this.listEl; L.scrollTo({ top: ce.offsetTop - L.offsetTop - 12, behavior: 'smooth' }); }
    }
    if (this.mrail) {
      var mc = null;
      this.mrail.querySelectorAll('.mc').forEach(function (c) { var on = c.dataset.slug === slug; c.classList.toggle('act', on); if (on) mc = c; });
      if (mc && !o.noScroll) { this._progScroll = true; this.mrail.scrollTo({ left: mc.offsetLeft - (this.mrail.clientWidth - mc.offsetWidth) / 2, behavior: 'smooth' }); clearTimeout(this._ps); this._ps = setTimeout(function () { self._progScroll = false; }, 800); }
      this.updateNav();
    }
  };
  LvaMap.prototype.step = function (d) {
    var list = this.visibleP(); if (!list.length) return;
    var i = list.indexOf(this.active); i = i < 0 ? 0 : (i + d + list.length) % list.length;
    this.select(list[i].slug, { fly: true });
  };

  /* ---------- project viewer ---------- */
  LvaMap.prototype.closeViewer = function () { if (this.vwEl) { this.vwEl.remove(); this.vwEl = null; document.documentElement.style.overflow = this._ovf || ''; } };
  LvaMap.prototype.openViewer = function (p, film) {
    var self = this; this.closeViewer();
    var i = 0, n = p.photos.length, ci = this.cityOf(p);
    var w = el('div', 'vw-wrap');
    w.innerHTML = '<div class="vwb"><div class="stage"></div><div class="info"><button type="button" class="x2" aria-label="Close">&times;</button>' +
      '<div class="pl">' + PLATE[p.cat] + '</div><h3>' + esc(p.name) + '</h3><div class="loc">' + esc(p.city) + ', Texas</div>' +
      '<ul class="facts"><li><span>Type</span>' + esc(p.cat) + '</li><li><span>Location</span>' + esc(p.city) + '</li>' + (ci ? '<li><span>Finished jobs in ' + esc(ci.n) + '</span>' + ci.jobs + '</li>' : '') + '<li><span>Photos</span>' + n + (p.film ? ' + drone film' : '') + '</li></ul>' +
      '<div class="thumbs"></div><div class="acts">' + (p.film ? '<button type="button" class="btn sm fb">&#9654; Watch the film</button>' : '') + '<a class="btn sm ghost" href="/contact">Start a project</a></div>' +
      (p.credit ? '<div class="crd">Photos &copy; ' + esc(p.credit) + '</div>' : '') + '</div></div>';
    var stage = w.querySelector('.stage'), th = w.querySelector('.thumbs');
    p.photos.forEach(function (src, k) { var t = el('i'); t.style.backgroundImage = 'url(' + src + ')'; t.onclick = function () { show(k); }; th.appendChild(t); });
    function show(k) {
      i = (k + n) % n;
      stage.innerHTML = '<img src="' + p.photos[i] + '" alt="' + esc(p.name) + ', photo ' + (i + 1) + '">' + (n > 1 ? '<button type="button" class="nv l" aria-label="Previous photo">&#8249;</button><button type="button" class="nv r" aria-label="Next photo">&#8250;</button>' : '') + '<span class="ct">' + pad2(i + 1) + ' / ' + pad2(n) + '</span>';
      var l = stage.querySelector('.l'), r = stage.querySelector('.r');
      if (l) { l.onclick = function () { show(i - 1); }; r.onclick = function () { show(i + 1); }; }
      th.querySelectorAll('i').forEach(function (t, k2) { t.classList.toggle('on', k2 === i); });
    }
    function playFilm() { stage.innerHTML = '<video src="' + p.film + '" controls autoplay playsinline></video>'; th.querySelectorAll('i').forEach(function (t) { t.classList.remove('on'); }); }
    show(0);
    var fb = w.querySelector('.fb'); if (fb) fb.onclick = playFilm;
    if (film && p.film) playFilm();
    w.querySelector('.x2').onclick = function () { self.closeViewer(); };
    w.addEventListener('click', function (e) { if (e.target === w) self.closeViewer(); });
    this._ovf = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    if (!this.vwRoot) { var host = document.createElement('div'); host.setAttribute('data-lva-viewer', ''); host.style.cssText = 'container-type:normal;contain:none;display:block'; document.body.appendChild(host); this.vwRoot = host.attachShadow({ mode: 'open' }); this.vwRoot.appendChild(el('style', null, CSS)); }
    this.vwRoot.appendChild(w); this.vwEl = w;
  };

  if (!customElements.get('lva-map')) customElements.define('lva-map', LvaMap);
})();
