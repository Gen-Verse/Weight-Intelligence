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

  placeInk();
  onScroll();
})();
