/* Weight Intelligence: page behaviour (nav, reveal, counters, tabs, charts). No dependencies. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var STILL = /[?&]still\b/.test(location.search);
  var REDUCED = STILL || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var WI = window.WI = {
    REDUCED: REDUCED,
    STILL: STILL
  };
  if (STILL) root.classList.add('still');

  /* ---------- theme: follows the system until the reader picks one; index.html sets it before the first paint ---------- */
  var KEY = 'wi-theme', sysDark = window.matchMedia('(prefers-color-scheme: dark)'), themeBtn = $('#theme');
  var theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';   // the target, ahead of the page while a transition runs
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function applyTheme() {
    var t = theme;
    root.setAttribute('data-theme', t);
    $('meta[name="theme-color"]').setAttribute('content', t === 'dark' ? '#0A0F1E' : '#FBFCFE');
    var label = 'Switch to ' + (t === 'dark' ? 'light' : 'dark') + ' theme';
    themeBtn.setAttribute('aria-label', label); themeBtn.title = label;
    document.dispatchEvent(new CustomEvent('wi:theme', { detail: t }));
  }
  function changeTheme(t) {
    theme = t;
    if (!document.startViewTransition || REDUCED) { applyTheme(); return; }
    var v = document.startViewTransition(applyTheme), skip = function () { /* a newer switch replaced this one */ };
    v.ready.catch(skip); v.finished.catch(skip);
  }
  themeBtn.addEventListener('click', function () {
    var t = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, t); } catch (e) { /* private mode: the choice lasts for this page */ }
    changeTheme(t);
  });
  sysDark.addEventListener('change', function (e) { if (!saved()) changeTheme(e.matches ? 'dark' : 'light'); });
  applyTheme();

  /* ---------- nav: solid once the page moves, progress, active section ---------- */
  var nav = $('#nav'), bar = $('.nav-progress i');
  var links = $$('.nav-links a');
  var targets = links.map(function (a) { return $(a.getAttribute('href')); });
  var chapters = [['weightcode', 'wc'], ['modelcode', 'mc'], ['biocode', 'bio']].map(function (c) { return [document.getElementById(c[0]), c[1]]; });
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    nav.classList.toggle('solid', y > 24);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    var cur = -1;
    targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top < window.innerHeight * 0.38) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    // the light behind the page follows the chapter that fills the middle of the screen
    var mid = window.innerHeight * 0.55, ch = '';
    chapters.forEach(function (c) { if (!c[0]) return; var r = c[0].getBoundingClientRect(); if (r.top < mid && r.bottom > mid) ch = c[1]; });
    if (ch !== (root.getAttribute('data-ch') || '')) { if (ch) root.setAttribute('data-ch', ch); else root.removeAttribute('data-ch'); }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------- counters ---------- */
  function fmt(v, d) { return v.toFixed(d); }
  function runCount(el) {
    if (el.getAttribute('data-done')) return;
    el.setAttribute('data-done', '1');
    var to = parseFloat(el.getAttribute('data-to')), d = parseInt(el.getAttribute('data-dec') || '0', 10);
    var from = parseFloat(el.getAttribute('data-from') || '0');
    if (REDUCED) { el.textContent = fmt(to, d); return; }
    var t0 = performance.now(), dur = 1600;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e, d);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- reveal + chart triggers ---------- */
  var GO = '.bars, .wcount, .heat, .dv, .ci';
  function activate(el) {
    el.classList.add('in');
    if (el.matches(GO)) el.classList.add('go');
    $$(GO, el).forEach(function (x) { x.classList.add('go'); });
    if (el.matches('.count')) runCount(el);
    $$('.count', el).forEach(runCount);
  }
  if (REDUCED || !('IntersectionObserver' in window)) {
    $$('.reveal').forEach(activate);
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        activate(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -5% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  }

  /* ---------- tabs ---------- */
  function placeInk() {
    $$('[data-tabs]').forEach(function (t) {
      var on = $('.tab-list button.on', t), ink = $('.tab-ink', t);
      if (on && ink) { ink.style.left = on.offsetLeft + 'px'; ink.style.width = on.offsetWidth + 'px'; }
    });
  }
  $$('[data-tabs]').forEach(function (t) {
    var btns = $$('.tab-list button', t);
    btns.forEach(function (b) {
      b.setAttribute('aria-selected', b.classList.contains('on') ? 'true' : 'false');
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
        $$('.tab-panel', t).forEach(function (p) {
          var on = p.getAttribute('data-panel') === b.getAttribute('data-tab');
          p.classList.toggle('on', on);
          if (on) {
            var g = $$('.bars, .wcount', p);
            g.forEach(function (x) { x.classList.remove('go'); });
            requestAnimationFrame(function () { requestAnimationFrame(function () { g.forEach(function (x) { x.classList.add('go'); }); }); });
          }
        });
        placeInk();
        document.dispatchEvent(new CustomEvent('wi:tab', { detail: b.getAttribute('data-tab') }));
      });
    });
  });
  window.addEventListener('resize', placeInk);
  window.addEventListener('load', placeInk);

  /* ---------- segmented controls (drive canvas animations) ---------- */
  $$('[data-seg]').forEach(function (s) {
    $$('button', s).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', s).forEach(function (x) { x.classList.toggle('on', x === b); });
        document.dispatchEvent(new CustomEvent('wi:seg', { detail: { name: s.getAttribute('data-seg'), mode: b.getAttribute('data-mode'), user: true } }));
      });
    });
  });
  WI.setSeg = function (name, mode) {
    var s = $('[data-seg="' + name + '"]');
    if (!s) return;
    $$('button', s).forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-mode') === String(mode)); });
  };

  /* ---------- heat table: mark full bars ---------- */
  $$('.heat-top i').forEach(function (i) {
    if (parseFloat(i.style.getPropertyValue('--v')) >= 90) i.classList.add('hi');
  });

  /* ---------- interval plot ---------- */
  $$('[data-ci]').forEach(function (ci) {
    var min = parseFloat(ci.getAttribute('data-min')), max = parseFloat(ci.getAttribute('data-max'));
    var X = function (v) { return (v - min) / (max - min) * 100; };
    $$('.ci-t', ci).forEach(function (t) {
      var i = $('i', t);
      var lo = parseFloat(i.getAttribute('data-lo')), hi = parseFloat(i.getAttribute('data-hi')), m = parseFloat(i.getAttribute('data-m'));
      i.style.left = X(lo) + '%';
      i.style.width = (X(hi) - X(lo)) + '%';
      i.style.setProperty('--m', ((m - lo) / (hi - lo) * 100) + '%');
      i.style.transformOrigin = ((0 - lo) / (hi - lo) * 100) + '% 50%';
      var z = document.createElement('span');
      z.className = 'zero';
      z.style.left = X(0) + '%';
      t.appendChild(z);
    });
  });

  /* ---------- copy BibTeX ---------- */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var src = $(b.getAttribute('data-copy'));
      var text = src.textContent;
      var done = function () {
        var old = b.innerHTML;
        b.classList.add('ok');
        b.textContent = 'Copied';
        setTimeout(function () { b.classList.remove('ok'); b.innerHTML = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(src); done(); });
      } else { fallback(src); done(); }
    });
  });
  function fallback(node) {
    var r = document.createRange(); r.selectNodeContents(node);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    s.removeAllRanges();
  }

  /* ---------- project map: wires drawn from where the cards sit, and a program p that runs down each branch and
     writes cells into its network. Cells are lit at rest; the loop only plays on top of the finished figure. ---------- */
  (function () {
    var map = $('#map'); if (!map) return;
    var svg = $('.map-wires', map), pill = $('.map-llm b', map), cards = $$('.mcard', map), labels = $$('.mrel span', map);
    var NS = 'http://www.w3.org/2000/svg', stacked = window.matchMedia('(max-width: 979px)');
    var LOOP = 12, START = [0.4, 2.6, 4.8], TRAVEL = 1.5;
    var cells = cards.map(function (c) { return $$('[data-col]', c).map(function (e) { return [e, +e.getAttribute('data-col'), -1]; }); });
    var chips = [];
    function el(tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(e);
      return e;
    }
    function box(e) {   // position inside the map, ignoring transforms such as a card lifted on hover
      var x = 0, y = 0, n = e;
      while (n && n !== map) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { x: x, y: y, w: e.offsetWidth, h: e.offsetHeight };
    }
    function layout() {
      svg.textContent = '';
      chips = [];
      var W = map.offsetWidth, H = map.offsetHeight;
      if (!W) return;
      svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var P = box(pill), C = cards.map(box), routes = [], dots = [];
      var K = cards.map(function (c) { return c.getAttribute('data-k'); });
      var solid = cards.map(function (c) { return c.classList.contains('solid'); });
      if (!stacked.matches) {
        var ty = P.y + P.h / 2, nx = C.map(function (c) { return Math.round(c.x + c.w * 0.56); });
        el('path', { 'class': 'mw-rail', d: 'M' + (P.x + P.w) + ' ' + ty + 'H' + (nx[2] - 44) });
        C.forEach(function (c, n) {
          var x = nx[n], d = 'C' + (x - 8) + ' ' + ty + ' ' + x + ' ' + (ty + 24) + ' ' + x + ' ' + (ty + 50) + 'V' + c.y;
          el('path', { 'class': 'mw-drop mw-' + K[n] + (solid[n] ? '' : ' dash'), d: 'M' + (x - 44) + ' ' + ty + d });
          el('circle', { 'class': 'mw-node', cx: x - 44, cy: ty, r: 7 });
          routes.push('M' + (P.x + P.w - 16) + ' ' + ty + 'H' + (x - 44) + d);
          dots.push([x, c.y]);
        });
        // how the three relate, under the cards: from the middle of one to the middle of the next, around its label
        labels.forEach(function (l, n) {
          var L = box(l), a = C[n], b = C[n + 1], k = 'mw-link mw-' + K[n + 1];
          var x1 = Math.round(a.x + a.w / 2 + 8), x2 = Math.round(b.x + b.w / 2 - 8), top = a.y + a.h + 8, by = Math.round(L.y + L.h / 2);
          el('path', { 'class': k, d: 'M' + x1 + ' ' + top + 'V' + (by - 12) + 'Q' + x1 + ' ' + by + ' ' + (x1 + 12) + ' ' + by + 'H' + (L.x - 12) });
          el('path', { 'class': k, d: 'M' + (L.x + L.w + 12) + ' ' + by + 'H' + (x2 - 12) + 'Q' + x2 + ' ' + by + ' ' + x2 + ' ' + (by - 12) + 'V' + (top + 2) +
            'M' + (x2 - 6) + ' ' + (top + 9) + 'L' + x2 + ' ' + top + 'L' + (x2 + 6) + ' ' + (top + 9) });
        });
      } else {
        var tx = C[0].x - 19, y0 = P.y + P.h;
        el('path', { 'class': 'mw-rail', d: 'M' + tx + ' ' + (y0 + 4) + 'V' + (C[2].y + 37) });
        C.forEach(function (c) { routes.push('M' + tx + ' ' + (y0 - 8) + 'V' + (c.y + 37)); dots.push([tx, c.y + 37]); });
      }
      dots.forEach(function (t, n) { el('circle', { 'class': 'mw-dot mw-' + K[n] + (solid[n] ? ' solid' : ''), cx: t[0], cy: t[1], r: 7.5 }); });
      routes.forEach(function (d, n) {
        var r = el('path', { 'class': 'mw-route', d: d }), g = el('g', { 'class': 'mw-chip mw-' + K[n] });
        el('circle', { r: 12.5 }, g);
        el('text', { y: 5 }, g).textContent = 'p';
        chips.push({ g: g, path: r, len: r.getTotalLength() });
      });
    }
    var lay = 0;
    function schedule() { if (!lay) lay = requestAnimationFrame(function () { lay = 0; layout(); }); }
    layout();
    if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(map); else window.addEventListener('resize', schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
    if (REDUCED || !('IntersectionObserver' in window)) return;

    var running = false, raf = 0, t0 = 0, inView = false, shownAt = 0, timer = 0;
    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function lit(n, c, lt) {   // same timing as the README figure
      var s = START[n], off = Math.max(s - 0.3, 0.05), on = s + TRAVEL + 0.05 + 0.07 * c;
      if (lt < off) return 1;
      if (lt < s) return 1 - (lt - off) / (s - off);
      if (lt < on) return 0;
      return clamp((lt - on) / 0.25);
    }
    function setCells(lt) {
      cells.forEach(function (list, n) {
        list.forEach(function (c) {
          var v = lt < 0 ? 1 : Math.round(lit(n, c[1], lt) * 40) / 40;
          if (v !== c[2]) { c[2] = v; c[0].style.setProperty('--o', v); }
        });
      });
    }
    function frame(now) {
      raf = 0;
      if (!running) return;
      var lt = ((now - t0) / 1000) % LOOP;
      chips.forEach(function (ch, n) {
        var s = START[n], p = (lt - s) / TRAVEL, o = 0;
        if (p >= 0 && p <= 1) {
          o = Math.min(clamp((lt - s) / 0.12), clamp((s + TRAVEL - lt) / 0.08));
          var pt = ch.path.getPointAtLength((0.5 - 0.5 * Math.cos(Math.PI * p)) * ch.len);
          ch.g.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
        }
        ch.g.style.opacity = o;
      });
      setCells(lt);
      raf = requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; t0 = performance.now(); raf = requestAnimationFrame(frame); }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      chips.forEach(function (ch) { ch.g.style.opacity = 0; });
      setCells(-1);
    }
    function check() {   // play only while the map is on screen, and only after the wires have been drawn in
      clearTimeout(timer);
      if (!inView) { stop(); return; }
      if (!map.classList.contains('in')) { timer = setTimeout(check, 250); return; }
      if (!shownAt) shownAt = performance.now();
      var wait = 2000 - (performance.now() - shownAt);
      if (wait > 0) { timer = setTimeout(check, wait); return; }
      start();
    }
    new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; check(); }, { threshold: 0.15 }).observe(map);
  })();

  placeInk();
  onScroll();
})();
