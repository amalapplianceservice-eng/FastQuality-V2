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
    var map = L.map(mapEl, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
    map.attributionControl.setPrefix(false);
    /* Dark basemap, same look as V1. Paste a CARTO basemaps API key below to use CARTO dark_all;
       without a key it falls back to Esri Dark Gray (free, no key). */
    var CARTO_KEY = 'cb1_3hzx_5_05998b3bb1de50ce946bbe80';
    if (CARTO_KEY) {
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png?key=' + CARTO_KEY, {
        maxZoom: 19, attribution: '&copy; OpenStreetMap, &copy; CARTO'
      }).addTo(map);
      /* city names on their own layer above the service-area fill, brightened in CSS */
      map.createPane('labels');
      map.getPane('labels').style.zIndex = 450;
      map.getPane('labels').style.pointerEvents = 'none';
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png?key=' + CARTO_KEY, {
        maxZoom: 19, pane: 'labels', className: 'fq-labels'
      }).addTo(map);
    } else {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16, attribution: 'Tiles &copy; Esri'
      }).addTo(map);
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16, pane: 'overlayPane'
      }).addTo(map);
    }
    var area = [
      [34.12, -117.72], [34.17, -117.55], [34.18, -117.35], [34.17, -117.20],
      [34.12, -117.08], [34.05, -116.98], [33.93, -116.97], [33.78, -117.02],
      [33.70, -117.17], [33.68, -117.35], [33.73, -117.50], [33.82, -117.58],
      [33.93, -117.68], [34.02, -117.73]
    ];
    var poly = L.polygon(area, { color: '#5C9BE0', weight: 2.5, opacity: 1, fillColor: '#2C6FBF', fillOpacity: 0.25 }).addTo(map);
    var pin = L.divIcon({ className: 'fq-pin', html: '<span style="display:block;width:22px;height:22px;border-radius:50%;background:#fff;border:5px solid #5C9BE0;box-shadow:0 0 0 8px rgba(92,155,224,.22),0 6px 14px rgba(0,0,0,.5)"></span>', iconSize: [22, 22], iconAnchor: [11, 11] });
    L.marker([33.9732732, -117.3475771], { icon: pin }).addTo(map).bindPopup('<strong>Fast Quality Appliance Repair</strong><br>4020 Chicago Ave, Riverside, CA 92507');
    map.fitBounds(poly.getBounds(), { padding: [24, 24] });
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

  /* ---------- Year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Booking modal ---------- */
  var modal = document.getElementById('booking-modal');
  var lastFocus = null;
  function openModal(e) {
    if (!modal) return;
    // On the home page, scroll to the inline form instead when it's on screen-friendly desktop
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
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
    document.querySelectorAll('a[href="#book"], [data-open-booking]').forEach(function (a) { a.addEventListener('click', openModal); });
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

    form.querySelectorAll('.field input').forEach(function (inp) {
      inp.addEventListener('input', function () { inp.closest('.field').classList.remove('is-invalid'); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      if (chips && !form.querySelector('input[name="appliance"]:checked')) { chips.classList.add('is-invalid'); ok = false; }
      form.querySelectorAll('.field input[required]').forEach(function (inp) {
        var bad = !inp.value.trim() || (inp.type === 'tel' && inp.value.replace(/\D/g, '').length < 10);
        inp.closest('.field').classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      if (!ok) {
        var firstBad = form.querySelector('.is-invalid input, .chips.is-invalid input');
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
})();
