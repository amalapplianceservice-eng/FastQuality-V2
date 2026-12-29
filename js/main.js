/* Fast Quality Appliance Repair · V2 interactivity */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Preloader (short) ---------- */
  var preloader = document.getElementById('preloader');
  if (preloader) {
    var hidePreloader = function () {
      if (preloader.classList.contains('is-hidden')) return;
      preloader.classList.add('is-hidden');
      setTimeout(function () { if (preloader.parentNode) preloader.remove(); }, 500);
    };
    window.addEventListener('load', function () { setTimeout(hidePreloader, 500); });
    setTimeout(hidePreloader, 2200);
  }

  /* ---------- Header state ---------- */
  var header = document.querySelector('.site-header');
  var mBar = document.querySelector('.m-bar');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (mBar) mBar.classList.toggle('is-visible', y > 480);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- Mega menu (touch / keyboard) ---------- */
  document.querySelectorAll('.has-mega').forEach(function (item) {
    var trigger = item.querySelector(':scope > a');
    trigger.addEventListener('click', function (e) {
      if (window.matchMedia('(hover: none)').matches && !item.classList.contains('is-open')) {
        e.preventDefault();
        item.classList.add('is-open');
      }
    });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) item.classList.remove('is-open'); });
  });

  /* ---------- Services menu: the banner follows the hovered service ---------- */
  document.querySelectorAll('.mega-feature').forEach(function (feat) {
    var item = feat.closest('.has-mega'), list = item.querySelector('.mega-list'), base = feat.querySelector('img');
    var small = feat.querySelector('small'), title = feat.querySelector('strong');
    var page = feat.querySelector('.mf-link'), cta = feat.querySelector('.mf-cta');
    var root = base.getAttribute('src').split('assets/')[0] + 'assets/img/menu/';
    var PHOTO = { refrigerator: 'fridge', dryer: 'dryer', oven: 'oven', microwave: 'microwave', 'wine-cooler': 'wine-cooler', dishwasher: 'dishwasher', washer: 'washer' };
    var SERVICE = { refrigerator: 'Refrigerator', dryer: 'Dryer', oven: 'Oven', microwave: 'Microwave', 'wine-cooler': 'Wine Cooler', dishwasher: 'Dishwasher', washer: 'Washer' };
    var home = { service: cta.dataset.service, href: page.getAttribute('href'), small: small.textContent, title: title.textContent };
    var shots = {}, current = '';
    var keyOf = function (a) { var m = /(?:^|\/)([a-z-]+)-repair$/.exec(a.getAttribute('href')); return m && PHOTO[m[1]] ? m[1] : ''; };
    /* photos are only requested once the menu is actually used */
    var load = function () {
      if (load.done) return; load.done = true;
      Object.keys(PHOTO).forEach(function (k) {
        var im = new Image(); im.alt = ''; im.className = 'mf-shot'; im.src = root + PHOTO[k] + '.webp?v=3';
        base.insertAdjacentElement('afterend', im); shots[k] = im;
      });
    };
    var show = function (key, link) {
      if (key === current) return;
      current = key;
      Object.keys(shots).forEach(function (k) { shots[k].classList.toggle('is-on', k === key); });
      feat.classList.toggle('has-shot', !!key);
      /* photo and title lead to the service page, only the button opens the form (appliance already chosen) */
      page.setAttribute('href', key ? link.getAttribute('href') : home.href);
      cta.dataset.service = key ? SERVICE[key] : home.service;
      small.textContent = key ? 'For your home' : home.small;
      title.textContent = key ? link.textContent.trim() : home.title;
    };
    item.addEventListener('mouseenter', load);
    item.addEventListener('focusin', load);
    ['mouseover', 'focusin'].forEach(function (ev) {
      list.addEventListener(ev, function (e) { var a = e.target.closest('a'); if (a) { load(); show(keyOf(a), a); } });
    });
    item.addEventListener('mouseleave', function () { if (!item.contains(document.activeElement)) show(''); });
    item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget) && !item.matches(':hover')) show(''); });
  });

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('mobile-menu');
  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    doc.classList.toggle('no-scroll', open);
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- Live "open now" status (Pacific time, 9 AM to 6 PM daily) ---------- */
  var statusEls = document.querySelectorAll('[data-open-status]');
  if (statusEls.length) {
    var hourNow = function () {
      try {
        var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
        var h = 0, m = 0;
        parts.forEach(function (p) { if (p.type === 'hour') h = parseInt(p.value, 10) % 24; if (p.type === 'minute') m = parseInt(p.value, 10); });
        return h + m / 60;
      } catch (err) { return null; }
    };
    var updateStatus = function () {
      var h = hourNow();
      if (h === null) return;
      var open = h >= 9 && h < 18;
      statusEls.forEach(function (el) {
        el.classList.toggle('is-closed', !open);
        var label = el.querySelector('.status-text');
        if (label) label.textContent = open ? 'Open now · until 6:00 PM' : 'Closed now · opens 9:00 AM';
      });
    };
    updateStatus();
    setInterval(updateStatus, 60000);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('[data-reveal], .steps-wrap, .wr');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseFloat(el.dataset.count);
    var suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    var start = performance.now(), dur = 1600;
    (function tick(now) {
      var t = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { cio.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = c.dataset.count + (c.dataset.suffix || ''); });
  }

  /* ---------- FAQ: one open at a time, smooth height ---------- */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var summary = item.querySelector('summary');
    var answer = item.querySelector('.faq-answer');
    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (item.dataset.animating) return;
      if (item.open) { closeItem(item); }
      else {
        faqItems.forEach(function (o) { if (o !== item && o.open) closeItem(o); });
        item.open = true;
        if (reduceMotion || !answer.animate) return;
        var h = answer.scrollHeight;
        item.dataset.animating = '1';
        var a = answer.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.22,.61,.36,1)' });
        a.onfinish = function () { delete item.dataset.animating; };
      }
    });
    function closeItem(it) {
      var ans = it.querySelector('.faq-answer');
      if (reduceMotion || !ans.animate) { it.open = false; return; }
      it.dataset.animating = '1';
      var a = ans.animate([{ height: ans.scrollHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: 'ease-in' });
      a.onfinish = function () { it.open = false; delete it.dataset.animating; };
    }
  });

  /* ---------- Service-area map ---------- */
  var mapEl = document.getElementById('serviceMap');
  function initMap() {
    if (!mapEl || !window.L || mapEl.dataset.ready) return;
    mapEl.dataset.ready = '1';
    var map = L.map(mapEl, { scrollWheelZoom: false, zoomControl: true, attributionControl: true, zoomSnap: 0.25, zoomDelta: 0.5, fadeAnimation: false });
    map.attributionControl.setPrefix(false);
    /* Light, real-map look (CARTO Voyager). City names sit on their own pane above the service-area fill. */
    var CARTO_KEY = 'cb1_3hzx_5_05998b3bb1de50ce946bbe80';
    var q = CARTO_KEY ? '?key=' + CARTO_KEY : '';
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png' + q, {
      maxZoom: 19, attribution: '&copy; OpenStreetMap, &copy; CARTO'
    }).addTo(map);
    map.createPane('labels');
    map.getPane('labels').style.zIndex = 450;
    map.getPane('labels').style.pointerEvents = 'none';
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png' + q, {
      maxZoom: 19, pane: 'labels'
    }).addTo(map);
    var area = [
      [34.12, -117.72], [34.19, -117.63], [34.20, -117.45], [34.245, -117.34], [34.22, -117.18],
      [34.12, -117.05], [34.05, -116.98], [33.93, -116.97], [33.78, -117.02],
      [33.70, -117.17], [33.68, -117.35], [33.73, -117.50], [33.82, -117.58],
      [33.93, -117.68], [34.02, -117.73]
    ];
    var AREA_STYLE = { color: '#2C6FBF', weight: 2.5, opacity: .9, fillColor: '#2C6FBF', fillOpacity: 0.16, dashArray: null };
    var AREA_DIM = { color: '#2C6FBF', weight: 1.5, opacity: .45, fillColor: '#2C6FBF', fillOpacity: 0.04, dashArray: '6 6' };
    var poly = L.polygon(area, AREA_STYLE).addTo(map);
    var pin = L.divIcon({ className: 'fq-pin', html: '<span style="display:block;width:22px;height:22px;border-radius:50%;background:#fff;border:5px solid #F07818;box-shadow:0 0 0 8px rgba(240,120,24,.2),0 6px 14px rgba(14,35,64,.35)"></span>', iconSize: [22, 22], iconAnchor: [11, 11] });
    L.marker([33.9732732, -117.3475771], { icon: pin, zIndexOffset: 1000 }).addTo(map).bindPopup('<strong>Fast Quality Appliance Repair</strong><br>4020 Chicago Ave, Riverside, CA 92507');
    var fitAll = function (animate) { map.flyToBounds(poly.getBounds().pad(-0.02), { padding: [8, 8], duration: animate ? 0.8 : 0, animate: !!animate }); };
    map.fitBounds(poly.getBounds().pad(-0.02), { padding: [8, 8] });

    /* City chips: click a city to highlight its real boundary (OpenStreetMap data, simplified) */
    var CITY_SHAPES = {"Rancho Cucamonga":[[[34.1591,-117.6366],[34.1466,-117.6358],[34.1363,-117.63],[34.1325,-117.627],[34.1325,-117.6251],[34.1305,-117.6231],[34.1216,-117.6196],[34.1228,-117.6231],[34.1187,-117.6235],[34.1187,-117.6249],[34.1165,-117.626],[34.1179,-117.6263],[34.118,-117.6272],[34.1165,-117.6288],[34.1122,-117.6288],[34.1117,-117.6275],[34.1083,-117.6275],[34.1083,-117.6286],[34.0922,-117.6286],[34.0921,-117.6089],[34.0851,-117.6037],[34.0849,-117.6046],[34.0813,-117.602],[34.0776,-117.6011],[34.0772,-117.5241],[34.0898,-117.5238],[34.0894,-117.515],[34.1215,-117.5146],[34.1504,-117.4789],[34.1505,-117.4883],[34.179,-117.4885],[34.1775,-117.5234],[34.1792,-117.5408],[34.1794,-117.5538],[34.1724,-117.554],[34.1724,-117.5587],[34.1795,-117.5581],[34.1795,-117.5755],[34.1652,-117.5755],[34.1646,-117.6282],[34.1713,-117.6283],[34.1712,-117.6305],[34.1681,-117.6306],[34.1679,-117.6342],[34.1593,-117.6343],[34.1591,-117.6366]]],"Ontario":[[[34.0549,-117.6829],[34.0531,-117.6829],[34.0532,-117.6808],[34.0354,-117.6808],[34.0354,-117.6818],[34.0336,-117.6818],[34.0336,-117.6786],[34.0318,-117.6785],[34.0319,-117.672],[34.0304,-117.672],[34.0304,-117.6676],[34.0319,-117.6678],[34.032,-117.6568],[34.0304,-117.6567],[34.0304,-117.6546],[34.0193,-117.6545],[34.0193,-117.6508],[33.9831,-117.6507],[33.9833,-117.6069],[33.9754,-117.6069],[33.9753,-117.5998],[33.9885,-117.5584],[34.0335,-117.5584],[34.0334,-117.5243],[34.0772,-117.5241],[34.0776,-117.6011],[34.0813,-117.602],[34.0849,-117.6046],[34.0851,-117.6037],[34.0921,-117.6089],[34.0922,-117.6286],[34.0934,-117.6333],[34.0871,-117.6333],[34.0869,-117.681],[34.0549,-117.6808],[34.0549,-117.6829]]],"Fontana":[[[34.0334,-117.5243],[34.034,-117.4011],[34.038,-117.4095],[34.0446,-117.4095],[34.0475,-117.4014],[34.0485,-117.4225],[34.085,-117.4183],[34.085,-117.4053],[34.1213,-117.4054],[34.1213,-117.4273],[34.176,-117.4318],[34.1858,-117.439],[34.1726,-117.4536],[34.1723,-117.4838],[34.179,-117.4885],[34.1505,-117.4883],[34.1504,-117.4789],[34.1215,-117.5146],[34.1045,-117.5149],[34.1065,-117.4603],[34.0921,-117.4581],[34.0702,-117.4756],[34.0756,-117.4932],[34.0657,-117.4958],[34.0675,-117.5241],[34.0334,-117.5243]]],"San Bernardino":[[[34.2113,-117.4031],[34.1686,-117.3675],[34.175,-117.3523],[34.1661,-117.3605],[34.1696,-117.3468],[34.1532,-117.331],[34.1362,-117.3311],[34.1434,-117.3458],[34.1259,-117.3518],[34.1159,-117.341],[34.1177,-117.353],[34.085,-117.3594],[34.095,-117.3183],[34.0685,-117.302],[34.0633,-117.2877],[34.0503,-117.2873],[34.0549,-117.2713],[34.0641,-117.2693],[34.0671,-117.2437],[34.086,-117.2424],[34.0993,-117.2089],[34.1062,-117.2089],[34.1086,-117.2371],[34.114,-117.2371],[34.1046,-117.249],[34.1046,-117.2787],[34.1102,-117.2788],[34.1127,-117.2706],[34.1083,-117.2737],[34.1074,-117.2668],[34.1158,-117.261],[34.1103,-117.2516],[34.1213,-117.2489],[34.1217,-117.2654],[34.1286,-117.2655],[34.128,-117.2561],[34.1355,-117.2586],[34.1359,-117.2437],[34.1233,-117.2415],[34.1213,-117.2273],[34.1378,-117.2284],[34.1234,-117.2095],[34.1316,-117.2151],[34.1272,-117.2],[34.1321,-117.1956],[34.1358,-117.2022],[34.1324,-117.1807],[34.1427,-117.1651],[34.1428,-117.1736],[34.1499,-117.1736],[34.1466,-117.2],[34.1573,-117.1998],[34.1483,-117.226],[34.1648,-117.2261],[34.1651,-117.2437],[34.1703,-117.2437],[34.165,-117.2623],[34.176,-117.2596],[34.1792,-117.2658],[34.1829,-117.2616],[34.1788,-117.2265],[34.1931,-117.2263],[34.1899,-117.2704],[34.2014,-117.2704],[34.2105,-117.2876],[34.1911,-117.2792],[34.191,-117.2965],[34.184,-117.2974],[34.1896,-117.3102],[34.1996,-117.3044],[34.1944,-117.3249],[34.2008,-117.3317],[34.2234,-117.3219],[34.2235,-117.3345],[34.2306,-117.3346],[34.2235,-117.3482],[34.2196,-117.3348],[34.2082,-117.3342],[34.2157,-117.3684],[34.234,-117.3657],[34.2339,-117.373],[34.2196,-117.3753],[34.2273,-117.3952],[34.2198,-117.3985],[34.1922,-117.3635],[34.1844,-117.3736],[34.1953,-117.373],[34.206,-117.3931],[34.2049,-117.3844],[34.2084,-117.3869],[34.219,-117.4004],[34.2113,-117.4031]]],"Corona":[[[33.8754,-117.6732],[33.8693,-117.6715],[33.8765,-117.6595],[33.8715,-117.6591],[33.8686,-117.6451],[33.8598,-117.6451],[33.8594,-117.6134],[33.8443,-117.6193],[33.8333,-117.5996],[33.8413,-117.5972],[33.8297,-117.5896],[33.8119,-117.5535],[33.8,-117.5534],[33.8003,-117.5244],[33.8076,-117.5279],[33.8147,-117.5199],[33.8042,-117.4925],[33.8143,-117.4918],[33.8146,-117.4988],[33.8254,-117.5033],[33.8293,-117.5271],[33.8238,-117.5245],[33.8237,-117.5368],[33.8304,-117.5365],[33.8315,-117.5303],[33.8317,-117.5365],[33.854,-117.535],[33.8536,-117.5262],[33.8589,-117.5263],[33.8455,-117.4955],[33.8313,-117.5011],[33.8358,-117.4847],[33.8515,-117.4838],[33.864,-117.4915],[33.8665,-117.4863],[33.8754,-117.532],[33.8899,-117.5003],[33.9098,-117.5107],[33.9022,-117.5151],[33.9022,-117.5236],[33.9081,-117.526],[33.8974,-117.5399],[33.9021,-117.5569],[33.8948,-117.5586],[33.8937,-117.5669],[33.9075,-117.5763],[33.9162,-117.5927],[33.9039,-117.6091],[33.908,-117.6165],[33.9012,-117.6168],[33.9011,-117.6245],[33.8941,-117.6232],[33.8912,-117.6121],[33.8834,-117.6256],[33.877,-117.5998],[33.8679,-117.609],[33.8719,-117.6138],[33.8646,-117.6124],[33.8813,-117.6208],[33.8838,-117.63],[33.8798,-117.6563],[33.8878,-117.6659],[33.8754,-117.6732]]],"Riverside":[[[33.9535,-117.5238],[33.9457,-117.5237],[33.941,-117.5116],[33.9298,-117.5173],[33.9016,-117.5107],[33.8827,-117.4974],[33.8876,-117.4858],[33.8813,-117.4755],[33.8895,-117.4649],[33.8846,-117.4608],[33.8871,-117.3836],[33.9016,-117.3835],[33.9019,-117.3312],[33.8883,-117.3314],[33.8834,-117.3531],[33.8805,-117.3487],[33.8726,-117.3532],[33.873,-117.3138],[33.8881,-117.3139],[33.8876,-117.292],[33.9041,-117.2921],[33.8984,-117.3138],[33.9093,-117.3194],[33.9159,-117.3137],[33.9168,-117.2832],[33.9313,-117.289],[33.9315,-117.2788],[33.9429,-117.279],[33.9539,-117.3138],[33.9863,-117.3048],[33.9943,-117.3096],[33.9943,-117.331],[34.0009,-117.317],[33.9973,-117.3091],[34.0047,-117.3039],[34.0066,-117.334],[34.0132,-117.3338],[34.012,-117.3494],[34.0194,-117.3475],[34.0181,-117.3677],[33.976,-117.4057],[33.9624,-117.4635],[33.9591,-117.5189],[33.9535,-117.5238]]],"Redlands":[[[34.0671,-117.2437],[34.0643,-117.2272],[34.0556,-117.2196],[34.0359,-117.2174],[34.0317,-117.2086],[34.0185,-117.2081],[34.0181,-117.2252],[34.0042,-117.2254],[34.004,-117.1047],[34.0224,-117.1067],[34.0265,-117.126],[34.0366,-117.1388],[34.091,-117.1383],[34.0911,-117.1212],[34.0735,-117.1216],[34.0716,-117.1159],[34.0741,-117.075],[34.0626,-117.0833],[34.0625,-117.0687],[34.0734,-117.0681],[34.0741,-117.0746],[34.0773,-117.0515],[34.0773,-117.1036],[34.0918,-117.112],[34.0921,-117.135],[34.0993,-117.1349],[34.1016,-117.2089],[34.086,-117.2424],[34.0671,-117.2437]]],"Moreno Valley":[[[33.9557,-117.2966],[33.9462,-117.2965],[33.9429,-117.279],[33.9315,-117.2788],[33.9313,-117.289],[33.9091,-117.2802],[33.9101,-117.2437],[33.8591,-117.244],[33.8591,-117.2044],[33.8678,-117.2088],[33.8657,-117.2037],[33.8926,-117.1747],[33.8942,-117.1588],[33.905,-117.1471],[33.8885,-117.1297],[33.9028,-117.1205],[33.9038,-117.1022],[33.8985,-117.1021],[33.904,-117.0882],[33.9379,-117.1269],[33.939,-117.1393],[33.9613,-117.1485],[33.9682,-117.165],[33.9613,-117.1652],[33.962,-117.2182],[33.9682,-117.2182],[33.9675,-117.2257],[33.9824,-117.2255],[33.9829,-117.2591],[33.9879,-117.2633],[33.9833,-117.2636],[33.9824,-117.2756],[33.9774,-117.2703],[33.9682,-117.2726],[33.9679,-117.2615],[33.9612,-117.2643],[33.9612,-117.2718],[33.9542,-117.2719],[33.9541,-117.2616],[33.9508,-117.2788],[33.9613,-117.2905],[33.9613,-117.2965],[33.9557,-117.2966]]]};
    var cityLayer = null;
    var chipsEl = document.querySelectorAll('.city-chip');
    var cityToken = 0;
    var hintEl = document.querySelector('.map-hint'), resetEl = document.querySelector('.map-reset');
    /* every city is also clickable on the map itself */
    var OUT = { color: '#2C6FBF', weight: 1.5, opacity: .7, fillColor: '#2C6FBF', fillOpacity: .1 };
    var OUT_HOVER = { color: '#F07818', weight: 2.5, opacity: 1, fillColor: '#F07818', fillOpacity: .2 };
    var outRenderer = L.svg({ padding: 1 }), outlines = {}, current = 'all';
    Object.keys(CITY_SHAPES).forEach(function (name) {
      var o = L.polygon(CITY_SHAPES[name], Object.assign({ renderer: outRenderer, className: 'fq-city-out' }, OUT)).addTo(map);
      o.on('mouseover', function () { if (current !== name) o.setStyle(OUT_HOVER); });
      o.on('mouseout', function () { o.setStyle(OUT); });
      o.on('click', function () { if (current !== name) { o.setStyle(OUT); showCity(name); } });
      outlines[name] = o;
    });
    var showCity = function (name) {
      var token = ++cityToken;
      current = CITY_SHAPES[name] ? name : 'all';
      if (hintEl) hintEl.hidden = true;
      if (resetEl) resetEl.hidden = current === 'all';
      if (cityLayer) { map.removeLayer(cityLayer); cityLayer = null; }
      Object.keys(outlines).forEach(function (n) { if (!map.hasLayer(outlines[n])) outlines[n].setStyle(OUT).addTo(map); });
      chipsEl.forEach(function (c) { var on = c.dataset.city === name; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
      if (name === 'all' || !CITY_SHAPES[name]) { poly.setStyle(AREA_STYLE); fitAll(true); if (hintEl) hintEl.hidden = false; return; }
      poly.setStyle(AREA_DIM);
      /* fly first, then draw the city once the map has settled, so the shape always lands in the right place */
      var cb = L.latLngBounds(CITY_SHAPES[name][0]);
      CITY_SHAPES[name].forEach(function (r) { cb.extend(L.latLngBounds(r)); });
      var draw = function () {
        if (token !== cityToken) return;
        map.removeLayer(outlines[name]);
        cityLayer = L.polygon(CITY_SHAPES[name], { renderer: outRenderer, color: '#F07818', weight: 3, opacity: 1, fillColor: '#F07818', fillOpacity: 0.22, className: 'fq-city' }).addTo(map);
        cityLayer.bindTooltip(name, { permanent: true, direction: 'center', className: 'fq-city-label' });
      };
      var z = Math.min(12, Math.floor(map.getBoundsZoom(cb, false, L.point(160, 160))));
      var c = cb.getCenter();
      /* flyTo and setView cancel any flight still heading to a previous city.
         map.stop() is avoided: it starts its own zoom snap that moves the map again. */
      if (Math.abs(map.getZoom() - z) < 0.01 && map.getCenter().distanceTo(c) < 50) { map.setView(c, z, { animate: false }); draw(); return; }
      map.flyTo(c, z, { duration: 0.8 });
      /* wait for the fly that ends at this city (an interrupted earlier fly also fires moveend) */
      var onEnd = function () {
        if (token !== cityToken) { map.off('moveend', onEnd); return; }
        if (Math.abs(map.getZoom() - z) > 0.01 || map.getCenter().distanceTo(c) > 300) return;
        map.off('moveend', onEnd); draw();
      };
      map.on('moveend', onEnd);
    };
    if (resetEl) resetEl.addEventListener('click', function () { showCity('all'); });
    chipsEl.forEach(function (c) { c.addEventListener('click', function () {
      showCity(c.classList.contains('is-active') && c.dataset.city !== 'all' ? 'all' : c.dataset.city);
      /* on phones the map sits below the list: bring it into view */
      if (window.matchMedia('(max-width: 900px)').matches) mapEl.parentNode.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }); });
  }
  if (mapEl) {
    if ('IntersectionObserver' in window) {
      var mio = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          mio.disconnect();
          if (window.L) initMap();
          else window.addEventListener('load', initMap);
        }
      }, { rootMargin: '300px' });
      mio.observe(mapEl);
    } else { window.addEventListener('load', initMap); }
  }

  /* ---------- Services showroom: hover/focus to preview, gentle autoplay on desktop ---------- */
  var stage = document.querySelector('[data-showroom]');
  if (stage) {
    var srItems = Array.prototype.slice.call(stage.querySelectorAll('.sr-item'));
    var srDots = Array.prototype.slice.call(document.querySelectorAll('.sr-dots i'));
    var srDesk = window.matchMedia('(min-width: 901px)');
    var SR_DUR = 5000, srCur = 0, srTimer = null, srInView = false, srHover = false;
    stage.style.setProperty('--sr-dur', SR_DUR + 'ms');
    var srSet = function (i) {
      srCur = i;
      srItems.forEach(function (it, k) { it.classList.toggle('is-active', k === i); });
    };
    var srStop = function () { clearTimeout(srTimer); stage.classList.remove('is-playing'); };
    var srPlay = function () {
      srStop();
      if (!srDesk.matches || reduceMotion || !srInView || srHover || document.hidden) return;
      void stage.offsetWidth;
      stage.classList.add('is-playing');
      srTimer = setTimeout(function () { srSet((srCur + 1) % srItems.length); srPlay(); }, SR_DUR);
    };
    srItems.forEach(function (it, k) {
      var row = it.querySelector('.sr-row');
      row.addEventListener('mouseenter', function () { srSet(k); });
      row.addEventListener('focus', function () { srSet(k); srHover = true; srStop(); });
      row.addEventListener('blur', function () { srHover = false; srPlay(); });
    });
    stage.addEventListener('mouseenter', function () { srHover = true; srStop(); });
    stage.addEventListener('mouseleave', function () { srHover = false; stage.style.setProperty('--mx', 0); stage.style.setProperty('--my', 0); srPlay(); });
    var srRaf = 0;
    stage.addEventListener('mousemove', function (e) {
      if (!srDesk.matches || reduceMotion || srRaf) return;
      srRaf = requestAnimationFrame(function () {
        srRaf = 0;
        var r = stage.getBoundingClientRect();
        stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
        stage.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
      });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        srInView = entries[0].isIntersecting;
        if (srInView) srPlay(); else srStop();
      }, { threshold: .4 }).observe(stage);
    }
    document.addEventListener('visibilitychange', srPlay);
    if (srDesk.addEventListener) srDesk.addEventListener('change', srPlay);
    /* mobile carousel dots follow the swipe position */
    var srScrollRaf = 0;
    stage.addEventListener('scroll', function () {
      if (srScrollRaf) return;
      srScrollRaf = requestAnimationFrame(function () {
        srScrollRaf = 0;
        var w = srItems[0].offsetWidth + 12;
        var idx = Math.min(srItems.length - 1, Math.round(stage.scrollLeft / w));
        srDots.forEach(function (d, k) { d.classList.toggle('is-active', k === idx); });
      });
    }, { passive: true });
  }

  /* ---------- Hero: line up "Book My Repair" with the hero buttons on desktop ---------- */
  (function () {
    var copy = document.querySelector('.hero-copy'), wrap = document.querySelector('.book-wrap');
    var acts = document.querySelector('.hero-actions'), btn = document.querySelector('.book-card .book-form button[type="submit"]');
    if (!copy || !wrap || !acts || !btn) return;
    function align() {
      copy.style.marginTop = wrap.style.marginTop = '';
      if (window.innerWidth < 1025) return;
      var d = acts.getBoundingClientRect().top - btn.getBoundingClientRect().top;
      if (d > 0) wrap.style.marginTop = d + 'px'; else if (d < 0) copy.style.marginTop = -d + 'px';
    }
    align();
    window.addEventListener('load', align);
    window.addEventListener('resize', align);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(align);
    var issue = document.querySelector('.book-card .issue-field');
    if (issue && 'MutationObserver' in window) new MutationObserver(align).observe(issue, { attributes: true, attributeFilter: ['hidden'] });
  })();

  /* ---------- Our Work lightbox ---------- */
  (function () {
    var box = document.querySelector('.work-lightbox');
    var opens = Array.prototype.slice.call(document.querySelectorAll('.work-open'));
    if (!box || !opens.length || typeof box.showModal !== 'function') return;
    var img = box.querySelector('img'), cap = box.querySelector('figcaption'), count = box.querySelector('.wl-count');
    var cur = 0, x0 = null;
    function show(i) {
      cur = (i + opens.length) % opens.length;
      var b = opens[cur], t = b.querySelector('img');
      img.src = b.getAttribute('data-full'); img.alt = t.alt;
      cap.querySelector('.work-tag').textContent = b.querySelector('.work-tag').textContent;
      cap.querySelector('strong').textContent = b.querySelector('strong').textContent;
      cap.querySelector('.work-note').textContent = b.querySelector('.work-note').textContent;
      count.textContent = (cur + 1) + ' / ' + opens.length;
    }
    opens.forEach(function (b, i) { b.addEventListener('click', function () { show(i); box.showModal(); document.body.style.overflow = 'hidden'; }); });
    box.addEventListener('close', function () { document.body.style.overflow = ''; opens[cur].focus(); });
    box.querySelector('.wl-close').addEventListener('click', function () { box.close(); });
    box.querySelector('.wl-prev').addEventListener('click', function () { show(cur - 1); });
    box.querySelector('.wl-next').addEventListener('click', function () { show(cur + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    box.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); x0 = null; });
  })();

  /* ---------- Year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Booking modal ---------- */
  var modal = document.getElementById('booking-modal');
  var lastFocus = null, preset = '';
  /* data-service on the button that opened the form picks the appliance.
     Opened by a plain button later, that automatic pick goes back to the page default;
     an appliance the visitor chose by hand is never changed. */
  function presetService(value) {
    var radios = Array.prototype.slice.call(modal.querySelectorAll('input[name="appliance"]'));
    var now = radios.filter(function (r) { return r.checked; })[0], pick = null;
    if (value) pick = radios.filter(function (r) { return r.value === value; })[0];
    else if (preset && now && now.value === preset) {
      now.checked = false;
      pick = radios.filter(function (r) { return r.defaultChecked; })[0];
    }
    preset = value || '';
    if (pick) { pick.checked = true; pick.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  function openModal(e) {
    if (!modal) return;
    // On the home page, scroll to the inline form instead when it's on screen-friendly desktop
    if (e) e.preventDefault();
    var opener = e && e.currentTarget;
    presetService((opener && opener.dataset && opener.dataset.service) || '');
    lastFocus = document.activeElement;
    /* focus inside the Services menu would keep it open behind the form */
    if (lastFocus && lastFocus.closest && lastFocus.closest('.mega')) { lastFocus.blur(); lastFocus = null; }
    document.querySelectorAll('.has-mega.is-open').forEach(function (m) { m.classList.remove('is-open'); });
    setMenu(false);
    modal.hidden = false;
    requestAnimationFrame(function () { modal.classList.add('is-visible'); });
    doc.classList.add('no-scroll');
    var first = modal.querySelector('.chip input:checked') || modal.querySelector('.chip input');
    setTimeout(function () { if (first) first.focus({ preventScroll: true }); }, 80);
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-visible');
    doc.classList.remove('no-scroll');
    setTimeout(function () { modal.hidden = true; }, 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  if (modal) {
    document.querySelectorAll('a[href$="#book"], [data-open-booking]').forEach(function (a) { a.addEventListener('click', openModal); });
    modal.querySelector('.modal-close').addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }

  /* ---------- Booking forms ---------- */
  function formatPhone(v) {
    var d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length === 11 && d[0] === '1') d = d.slice(1);
    d = d.slice(0, 10);
    if (d.length < 4) return d;
    if (d.length < 7) return '(' + d.slice(0, 3) + ') ' + d.slice(3);
    return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
  }

  document.querySelectorAll('.book-form').forEach(function (form) {
    var issueField = form.querySelector('.issue-field');
    var issueInput = issueField ? issueField.querySelector('input') : null;
    var chips = form.querySelector('.chips');
    var radios = form.querySelectorAll('input[name="appliance"]');

    function syncIssue() {
      var sel = form.querySelector('input[name="appliance"]:checked');
      var show = !!sel && sel.value === 'Other';
      if (issueField) issueField.hidden = !show;
      if (issueInput) issueInput.required = show;
      if (chips && sel) chips.classList.remove('is-invalid');
    }
    radios.forEach(function (r) { r.addEventListener('change', syncIssue); });
    syncIssue();

    var phone = form.querySelector('input[type="tel"]');
    if (phone) phone.addEventListener('input', function () {
      var end = phone.selectionEnd === phone.value.length;
      phone.value = formatPhone(phone.value);
      if (end) phone.setSelectionRange(phone.value.length, phone.value.length);
    });

    form.querySelectorAll('.field input, .field select, .field textarea').forEach(function (inp) {
      ['input', 'change'].forEach(function (ev) { inp.addEventListener(ev, function () { inp.closest('.field').classList.remove('is-invalid'); }); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      if (chips && !form.querySelector('input[name="appliance"]:checked')) { chips.classList.add('is-invalid'); ok = false; }
      form.querySelectorAll('.field input[required], .field select[required]').forEach(function (inp) {
        var bad = !inp.value.trim() || (inp.type === 'tel' && inp.value.replace(/\D/g, '').length < 10);
        inp.closest('.field').classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      if (!ok) {
        var firstBad = form.querySelector('.is-invalid input, .is-invalid select, .chips.is-invalid input');
        if (firstBad) firstBad.focus();
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      var label = btn.querySelector('.btn-label') || btn;
      var original = label.textContent;
      btn.disabled = true;
      label.textContent = 'Sending…';

      var data = new FormData(form);
      data.append('page', document.title + ' | ' + location.href);

      fetch(form.getAttribute('action'), { method: 'POST', body: data })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (res) {
          if (res && res.ok) {
            btn.classList.add('is-success');
            label.textContent = '✓ Request received!';
            form.reset();
            syncIssue();
            setTimeout(function () {
              btn.classList.remove('is-success'); label.textContent = original; btn.disabled = false;
              if (form.closest('.modal-overlay')) closeModal();
            }, 3500);
          } else { fail(); }
        })
        .catch(fail);

      function fail() {
        btn.classList.add('is-error');
        label.textContent = 'Couldn’t send. Call 909-554-3252';
        btn.disabled = false;
        setTimeout(function () { btn.classList.remove('is-error'); label.textContent = original; }, 4500);
      }
    });
  });
  /* ---------- Careers application: 4 steps, per-step validation, live progress ---------- */
  (function () {
    var f = document.querySelector('.jb-form');
    if (!f) return;
    var steps = Array.prototype.slice.call(f.querySelectorAll('.jb-step'));
    var bar = document.querySelector('.jb-progress-bar'), lbl = document.querySelector('.jb-progress-label'), pct = document.querySelector('.jb-progress-pct');
    var back = f.querySelector('.jb-back'), next = f.querySelector('.jb-next'), submit = f.querySelector('.jb-submit'), err = f.querySelector('.jb-error');
    var at = 0;
    var answered = function (q) {
      var inputs = q.querySelectorAll('input, select, textarea');
      if (!inputs.length) return false;
      var t = inputs[0].type;
      if (t === 'radio' || t === 'checkbox') return Array.prototype.some.call(inputs, function (i) { return i.checked; });
      var v = inputs[0].value.trim();
      return v !== '' && (t !== 'tel' || (v.match(/\d/g) || []).length >= 10);
    };
    var isReq = function (q) { return !!q.querySelector('[required]'); };
    var progress = function () {
      var total = 0, done = 0;
      f.querySelectorAll('[data-q]').forEach(function (q) { var w = isReq(q) ? 2 : 1; total += w; if (answered(q)) done += w; });
      var p = total ? done / total : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      pct.textContent = Math.round(p * 100) + '%';
    };
    var show = function (i) {
      at = i;
      steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      back.hidden = i === 0; next.hidden = i === steps.length - 1; submit.hidden = i !== steps.length - 1;
      lbl.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
      err.hidden = true;
      var first = steps[i].querySelector('input:not([type=radio]):not([type=checkbox]), select');
      if (first && i > 0) first.focus({ preventScroll: true });
    };
    var valid = function (i) {
      var ok = true;
      steps[i].querySelectorAll('[data-q]').forEach(function (q) {
        var bad = isReq(q) && !answered(q);
        q.classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      var email = steps[i].querySelector('input[type=email]');
      if (email && email.value && !email.checkValidity()) { email.closest('[data-q]').classList.add('is-invalid'); ok = false; }
      err.hidden = ok;
      return ok;
    };
    var tel = f.querySelector('input[type=tel]');
    if (tel) tel.addEventListener('input', function () { tel.value = formatPhone(tel.value); });
    f.addEventListener('input', function (e) { var q = e.target.closest('[data-q]'); if (q && answered(q)) q.classList.remove('is-invalid'); progress(); });
    f.addEventListener('change', progress);
    next.addEventListener('click', function () { if (valid(at)) show(at + 1); });
    back.addEventListener('click', function () { show(at - 1); });
    f.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && !next.hidden) { e.preventDefault(); next.click(); }
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valid(at)) return;
      submit.disabled = true; submit.textContent = 'Sending…';
      fetch(f.getAttribute('action'), { method: 'POST', body: new FormData(f) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (res) {
          if (!res || !res.ok) throw new Error('send');
          f.hidden = true;
          document.querySelector('.jb-done').hidden = false;
          bar.style.transform = 'scaleX(1)'; pct.textContent = '100%'; lbl.textContent = 'Done';
        })
        .catch(function () {
          submit.disabled = false; submit.textContent = 'Submit Application';
          err.textContent = 'Couldn’t send. Please call 909-554-3252.'; err.hidden = false;
        });
    });
    show(0); progress();
  })();

  /* ---------- Section links: land exactly on the target ----------
     Images and the reviews widget load while the page scrolls and push sections down,
     so the target is re-measured on every frame and kept in place for a moment after. */
  (function () {
    var root = document.scrollingElement || doc, run = 0;
    var stop = function () { run++; };
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (t) { window.addEventListener(t, stop, { passive: true, capture: true }); });
    var goal = function (el) {
      var shell = document.querySelector('.header-shell');
      var top = shell ? Math.max(shell.offsetHeight + 24, 0) : 96;
      /* service area: the whole block goes right under the header, with no empty space above it */
      var grid = el.id === 'map' && el.querySelector('.area-grid');
      if (window.innerWidth <= 760) top -= 8;
      var y = (grid || el).getBoundingClientRect().top + window.pageYOffset - top - (grid ? 8 : 4);
      return Math.max(0, Math.min(Math.round(y), root.scrollHeight - window.innerHeight));
    };
    var go = function (el, smooth) {
      var id = ++run, from = window.pageYOffset, t0 = performance.now(), dur = smooth ? 900 : 0;
      var frame = function (now) {
        if (id !== run) return;
        var t = dur ? Math.max(0, Math.min(1, (now - t0) / dur)) : 1, y = goal(el);
        var k = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        var next = from + (y - from) * k;
        if (Math.abs(next - window.pageYOffset) > 1) window.scrollTo({ top: next, behavior: 'instant' });
        if (now - t0 < dur + 4000) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    var target = function (hash) {
      if (!hash || hash === '#book' || hash === '#main') return null;
      var el = document.getElementById(hash.slice(1));
      return el && el.tagName === 'SECTION' ? el : null;
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="#"]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.origin !== location.origin || a.pathname !== location.pathname) return;
      var el = target(a.hash);
      if (!el) return;
      e.preventDefault();
      if (location.hash !== a.hash) history.pushState(null, '', a.hash);
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
      go(el, !reduceMotion);
    });
    var first = target(location.hash);
    if (first) window.addEventListener('load', function () { if (!run) go(first, false); });
  })();

})();
