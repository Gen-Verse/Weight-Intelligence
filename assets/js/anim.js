/* Weight Intelligence: canvas animations. Each animation runs only while visible.
   Drawings are schematic; every number they show is quoted in the page text with its source. */
(function () {
  'use strict';

  var WI = window.WI || { REDUCED: false, lang: function () { return 'en'; } };
  var REDUCED = !!WI.REDUCED;
  var L = function (en, zh) { return WI.lang() === 'zh' ? zh : en; };

  /* ---------- math and colour ---------- */
  var TAU = Math.PI * 2;
  function clamp(x, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return x < a ? a : x > b ? b : x; }
  function ease(p) { p = clamp(p); return 1 - Math.pow(1 - p, 3); }
  function easeIO(p) { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function randn(r) { var u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * r()); }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mix(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
  function rgb(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a === undefined ? 1 : a) + ')'; }

  var C = {
    wc: hex('#3C5488'), wcL: hex('#86A6F4'), wcS: hex('#D5DEF3'),
    mc: hex('#7A5195'), mcL: hex('#C39BE6'), mcS: hex('#E7DAF1'),
    bio: hex('#1F8077'), bioL: hex('#5FD0C2'),
    red: hex('#C8483F'), sand: hex('#C29A5B'), gray: hex('#A3A9B4'),
    text: hex('#13161F'), muted: hex('#5A6170'), faint: hex('#8A909C'), line: hex('#E3E5EA'),
    cellLo: hex('#ECEEF2'), cellHi: hex('#B3B9C5'), white: [255, 255, 255]
  };
  var SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
  var MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
  function font(px, w, mono) { return (w || 500) + ' ' + px + 'px ' + (mono ? MONO : SANS); }

  /* ---------- canvas helpers ---------- */
  function fit(cv) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = cv.clientWidth || 1, h = cv.clientHeight || 1;
    var W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  }
  function text(ctx, s, x, y, f, col, align, base) {
    ctx.font = f; ctx.fillStyle = col; ctx.textAlign = align || 'left'; ctx.textBaseline = base || 'alphabetic';
    ctx.fillText(s, x, y);
  }
  function arrow(ctx, x0, y0, x1, y1, col, wdt, head) {
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = wdt || 1.5;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    var a = Math.atan2(y1 - y0, x1 - x0), hl = head || 7;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - hl * Math.cos(a - 0.45), y1 - hl * Math.sin(a - 0.45));
    ctx.lineTo(x1 - hl * Math.cos(a + 0.45), y1 - hl * Math.sin(a + 0.45));
    ctx.closePath(); ctx.fill();
  }
  function makeMat(rows, cols, seed, sd) {
    var r = rng(seed), m = [];
    for (var i = 0; i < rows; i++) { var row = []; for (var j = 0; j < cols; j++) row.push(clamp(randn(r) * (sd || 0.42), -1, 1)); m.push(row); }
    return m;
  }
  function baseCol(v) { return rgb(mix(C.cellLo, C.cellHi, Math.min(1, Math.abs(v) * 1.15))); }
  function writeCol(v, lo, hi) { return rgb(mix(lo || C.wcS, hi || C.wc, 0.35 + 0.65 * Math.min(1, Math.abs(v)))); }

  /* ---------- scheduler ---------- */
  var anims = [];
  var vis = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var a = e.target.__anim; if (a) { a.visible = e.isIntersecting; if (a.visible) kick(); } });
  }, { rootMargin: '120px' }) : null;
  function add(el, a) {
    if (!el) return null;
    a.el = el; a.t = 0; a.visible = !vis; el.__anim = a; anims.push(a);
    if (vis) vis.observe(el);
    if (a.init) a.init();
    kick();
    return a;
  }
  var raf = 0, last = 0;
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function loop(now) {
    raf = 0;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var any = false;
    for (var i = 0; i < anims.length; i++) {
      var a = anims[i];
      if (!a.visible) continue;
      if (REDUCED) {
        if (!a.drawn) { a.draw(a.still || 0, 0); a.drawn = true; }
        continue;
      }
      any = true;
      a.t += dt;
      a.draw(a.t, dt);
    }
    if (any) raf = requestAnimationFrame(loop);
  }
  function redrawAll() { anims.forEach(function (a) { a.drawn = false; }); kick(); }
  window.addEventListener('resize', redrawAll);
  document.addEventListener('wi:lang', function () { anims.forEach(function (a) { if (a.onLang) a.onLang(); }); redrawAll(); });
  var byName = {};
  document.addEventListener('wi:seg', function (e) {
    var a = byName[e.detail.name];
    if (a && a.onMode) { a.onMode(e.detail.mode, e.detail.user); a.drawn = false; kick(); }
  });
  function $(s) { return document.querySelector(s); }
  function anim(name) { return $('canvas[data-anim="' + name + '"]'); }

  /* =====================================================================
     HERO: background. A still field of cells, denser in two corners; the
     pointer lights the one cell under it, and now and then a neighbour.
     ===================================================================== */
  (function () {
    var cv = document.getElementById('heroField');
    if (!cv) return;
    var host = cv.parentElement;
    var P = 22, S = 16, RAD = 3.5;
    var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    var HUES = [C.wcL, C.mcL, C.bioL];
    var layer = null, lw = 0, lh = 0, ox = 0, oy = 4, dirty = true, blips = [], lastKey = '', free = {};
    function keepOut() {
      // content boxes, in canvas coordinates, that the cells stay clear of
      var r0 = cv.getBoundingClientRect(), out = [];
      ['.hero-copy', '.hero-visual'].forEach(function (sel) {
        var e = host.querySelector(sel); if (!e) return;
        var r = e.getBoundingClientRect();
        out.push([r.left - r0.left - 12, r.top - r0.top - 12, r.right - r0.left + 12, r.bottom - r0.top + 12]);
      });
      // stacked layout: keep the gap between text and picture clear as well
      if (out.length === 2 && out[1][1] >= out[0][3] - 24) out.push([Math.min(out[0][0], out[1][0]), out[0][1], Math.max(out[0][2], out[1][2]), out[1][3]]);
      out.push([-1e4, -1e4, 1e4, 74]);   // under the navigation bar
      return out;
    }
    function hsh(i, j) { var v = Math.sin(i * 127.1 + j * 311.7 + 41.3) * 43758.5453; return v - Math.floor(v); }
    function vnoise(x, y) {
      var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
      var u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      var a = hsh(i, j), b = hsh(i + 1, j), c = hsh(i, j + 1), d = hsh(i + 1, j + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    function build(w, h) {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      layer = document.createElement('canvas');
      layer.width = Math.round(w * dpr); layer.height = Math.round(h * dpr);
      var c = layer.getContext('2d'); c.scale(dpr, dpr);
      ox = (((w - S) / 2) % P + P) % P;
      free = {};
      var box = keepOut();
      var cols = Math.ceil(w / P) + 1, rows = Math.ceil(h / P) + 1;
      for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
        var x = ox + i * P, y = oy + j * P;
        if (x + S > w || y + S > h) continue;
        var hit = false;
        for (var q = 0; q < box.length && !hit; q++) hit = x + S > box[q][0] && x < box[q][2] && y + S > box[q][1] && y < box[q][3];
        if (hit) continue;
        free[i + ',' + j] = 1;
        // two pools of colour, top right and bottom left, broken up by noise and an ordered dither
        var ax = (w - x) / (w * 0.38), ay = y / (h * 0.5);
        var bx = x / (w * 0.26), by = (h - y) / (h * 0.42);
        var I = Math.max(Math.exp(-(ax * ax + ay * ay)), 0.85 * Math.exp(-(bx * bx + by * by)));
        I *= 0.6 + 0.4 * vnoise(x / 120, y / 120);
        var th = BAYER[(j & 3) * 4 + (i & 3)] / 16 + (hsh(i, j) - 0.5) * 0.12;
        var col, a;
        if (I > th * 0.9 + 0.12) {
          var tint = hsh(i + 7.1, j + 3.3);
          col = tint < 0.05 ? C.mcL : tint < 0.075 ? C.bioL : [112, 132, 226];
          a = I > 0.8 ? 0.2 : I > 0.6 ? 0.14 : I > 0.4 ? 0.09 : 0.055;
        } else { col = [255, 255, 255]; a = 0.018; }
        c.fillStyle = rgb(col, a); rrect(c, x, y, S, S, RAD); c.fill();
      }
    }
    function blip(i, j, dur, peak) {
      if (!free[i + ',' + j]) return;
      blips.push({ x: ox + i * P, y: oy + j * P, t0: performance.now() / 1000, dur: dur, peak: peak, col: HUES[(Math.random() * 3) | 0] });
      if (blips.length > 40) blips.shift();
    }
    var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (fine) host.addEventListener('pointermove', function (e) {
      if (REDUCED || e.pointerType === 'touch') return;
      var r = cv.getBoundingClientRect(), i = Math.floor((e.clientX - r.left - ox) / P), j = Math.floor((e.clientY - r.top - oy) / P), key = i + ',' + j;
      if (key === lastKey) return;
      lastKey = key;
      blip(i, j, 1.1, 0.62);
      if (Math.random() < 0.35) { var d = [[1, 0], [-1, 0], [0, 1], [0, -1]][(Math.random() * 4) | 0]; blip(i + d[0], j + d[1], 0.9, 0.3); }
      kick();
    }, { passive: true });
    add(cv, {
      onLang: function () { layer = null; dirty = true; },
      draw: function () {
        var w = cv.clientWidth, h = cv.clientHeight;
        if (w !== lw || h !== lh) { lw = w; lh = h; layer = null; dirty = true; }
        if (!dirty && !blips.length) return;
        var g = fit(cv), ctx = g.ctx;
        if (!layer) build(w, h);
        ctx.drawImage(layer, 0, 0, w, h);
        var now = performance.now() / 1000;
        for (var k = blips.length - 1; k >= 0; k--) {
          var b = blips[k], p = (now - b.t0) / b.dur;
          if (p >= 1) { blips.splice(k, 1); continue; }
          var a = p < 0.18 ? b.peak * p / 0.18 : b.peak * Math.pow(1 - (p - 0.18) / 0.82, 1.6);
          ctx.fillStyle = rgb(b.col, a); rrect(ctx, b.x, b.y, S, S, RAD); ctx.fill();
        }
        dirty = blips.length > 0;
      }
    });
  })();

  /* =====================================================================
     HERO: three acts. Task knowledge goes into an LLM, the LLM writes a
     program, the program writes the network, the LLM leaves and the new
     capability shows on a test. Drawn in a 460 x 420 frame, then scaled.
     ===================================================================== */
  (function () {
    var cv = document.getElementById('heroAct');
    if (!cv) return;
    var btns = Array.prototype.slice.call(document.querySelectorAll('#heroStage [data-act]'));
    var VW = 460, ACT = 7.6, act = 0, t0 = 0, A = null;
    var RED = [240, 130, 118], WHITE = [255, 255, 255];
    var NR = 10, NC = 14, NX = 52, NY = 112, CP = 18, CS = 14;
    var BASE = makeMat(NR, NC, 61, 0.45);
    var WV = []; for (var q = 0; q < NC; q++) WV.push(0.45 + 0.55 * Math.abs(Math.sin(q * 0.83 + 0.4)));
    function rowY(r) { return NY + r * 16 + 7 * Math.floor(r / 2); }
    var NET_R = NX + (NC - 1) * CP + CS, NET_B = rowY(NR - 1) + CS;
    var ACTS = [
      { col: C.wcL, rows: [0, NR - 1],
        label: ['task knowledge', '任务知识'], know: [['rule:  x twice \u2192 x x'], ['规则：x twice \u2192 x x']], mono: true,
        net: ['trained Transformer', '训练好的 Transformer'],
        r1: ['weights written', '改写的权重'], v1: 257,
        in1: 'jump twice', bad: '\u2717', good: 'JUMP JUMP \u2713',
        line2: ['walk twice \u2192 WALK WALK \u2713   unchanged', 'walk twice \u2192 WALK WALK \u2713   不变'],
        stat: ['exact match 0% \u2192 99.8%', '完全匹配 0% \u2192 99.8%'] },
      { col: C.mcL, module: true,
        label: ['task knowledge', '任务知识'], know: [['rule: 8 states \u00d7 4 operations'], ['规则：8 个状态 \u00d7 4 种操作']],
        net: ['frozen host LLM', '冻结的宿主 LLM'],
        in1: 'A J K', bad: '\u2717', good: 'G \u2713',
        line2: ['prompting, LoRA, weight rewrites: \u2264 1.4%', 'prompt、LoRA、改权重：\u2264 1.4%'],
        stat: ['3 of 4 LLMs: 100%', '4 个 LLM 中 3 个：100%'] },
      { col: C.bioL, rows: [3], thumb: true,
        label: ['task knowledge', '任务知识'], know: [['labelled images of', 'a new tumour type'], ['新肿瘤类型的', '标注图像']],
        net: ['pathology ViT, 32 blocks', '病理 ViT，32 个块'],
        r1: ['block written', '写入的块'], v1: '23 / 32',
        in1: 'mitosis AUROC', auroc: true,
        line2: ['tumour type it already handled: no measurable damage', '原有肿瘤类型：无可测损伤'] }
    ];
    function setAct(k, now) {
      act = k; t0 = now;
      btns.forEach(function (b, i) { b.classList.toggle('on', i === k); if (i !== k) b.style.removeProperty('--p'); });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { setAct(i, A ? A.t : 0); if (A) A.drawn = false; kick(); });
    });
    function txt(ctx, s, x, y, px, w, col, al, align, mono) { text(ctx, s, x, y, font(px, w, mono), rgb(col, al), align); }
    function thumb(ctx, x, y, s) {
      ctx.save(); rrect(ctx, x, y, s, s, 5); ctx.clip();
      ctx.fillStyle = '#EBC3D8'; ctx.fillRect(x, y, s, s);
      var r = rng(5);
      for (var i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(96,62,150,.8)'; ctx.beginPath(); ctx.ellipse(x + r() * s, y + r() * s, 2.4 + r() * 1.6, 1.8 + r(), r() * 3, 0, TAU); ctx.fill(); }
      ctx.fillStyle = 'rgba(40,22,84,.95)'; for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + s * 0.62 + (i - 2.5) * 1.6, y + s * 0.4 + Math.sin(i) * 1.5, 1.3, 0, TAU); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = rgb(C.bioL, 0.9); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + s * 0.62, y + s * 0.4, 6.5, 0, TAU); ctx.stroke();
    }

    A = add(cv, {
      still: 6,
      onLang: function () {},
      draw: function (T) {
        var lt;
        if (REDUCED) lt = 6;
        else {
          lt = T - t0;
          if (lt >= ACT) { setAct((act + 1) % ACTS.length, t0 + ACT * Math.floor(lt / ACT)); lt = T - t0; }
          if (btns[act]) btns[act].style.setProperty('--p', clamp(lt / ACT).toFixed(3));
        }
        var D = ACTS[act], AC = D.col;
        var g = fit(cv), ctx = g.ctx, s = g.w / VW;
        ctx.scale(s, s);

        var fa = REDUCED ? 1 : Math.min(clamp(lt / 0.4), clamp((ACT - lt) / 0.45));
        var kA = clamp((lt - 0.1) / 0.4), flow = (lt - 0.6) / 0.9, travel = clamp((lt - 1.5) / 0.8);
        var wr = clamp((lt - 2.3) / 0.9), dm = clamp((lt - 3.3) / 0.5), tp = clamp((lt - 3.9) / 0.9), af = clamp((lt - 4.8) / 0.35);
        var busy = lt > 0.6 && lt < 3.3;

        // ---- frames that stay between acts
        ctx.fillStyle = 'rgba(255,255,255,.035)'; ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.lineWidth = 1;
        rrect(ctx, 16, 16, 226, 64, 12); ctx.fill(); ctx.stroke();
        rrect(ctx, 16, 318, 428, 86, 12); ctx.fill(); ctx.stroke();
        // LLM box
        var llmA = 1 - 0.62 * dm * fa;
        ctx.globalAlpha = llmA;
        ctx.fillStyle = 'rgba(255,255,255,.05)'; rrect(ctx, 290, 16, 154, 64, 12); ctx.fill();
        ctx.strokeStyle = busy ? rgb(AC, 0.5 + 0.3 * Math.sin(T * 6)) : 'rgba(255,255,255,.12)'; ctx.lineWidth = busy ? 1.6 : 1; ctx.stroke();
        txt(ctx, 'LLM', 367, 46, 17, 750, WHITE, 0.95, 'center');
        var sub = dm > 0.5 ? L('not needed at run time', '运行时不需要') : busy ? L('writes program p', '编写程序 p') : L('frozen', '冻结');
        txt(ctx, sub, 367, 66, 11.5, 550, busy ? AC : WHITE, busy ? 0.9 : 0.5, 'center');
        ctx.globalAlpha = 1;
        // arrow card -> LLM
        arrow(ctx, 250, 48, 282, 48, 'rgba(255,255,255,.22)', 1.2, 6);

        // ---- network base
        txt(ctx, L(D.net[0], D.net[1]), NX, 102, 11.5, 600, WHITE, 0.45 * fa + 0.1);
        txt(ctx, L('out', '输出'), NX - 8, rowY(0) + 11, 10.5, 600, WHITE, 0.3, 'right');
        txt(ctx, L('in', '输入'), NX - 8, rowY(NR - 1) + 11, 10.5, 600, WHITE, 0.3, 'right');
        var pulseY = lerp(rowY(NR - 1) + 7, rowY(0) + 7, tp), pulseOn = tp > 0 && tp < 1;
        for (var r = 0; r < NR; r++) for (var c = 0; c < NC; c++) {
          var x = NX + c * CP, y = rowY(r), v = BASE[r][c];
          var al = 0.05 + 0.17 * Math.abs(v), pk = pulseOn ? Math.max(0, 1 - Math.abs(y + 7 - pulseY) / 18) * fa : 0;
          ctx.fillStyle = pk > 0 ? rgb(mix(WHITE, AC, 0.6), al + 0.5 * pk) : 'rgba(255,255,255,' + al.toFixed(3) + ')';
          rrect(ctx, x, y, CS, CS, 3); ctx.fill();
        }

        ctx.globalAlpha = fa;
        // ---- task knowledge card
        ctx.globalAlpha = fa * kA;
        var kx = 30;
        if (D.thumb) { thumb(ctx, 28, 30, 36); kx = 76; }
        txt(ctx, L(D.label[0], D.label[1]), kx, D.know[0].length > 1 ? 36 : 38, 11, 650, WHITE, 0.42);
        var lines = L(D.know[0], D.know[1]);
        if (lines.length > 1) { txt(ctx, lines[0], kx, 55, 13, 600, WHITE, 0.92); txt(ctx, lines[1], kx, 71, 13, 600, WHITE, 0.92); }
        else txt(ctx, lines[0], kx, 63, 14, 600, WHITE, 0.92, 'left', !!D.mono && WI.lang() === 'en');
        ctx.globalAlpha = fa;
        // knowledge flowing into the LLM
        if (flow > 0 && flow < 1.6) for (var k = 0; k < 3; k++) {
          var fp = flow - k * 0.3;
          if (fp < 0 || fp > 1) continue;
          ctx.fillStyle = rgb(AC, 0.9 * Math.sin(fp * Math.PI)); ctx.beginPath(); ctx.arc(lerp(246, 286, fp), 48, 3, 0, TAU); ctx.fill();
        }

        // ---- program chip from the LLM to its target
        var tx, ty;
        if (D.module) { tx = 383; ty = 196; } else { tx = (NX + NET_R) / 2; ty = rowY(D.rows[0]) + 7; }
        if (travel > 0 && wr < 1) {
          var e = easeIO(travel), sx0 = 367, sy0 = 84, cx = sx0, cy = ty;
          var px = (1 - e) * (1 - e) * sx0 + 2 * (1 - e) * e * cx + e * e * tx, py = (1 - e) * (1 - e) * sy0 + 2 * (1 - e) * e * cy + e * e * ty;
          ctx.globalAlpha = fa * (1 - wr);
          ctx.shadowColor = rgb(AC, 0.8); ctx.shadowBlur = 14;
          ctx.fillStyle = 'rgba(10,15,30,.96)'; rrect(ctx, px - 20, py - 13, 40, 26, 8); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = rgb(AC); ctx.lineWidth = 1.5; ctx.stroke();
          txt(ctx, 'p', px, py + 5, 15, 700, AC, 1, 'center', true);
          ctx.globalAlpha = fa;
        }

        // ---- the write
        if (D.rows) {
          D.rows.forEach(function (rw) {
            for (var c2 = 0; c2 < NC; c2++) {
              if (wr <= c2 / NC) continue;
              var fl = clamp(1 - (wr - c2 / NC) * 4) * 0.7;
              var col = mix(mix([30, 40, 80], AC, WV[c2]), WHITE, fl);
              ctx.fillStyle = rgb(col, 0.95); rrect(ctx, NX + c2 * CP, rowY(rw), CS, CS, 3); ctx.fill();
            }
            if (wr >= 1) { ctx.strokeStyle = rgb(AC, 0.55); ctx.lineWidth = 1; rrect(ctx, NX - 3, rowY(rw) - 3, NET_R - NX + 6, CS + 6, 5); ctx.stroke(); }
          });
          // readout
          txt(ctx, L(D.r1[0], D.r1[1]), 330, 140, 11.5, 600, WHITE, 0.5);
          var v1 = typeof D.v1 === 'number' ? Math.round(D.v1 * ease(wr)).toLocaleString('en-US') : (wr > 0.5 ? D.v1 : '\u2013');
          txt(ctx, v1, 330, 174, 30, 750, AC, 1);
          txt(ctx, L('gradient steps', '梯度更新'), 330, 212, 11.5, 600, WHITE, 0.5);
          txt(ctx, '0', 330, 246, 30, 750, WHITE, 0.95);
          if (D.thumb && wr > 0) {
            ctx.strokeStyle = rgb(AC, 0.6 * wr); ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
            ctx.beginPath(); ctx.moveTo(NET_R + 6, rowY(D.rows[0]) + 7); ctx.lineTo(324, rowY(D.rows[0]) + 7); ctx.stroke(); ctx.setLineDash([]);
          }
        } else {
          // ModelCode: a module slides in beside the frozen host and is wired to it
          var m = ease(wr), mw = 106, mh = 120, mx = 391 + (1 - m) * 50, my = 112, ml = mx - mw / 2;
          var yIn = rowY(NR - 1) + 7, yOut = rowY(0) + 7;
          ctx.globalAlpha = fa * m;
          ctx.strokeStyle = rgb(AC, 0.75); ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(NET_R + 4, yIn); ctx.bezierCurveTo(NET_R + 26, yIn, ml - 22, my + mh - 24, ml, my + mh - 24); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(ml, my + 24); ctx.bezierCurveTo(ml - 22, my + 24, NET_R + 26, yOut, NET_R + 4, yOut); ctx.stroke();
          ctx.fillStyle = 'rgba(122,81,149,.28)'; rrect(ctx, ml, my, mw, mh, 12); ctx.fill();
          ctx.strokeStyle = rgb(AC); ctx.lineWidth = 1.6; ctx.stroke();
          txt(ctx, L('new module', '新模块'), mx, my + 26, 13, 700, AC, 1, 'center');
          txt(ctx, 's\u2032 = T \u00b7 vec(o \u2297 s)', mx, my + 50, 11, 500, WHITE, 0.75, 'center');
          var stIdx = tp > 0 ? [0, 3, 6][Math.min(2, Math.floor(tp * 3))] : (af > 0 ? 6 : -1);
          for (var k2 = 0; k2 < 8; k2++) {
            ctx.fillStyle = k2 === stIdx ? rgb(AC) : 'rgba(195,155,230,.18)';
            rrect(ctx, mx - 45 + k2 * 11.5, my + 66, 9, 9, 2.5); ctx.fill();
          }
          txt(ctx, L('state', '状态'), mx, my + 100, 10.5, 600, AC, 0.7, 'center');
          ctx.globalAlpha = fa;
          txt(ctx, L('host weights unchanged', '宿主权重不变'), mx, my + mh + 28, 11, 600, WHITE, 0.5 * m, 'center');
          txt(ctx, L('0 gradient steps', '0 次梯度更新'), mx, my + mh + 45, 11, 600, WHITE, 0.5 * m, 'center');
        }

        // ---- test
        var after = af > 0;
        var lx = 32, ly = 352;
        if (D.auroc) {
          txt(ctx, L('mitosis AUROC', '有丝分裂 AUROC'), lx, ly, 14.5, 650, WHITE, 0.85);
          var val = after ? lerp(0.70, 0.84, ease(af)) : 0.70;
          txt(ctx, val.toFixed(2), lx + 150, ly, 17, 750, after ? AC : WHITE, after ? 1 : 0.85, 'left', true);
          if (after) txt(ctx, L('was 0.70', '原为 0.70'), lx + 204, ly, 12, 600, WHITE, 0.45 * af);
        } else {
          ctx.font = font(15, 600, true);
          var w1 = ctx.measureText(D.in1).width;
          txt(ctx, D.in1, lx, ly, 15, 600, WHITE, 0.85, 'left', true);
          txt(ctx, '\u2192', lx + w1 + 10, ly, 15, 600, WHITE, 0.5, 'left', true);
          var rx = lx + w1 + 34;
          if (!after) txt(ctx, D.bad, rx, ly, 16, 700, RED, 1, 'left', true);
          else { ctx.globalAlpha = fa * af; txt(ctx, D.good, rx, ly, 15, 700, AC, 1, 'left', true); ctx.globalAlpha = fa; }
          if (D.stat) txt(ctx, L(D.stat[0], D.stat[1]), 430, ly, 12.5, 650, AC, after ? af : 0, 'right');
        }
        txt(ctx, L(D.line2[0], D.line2[1]), lx, ly + 34, 12, 500, WHITE, 0.45);
        ctx.globalAlpha = 1;
      }
    });
  })();

  /* =====================================================================
     WEIGHTCODE: the program is typed, and each assignment writes the matrices.
     Code lines are quoted from WeightCode Fig. 3; comments paraphrase it.
     ===================================================================== */
  (function () {
    var pre = document.getElementById('progCode'), cv = document.getElementById('progMat'), st = document.getElementById('progStatus');
    if (!pre || !cv || !st) return;
    var LINES = [
      { s: 'def update(student, experience):', q: 1 },
      { s: '    ...  # measure the network on its own images', q: 0 },
      { s: '    # 1 free: the two units least used on clean images', q: 0 },
      { s: '    j1, j2 = free[0], free[1]', q: 1, act: 'free' },
      { s: '    # 2 detect: project z on a noise direction d, open above t', q: 0 },
      { s: '    W1[j1] = kappa * d', q: 1, act: 'w1' },
      { s: '    b1[j1] = -kappa * t', q: 1, act: 'b1' },
      { s: '    # 3 correct: subtract the noise shift measured on the data', q: 0 },
      { s: '    W2[:, j1] = -off / K_RAMP', q: 1, act: 'w2' },
      { s: '    ...  # same gate on the class token, blocks 4 and 6', q: 0 },
      { s: '    return deltas', q: 1 }
    ];
    var els = LINES.map(function (ln, i) {
      var d = document.createElement('span');
      d.className = 'ln' + (ln.q ? '' : ' dim');
      d.setAttribute('data-n', i + 1);
      pre.appendChild(d);
      return d;
    });
    var CPS = 44, tt = 0.5, sched = [], actT = {}, actLine = {};
    LINES.forEach(function (ln, i) {
      var dur = ln.s.length / CPS;
      sched.push({ t0: tt, t1: tt + dur });
      if (ln.act) { actT[ln.act] = tt + dur + 0.05; actLine[ln.act] = i; }
      tt += dur + (ln.act ? 1.1 : 0.14);
    });
    var END = tt, PERIOD = END + 3.6;

    function esc(x) { return x.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function hl(s) {
      var ci = s.indexOf('#'), code = ci >= 0 ? s.slice(0, ci) : s, com = ci >= 0 ? s.slice(ci) : '';
      code = esc(code)
        .replace(/\b(def|return)\b/g, '<span class="tk-k">$1</span>')
        .replace(/\b(update|free)\b(?=\s*[\(\[])/g, '<span class="tk-f">$1</span>')
        .replace(/\[(\d+)\]/g, '[<span class="tk-n">$1</span>]')
        .replace(/\.\.\./g, '<span class="tk-o">...</span>');
      return code + (com ? '<span class="tk-c">' + esc(com) + '</span>' : '');
    }
    var shown = LINES.map(function () { return -1; }), caretAt = -1, lastMsg = '';

    // matrices: H hidden units, D dims
    var H = 10, D = 16, J1 = 6, J2 = 8;
    var W1 = makeMat(H, D, 3, 0.45), W2 = makeMat(D, H, 5, 0.45), B1 = makeMat(H, 1, 9, 0.5);
    for (var j = 0; j < D; j++) { W1[J1][j] *= 0.12; W1[J2][j] *= 0.12; W2[j][J1] *= 0.12; W2[j][J2] *= 0.12; }
    B1[J1][0] *= 0.15; B1[J2][0] *= 0.15;
    var dvec = [], offv = [];
    for (j = 0; j < D; j++) { dvec.push(clamp(Math.sin(j * 0.95 + 0.4) * 0.85 + 0.12 * Math.cos(j * 2.3), -1, 1)); offv.push(clamp(-Math.cos(j * 0.72 + 0.3) * 0.8, -1, 1)); }

    var MSG = {
      read: ['reading the network and the task knowledge', '读取网络与任务知识'],
      free: ['found two idle units: j1, j2', '找到两个闲置单元：j1、j2'],
      w1: ['writing a noise detector into unit j1', '把噪声检测器写进单元 j1'],
      b1: ['setting the gate threshold t', '设置门控阈值 t'],
      w2: ['writing the correction', '写入校正项'],
      done: ['W\u2032 = p(W, I)  \u00b7  0 gradient steps  \u00b7  runs without the LLM', 'W\u2032 = p(W, I)  \u00b7  0 次梯度更新  \u00b7  运行时不需要 LLM']
    };
    function setMsg(k) {
      var m = L(MSG[k][0], MSG[k][1]);
      if (m !== lastMsg) { lastMsg = m; st.querySelector('.txt').textContent = m; st.classList.toggle('done', k === 'done'); }
    }

    add(document.getElementById('progIde') || cv, {
      still: END + 0.5,
      onLang: function () { lastMsg = ''; },
      draw: function (T) {
        var lt = REDUCED ? END + 0.5 : T % PERIOD;
        var fade = REDUCED ? 1 : clamp((PERIOD - lt) / 0.6);
        // ---- code ----
        var active = null;
        for (var i = 0; i < LINES.length; i++) {
          var s = sched[i], n = Math.round(clamp((lt - s.t0) / (s.t1 - s.t0)) * LINES[i].s.length);
          if (n !== shown[i] || (caretAt === i) !== (lt >= s.t0 && lt < s.t1 + 0.05)) {
            shown[i] = n;
            var typing = lt >= s.t0 && lt < s.t1 + 0.05;
            if (typing) caretAt = i; else if (caretAt === i) caretAt = -1;
            els[i].innerHTML = n > 0 || typing ? hl(LINES[i].s.slice(0, n)) + (typing ? '<span class="caret"></span>' : '') : '&#8203;';
          }
        }
        pre.style.opacity = fade;
        ['free', 'w1', 'b1', 'w2'].forEach(function (k) {
          var on = lt >= actT[k] - 0.05 && lt < actT[k] + 1.0;
          els[actLine[k]].classList.toggle('act', on);
          if (on) active = k;
        });
        if (lt >= END - 0.4) setMsg('done'); else if (active) setMsg(active);
        else if (lt > actT.w2) setMsg('w2'); else if (lt > actT.b1) setMsg('b1'); else if (lt > actT.w1) setMsg('w1');
        else if (lt > actT.free) setMsg('free'); else setMsg('read');

        // ---- matrices ----
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h;
        ctx.globalAlpha = fade;
        var u = Math.floor(Math.min((h - 30) / D, (w - 110) / (D + 1 + H)));
        u = clamp(u, 7, 14);
        var cs = u - 2, totalW = (D + 1 + H) * u + 70, x0 = Math.max(4, (w - totalW) / 2), y0 = 22;
        var xb = x0 + D * u + 14, x2 = xb + u + 56;
        var pf = clamp((lt - actT.free) / 0.35), p1 = clamp((lt - actT.w1) / 0.8), pb = clamp((lt - actT.b1) / 0.35), p2 = clamp((lt - actT.w2) / 0.8);
        var lab = 'rgba(255,255,255,.5)';
        text(ctx, 'W1', x0, 12, font(11, 600, true), lab);
        text(ctx, 'b1', xb, 12, font(11, 600, true), lab);
        text(ctx, 'W2', x2, 12, font(11, 600, true), lab);
        function cell(x, y, v, wr, flash, col) {
          if (wr) {
            var c = mix(col ? C.mc : C.wc, col ? C.mcL : C.wcL, 0.3 + 0.7 * Math.abs(v));
            if (flash > 0) c = mix(c, C.white, flash * 0.7);
            ctx.fillStyle = rgb(c, 0.96);
          } else ctx.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.2 * Math.abs(v)).toFixed(3) + ')';
          ctx.fillRect(x, y, cs, cs);
        }
        // W1
        for (var r = 0; r < H; r++) for (var c = 0; c < D; c++) {
          var wr = r === J1 && p1 > c / D, fl = wr ? clamp(1 - (p1 - c / D) * 4) : 0;
          cell(x0 + c * u, y0 + r * u, wr ? dvec[c] : W1[r][c], wr, fl);
        }
        // b1
        for (r = 0; r < H; r++) { var wb = r === J1 && pb > 0.5; cell(xb, y0 + r * u, wb ? -0.85 : B1[r][0], wb, wb ? clamp(1 - (pb - 0.5) * 3) : 0); }
        // W2 (rows = dims, cols = units)
        for (r = 0; r < D; r++) for (c = 0; c < H; c++) {
          var w2 = c === J1 && p2 > r / D, f2 = w2 ? clamp(1 - (p2 - r / D) * 4) : 0;
          cell(x2 + c * u, y0 + r * u, w2 ? offv[r] : W2[r][c], w2, f2, 1);
        }
        // idle-unit outlines
        if (pf > 0) {
          ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * pf) + ')';
          [J1, J2].forEach(function (jj) {
            ctx.strokeRect(x0 - 2.5, y0 + jj * u - 2.5, D * u + 3, u + 3);
            ctx.strokeRect(x2 + jj * u - 2.5, y0 - 2.5, u + 3, D * u + 3);
          });
          ctx.setLineDash([]);
          text(ctx, 'j1', x0 - 6, y0 + J1 * u + cs - 1, font(10, 600, true), 'rgba(255,255,255,' + 0.7 * pf + ')', 'right');
          text(ctx, 'j2', x0 - 6, y0 + J2 * u + cs - 1, font(10, 600, true), 'rgba(255,255,255,' + 0.45 * pf + ')', 'right');
          text(ctx, 'j1', x2 + J1 * u + cs / 2, y0 + D * u + 12, font(10, 600, true), 'rgba(255,255,255,' + 0.7 * pf + ')', 'center');
        }
        // connector: unit j1 becomes a gate
        var pc = clamp((lt - actT.w2 - 0.85) / 0.6);
        if (pc > 0) {
          var ax = xb + u + 6, ay = y0 + J1 * u + cs / 2, bx = x2 - 8, by = ay;
          ctx.strokeStyle = rgb(C.wcL, 0.8 * pc); ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, bx, pc), by); ctx.stroke(); ctx.setLineDash([]);
          if (pc >= 1) {
            ctx.font = font(10.5, 600); var lb = L('gate', '门控');
            var lw = ctx.measureText(lb).width + 12, lx = (ax + bx) / 2 - lw / 2;
            ctx.fillStyle = 'rgba(10,15,30,.9)'; rrect(ctx, lx, ay - 9, lw, 18, 5); ctx.fill();
            text(ctx, lb, (ax + bx) / 2, ay + 4, font(10.5, 600), rgb(C.wcL), 'center');
          }
        }
        ctx.globalAlpha = 1;
      }
    });
  })();

  /* =====================================================================
     THREE WAYS: prompting / training / programming, side by side.
     ===================================================================== */
  function wayGeom(w, h) {
    var rows = 6, cols = 12, u = Math.floor(Math.min((w * 0.5) / cols, (h - 64) / rows)), cs = u - 3;
    var mw = cols * u, mh = rows * u;
    return { rows: rows, cols: cols, u: u, cs: cs, x: w - mw - 22, y: (h - mh) / 2 + 6, mw: mw, mh: mh };
  }
  (function () {
    var cv = anim('way-prompt'); if (!cv) return;
    var M = makeMat(6, 12, 21, 0.45), PER = 5.2;
    add(cv, {
      still: 3.5,
      draw: function (T) {
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, G = wayGeom(w, h), lt = T % PER;
        for (var r = 0; r < G.rows; r++) for (var c = 0; c < G.cols; c++) { ctx.fillStyle = baseCol(M[r][c]); rrect(ctx, G.x + c * G.u, G.y + r * G.u, G.cs, G.cs, 2); ctx.fill(); }
        // tokens flying into the model
        var n = 4, tw = Math.max(26, (G.x - 50) / n - 6), ty = G.y + G.mh / 2 - 11;
        for (var k = 0; k < n; k++) {
          var tk = clamp((lt - 0.3 - k * 0.45) / 0.7), x = lerp(-tw - 10, 14 + k * (tw + 6), ease(tk));
          var out = clamp((lt - PER + 0.7) / 0.6);
          ctx.globalAlpha = (1 - out) * (tk > 0 ? 1 : 0);
          ctx.fillStyle = k === 0 ? rgb(C.wc, 0.16) : rgb(C.muted, 0.1);
          ctx.strokeStyle = k === 0 ? rgb(C.wc, 0.5) : rgb(C.muted, 0.28);
          rrect(ctx, x, ty, tw, 22, 6); ctx.fill(); ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = k === 0 ? rgb(C.wc, 0.7) : rgb(C.muted, 0.45);
          ctx.fillRect(x + 6, ty + 8, tw - 12, 2); ctx.fillRect(x + 6, ty + 13, (tw - 12) * 0.6, 2);
          ctx.globalAlpha = 1;
        }
        arrow(ctx, G.x - 26, G.y + G.mh / 2, G.x - 9, G.y + G.mh / 2, rgb(C.faint, 0.8), 1.4, 6);
        text(ctx, L('input: rule, examples, question', '输入：规则、示例、问题'), 14, 24, font(11.5, 600), rgb(C.faint));
        text(ctx, L('W unchanged', '权重 W 不变'), G.x + G.mw, G.y + G.mh + 22, font(11.5, 600), rgb(C.faint), 'right');
      }
    });
  })();
  (function () {
    var cv = anim('way-train'); if (!cv) return;
    var M0 = makeMat(6, 12, 21, 0.45), M = [], cum = [], r = rng(5), PER = 7, lastReset = -1, loss = [];
    function reset() { M = M0.map(function (row) { return row.slice(); }); cum = M0.map(function (row) { return row.map(function () { return 0; }); }); loss = []; }
    reset();
    add(cv, {
      still: 6,
      draw: function (T, dt) {
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, G = wayGeom(w, h), lt = T % PER, cyc = Math.floor(T / PER);
        if (cyc !== lastReset) { lastReset = cyc; reset(); }
        var steps = Math.floor(clamp(lt / (PER - 1.2)) * 3000);
        if (REDUCED) { steps = 3000; }
        var target = Math.floor(steps / 25);
        while (loss.length < target) {
          for (var rr2 = 0; rr2 < 6; rr2++) for (var cc = 0; cc < 12; cc++) { var d = randn(r) * 0.018; M[rr2][cc] = clamp(M[rr2][cc] + d, -1, 1); cum[rr2][cc] += Math.abs(d); }
          var p = loss.length / 120; loss.push(0.85 * Math.exp(-p * 2.6) + 0.12 + randn(r) * 0.025);
        }
        for (var i = 0; i < G.rows; i++) for (var j = 0; j < G.cols; j++) {
          var base = mix(C.cellLo, C.cellHi, Math.min(1, Math.abs(M[i][j]) * 1.15));
          var col = mix(base, C.sand, clamp(cum[i][j] * 1.6) * 0.75);
          if (!REDUCED && lt < PER - 1.2 && r() < 0.18) col = mix(col, C.white, 0.35);
          ctx.fillStyle = rgb(col); rrect(ctx, G.x + j * G.u, G.y + i * G.u, G.cs, G.cs, 2); ctx.fill();
        }
        // loss curve
        var lx = 14, ly = G.y + 2, lw = G.x - 40, lh = G.mh - 8;
        ctx.strokeStyle = rgb(C.line); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + lh); ctx.lineTo(lx + lw, ly + lh); ctx.stroke();
        ctx.strokeStyle = rgb(C.sand); ctx.lineWidth = 1.6; ctx.beginPath();
        for (var k = 0; k < loss.length; k++) { var X = lx + (k / 120) * lw, Y = ly + lh - clamp(loss[k]) * lh; if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
        ctx.stroke();
        text(ctx, L('loss', '损失'), lx + lw, ly + 10, font(11, 600), rgb(C.faint), 'right');
        text(ctx, L('gradient steps: ', '梯度步：') + steps.toLocaleString('en-US'), 14, 24, font(11.5, 600), rgb(C.faint));
        text(ctx, L('many weights move a little', '大量权重各动一点'), G.x + G.mw, G.y + G.mh + 22, font(11.5, 600), rgb(C.sand), 'right');
      }
    });
  })();
  (function () {
    var cv = anim('way-program'); if (!cv) return;
    var M = makeMat(6, 12, 21, 0.45), ROW = 2, PER = 7.2, dv = [];
    for (var j = 0; j < 12; j++) dv.push(Math.sin(j * 0.9 + 0.6) * 0.9);
    var CODE = 'W[j] = f(I, W)';
    add(cv, {
      still: 3.6,
      draw: function (T) {
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, G = wayGeom(w, h), lt = T % PER;
        var n = Math.round(clamp((lt - 0.2) / 0.9) * CODE.length), pw = clamp((lt - 1.4) / 0.9);
        var undo = clamp((lt - 5.0) / 0.8);
        for (var i = 0; i < G.rows; i++) for (var c = 0; c < G.cols; c++) {
          var wr = i === ROW && pw > c / G.cols, col;
          if (wr) {
            var cw = mix(C.wcS, C.wc, 0.35 + 0.65 * Math.abs(dv[c]));
            col = rgb(mix(cw, mix(C.cellLo, C.cellHi, Math.min(1, Math.abs(M[i][c]) * 1.15)), undo));
          } else col = baseCol(M[i][c]);
          ctx.fillStyle = col; rrect(ctx, G.x + c * G.u, G.y + i * G.u, G.cs, G.cs, 2); ctx.fill();
        }
        if (pw > 0 && undo < 1) {
          ctx.strokeStyle = rgb(C.wc, 0.55 * (1 - undo)); ctx.lineWidth = 1.2;
          rrect(ctx, G.x - 3, G.y + ROW * G.u - 3, G.mw + 3, G.u + 3, 4); ctx.stroke();
        }
        // code chip
        var fs = w < 330 ? 10.5 : 11.5;
        ctx.font = font(fs, 600, true);
        var cwid = Math.min(ctx.measureText(CODE).width + 18, G.x - 36), cy = G.y + ROW * G.u + G.cs / 2 - 13;
        ctx.fillStyle = 'rgba(10,15,30,.92)'; rrect(ctx, 10, cy, cwid, 26, 7); ctx.fill();
        text(ctx, CODE.slice(0, n), 19, cy + 17.5, font(fs, 600, true), rgb(C.wcL));
        if (pw > 0) arrow(ctx, 10 + cwid + 4, cy + 13, G.x - 7, cy + 13, rgb(C.wc, 0.75 * (1 - undo)), 1.4, 6);
        var label = undo > 0.3 ? L('unloaded: original weights restored', '卸载：恢复原权重') : L('1 program run, 0 gradient steps', '运行 1 次程序，0 次梯度更新');
        text(ctx, L('program: one row, exact values', '程序：只写一行，数值精确'), 14, 24, font(11.5, 600), rgb(C.faint));
        text(ctx, label, G.x + G.mw, G.y + G.mh + 22, font(11.5, 650), rgb(undo > 0.3 ? C.faint : C.wc), 'right');
      }
    });
  })();

  /* =====================================================================
     WEIGHTCODE: BabyAI pickup (schematic) and noisy-image tile.
     ===================================================================== */
  (function () {
    var cv = anim('babyai'); if (!cv) return;
    var PER = 7;
    add(cv, {
      still: 6.2,
      draw: function (T) {
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, lt = T % PER;
        var half = w / 2, cols = 6, rows = 4;
        [0, 1].forEach(function (side) {
          var ox = side * half, u = Math.min((half - 36) / cols, (h - 52) / rows), gx = ox + (half - cols * u) / 2, gy = 30;
          text(ctx, side ? L('after', '之后') : L('before', '之前'), ox + half / 2, 18, font(11.5, 650), side ? rgb(C.wc) : rgb(C.faint), 'center');
          ctx.strokeStyle = rgb(C.line); ctx.lineWidth = 1;
          for (var i = 0; i <= cols; i++) { ctx.beginPath(); ctx.moveTo(gx + i * u, gy); ctx.lineTo(gx + i * u, gy + rows * u); ctx.stroke(); }
          for (var j = 0; j <= rows; j++) { ctx.beginPath(); ctx.moveTo(gx, gy + j * u); ctx.lineTo(gx + cols * u, gy + j * u); ctx.stroke(); }
          // path: from (0,3) to (3,3) then up to (3,1); ball at (4,1)
          var path = [[0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1]];
          var p = clamp((lt - 0.4) / 3.0) * (path.length - 1), k = Math.min(path.length - 2, Math.floor(p)), f = p - k;
          var ax = lerp(path[k][0], path[k + 1][0], f), ay = lerp(path[k][1], path[k + 1][1], f);
          var done = p >= path.length - 1.001, pick = side === 1 ? clamp((lt - 3.7) / 0.6) : 0;
          // ball
          var bx = lerp(4, ax + 0.32, ease(pick)), by = lerp(1, ay - 0.05, ease(pick));
          ctx.fillStyle = rgb(C.sand); ctx.beginPath(); ctx.arc(gx + (bx + 0.5) * u, gy + (by + 0.5) * u, u * (pick > 0 ? 0.2 : 0.28), 0, TAU); ctx.fill();
          // agent: triangle facing right
          var cx = gx + (ax + 0.5) * u, cy = gy + (ay + 0.5) * u, s = u * 0.32;
          ctx.fillStyle = rgb(side ? C.wc : C.muted);
          ctx.beginPath(); ctx.moveTo(cx + s, cy); ctx.lineTo(cx - s * 0.8, cy - s * 0.85); ctx.lineTo(cx - s * 0.8, cy + s * 0.85); ctx.closePath(); ctx.fill();
          if (done && lt > 4.4) {
            var ok = side === 1;
            text(ctx, ok ? '\u2713 ' + L('picks it up', '拾取') : '\u2717 ' + L('stops', '停下'), ox + half / 2, gy + rows * u + 18, font(12, 700), ok ? rgb(C.wc) : rgb(C.red), 'center');
          }
        });
        ctx.strokeStyle = rgb(C.line); ctx.beginPath(); ctx.moveTo(half, 12); ctx.lineTo(half, h - 10); ctx.stroke();
      }
    });
  })();
  (function () {
    var cv = anim('noise'); if (!cv) return;
    var r = rng(4), noise = [];
    for (var i = 0; i < 4000; i++) noise.push(r());
    function scene(ctx, x, y, s) {
      var g = ctx.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, '#9CB8E8'); g.addColorStop(1, '#DCE7F6');
      ctx.fillStyle = g; ctx.fillRect(x, y, s, s);
      ctx.fillStyle = '#F2C66D'; ctx.beginPath(); ctx.arc(x + s * 0.72, y + s * 0.3, s * 0.11, 0, TAU); ctx.fill();
      ctx.fillStyle = '#6E9B6B'; ctx.beginPath(); ctx.moveTo(x, y + s * 0.78); ctx.quadraticCurveTo(x + s * 0.35, y + s * 0.5, x + s * 0.7, y + s * 0.74); ctx.quadraticCurveTo(x + s * 0.9, y + s * 0.66, x + s, y + s * 0.72); ctx.lineTo(x + s, y + s); ctx.lineTo(x, y + s); ctx.fill();
      ctx.fillStyle = '#4E6E8E'; ctx.fillRect(x + s * 0.18, y + s * 0.56, s * 0.16, s * 0.2);
      ctx.fillStyle = '#B55D4C'; ctx.beginPath(); ctx.moveTo(x + s * 0.14, y + s * 0.57); ctx.lineTo(x + s * 0.26, y + s * 0.45); ctx.lineTo(x + s * 0.38, y + s * 0.57); ctx.fill();
    }
    add(cv, {
      still: 1,
      draw: function (T) {
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, s = Math.min(h - 40, (w - 60) / 2), y = 26;
        var x1 = (w - 2 * s - 30) / 2, x2 = x1 + s + 30;
        scene(ctx, x1, y, s); scene(ctx, x2, y, s);
        var amp = REDUCED ? 0.55 : 0.45 + 0.15 * Math.sin(T * 2.2), q = 6, n = Math.floor(s / q), off = Math.floor(T * 30) % 997;
        for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
          var v = noise[(i * n + j + off) % noise.length];
          ctx.fillStyle = v > 0.5 ? 'rgba(255,255,255,' + (amp * (v - 0.5) * 1.6).toFixed(3) + ')' : 'rgba(20,24,40,' + (amp * (0.5 - v) * 1.6).toFixed(3) + ')';
          ctx.fillRect(x2 + i * q, y + j * q, q, q);
        }
        text(ctx, L('clean', '干净'), x1 + s / 2, 16, font(11.5, 650), rgb(C.faint), 'center');
        text(ctx, L('Gaussian noise', '高斯噪声'), x2 + s / 2, 16, font(11.5, 650), rgb(C.faint), 'center');
      }
    });
  })();

  /* =====================================================================
     WEIGHTCODE: rerun the program on five networks vs copy the edit.
     ===================================================================== */
  (function () {
    var cv = anim('reuse'); if (!cv) return;
    var ROWS = 8, COLS = 10, SRC_ROW = 3, IDLE = [5, 1, 6, 2, 7];
    var src = makeMat(ROWS, COLS, 31, 0.45); for (var j = 0; j < COLS; j++) src[SRC_ROW][j] *= 0.1;
    var dsrc = []; for (j = 0; j < COLS; j++) dsrc.push(Math.sin(j * 0.8 + 0.2) * 0.85);
    var tg = IDLE.map(function (idle, k) {
      var m = makeMat(ROWS, COLS, 40 + k * 7, 0.45);
      for (var c = 0; c < COLS; c++) { m[idle][c] *= 0.1; m[SRC_ROW][c] = clamp(m[SRC_ROW][c] * 1.7 + (m[SRC_ROW][c] >= 0 ? 0.35 : -0.35), -1, 1); }
      var d = []; for (c = 0; c < COLS; c++) d.push(Math.sin(c * 0.8 + 0.2 + (k - 2) * 0.25) * (0.75 + 0.1 * k / 4));
      return { m: m, idle: idle, d: d };
    });
    var mode = 'rerun', user = false, PER = 7.4;
    var A = add(cv, {
      still: 6.4,
      onMode: function (m, u) { mode = m; user = !!u; A.t = 0; },
      draw: function (T) {
        var cyc = Math.floor(T / PER), lt = T % PER;
        if (!user && !REDUCED) { var m = cyc % 2 === 0 ? 'rerun' : 'copy'; if (m !== mode) { mode = m; WI.setSeg && WI.setSeg('reuse', mode); } }
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, rerun = mode === 'rerun';
        var narrow = w < 460;
        // source
        var su = narrow ? 8 : Math.floor(clamp(Math.min((w * 0.3) / COLS, (h * 0.42) / ROWS), 6, 13)), scs = su - 2;
        var sx = 22, sy = narrow ? 50 : (h - ROWS * su) / 2 + 18;
        if (narrow) text(ctx, L('source ViT-Lite', '源 ViT-Lite'), sx + 100, sy - 22, font(11.5, 650), rgb(C.faint));
        else text(ctx, L('source ViT-Lite', '源 ViT-Lite'), sx, sy - 12, font(11.5, 650), rgb(C.faint));
        for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
          ctx.fillStyle = r === SRC_ROW ? writeCol(dsrc[c]) : baseCol(src[r][c]);
          rrect(ctx, sx + c * su, sy + r * su, scs, scs, 2); ctx.fill();
        }
        // program chip
        var px = sx, py = narrow ? 10 : sy - 52, pw = 92;
        ctx.fillStyle = rerun ? 'rgba(10,15,30,.92)' : rgb(C.line);
        rrect(ctx, px, py, pw, 26, 7); ctx.fill();
        text(ctx, rerun ? 'program p' : '\u0394W ' + L('copied', '复制'), px + pw / 2, py + 17, font(12, 650, true), rerun ? rgb(C.wcL) : rgb(C.muted), 'center');
        // targets
        var tx0 = narrow ? sx : sx + COLS * su + 48, avail = w - tx0 - 16;
        var per = narrow ? 5 : 3, gapX = narrow ? 8 : 14;
        var tu = Math.floor(clamp(Math.min((avail - (per - 1) * gapX) / per / COLS, (h - 130) / 2 / ROWS), 4, 11)), tcs = tu - (narrow ? 1 : 1.5);
        var tw = COLS * tu, th = ROWS * tu, ty0 = narrow ? sy + ROWS * su + 40 : 44;
        text(ctx, L('5 independently trained ViT-Lites', '5 个独立训练的 ViT-Lite'), tx0, narrow ? ty0 - 18 : 26, font(11.5, 650), rgb(C.faint));
        var sumY = 0;
        tg.forEach(function (t, k) {
          var gx = tx0 + (k % per) * (tw + gapX), gy = ty0 + Math.floor(k / per) * (th + 36);
          sumY = Math.max(sumY, gy + th);
          var t0 = 0.5 + k * 0.85, fly = clamp((lt - t0) / 0.45), scan = clamp((lt - t0 - 0.45) / 0.3), wr = clamp((lt - t0 - 0.75) / 0.4);
          var row = rerun ? t.idle : SRC_ROW;
          for (var r2 = 0; r2 < ROWS; r2++) for (var c2 = 0; c2 < COLS; c2++) {
            var v = t.m[r2][c2], col;
            if (r2 === row && wr > c2 / COLS) {
              col = rerun ? writeCol(t.d[c2]) : rgb(mix(mix(C.wcS, C.wc, 0.3 + 0.6 * Math.abs(dsrc[c2])), mix(C.cellLo, C.cellHi, Math.abs(v)), 0.5));
            } else {
              col = baseCol(v);
              if (rerun && scan > 0 && scan < 1 && Math.abs(r2 / ROWS - scan) < 0.13) col = rgb(mix(mix(C.cellLo, C.cellHi, Math.abs(v)), C.wcS, 0.8));
            }
            ctx.fillStyle = col; rrect(ctx, gx + c2 * tu, gy + r2 * tu, tcs, tcs, 1.5); ctx.fill();
          }
          if (!rerun && wr > 0) { ctx.strokeStyle = rgb(C.red, 0.55 * wr); ctx.lineWidth = 1; ctx.strokeRect(gx - 1.5, gy + row * tu - 1.5, tw + 1.5, tu + 1.5); }
          // flying token
          if (fly > 0 && fly < 1) {
            var fx0 = rerun ? px + pw : sx + COLS * su, fy0 = rerun ? py + 13 : sy + SRC_ROW * su + su / 2;
            var fx1 = gx, fy1 = gy + row * tu + tu / 2, e = easeIO(fly);
            var mxp = (fx0 + fx1) / 2, myp = Math.min(fy0, fy1) - 40;
            var qx = (1 - e) * (1 - e) * fx0 + 2 * (1 - e) * e * mxp + e * e * fx1, qy = (1 - e) * (1 - e) * fy0 + 2 * (1 - e) * e * myp + e * e * fy1;
            ctx.fillStyle = rerun ? rgb(C.wc) : rgb(C.muted); ctx.beginPath(); ctx.arc(qx, qy, 4, 0, TAU); ctx.fill();
            ctx.fillStyle = rerun ? rgb(C.wcL, 0.25) : rgb(C.muted, 0.15); ctx.beginPath(); ctx.arc(qx, qy, 9, 0, TAU); ctx.fill();
          }
          if (wr >= 1) text(ctx, rerun ? '\u2713' : '\u2248 0', gx + tw + 2, gy - 4, font(12, 700), rerun ? rgb(C.wc) : rgb(C.red), 'right');
        });
        // summary bar
        var sb = clamp((lt - 0.5 - 5 * 0.85 - 0.6) / 0.8), by = Math.min(h - 40, sumY + (narrow ? 38 : 44)), bx = tx0, bw = Math.max(100, w - tx0 - 92);
        text(ctx, L('mean gain over the five networks', '五个网络上的平均增益'), bx, by - 10, font(11.5, 650), rgb(C.faint));
        ctx.fillStyle = rgb(C.line); rrect(ctx, bx, by, bw, 12, 6); ctx.fill();
        var val = rerun ? 28.14 : -0.10, frac = rerun ? 28.14 / 32 : 0.004;
        ctx.fillStyle = rerun ? rgb(C.wc) : rgb(C.gray); rrect(ctx, bx, by, Math.max(3, bw * frac * ease(sb)), 12, 6); ctx.fill();
        text(ctx, (val > 0 ? '+' : '\u2212') + Math.abs(val * ease(sb)).toFixed(2) + ' pt', bx + bw + 8, by + 11, font(14, 700), rerun ? rgb(C.wc) : rgb(C.muted));
        text(ctx, rerun ? L('the program measures each network, then writes its own edit', '程序先测量每个网络，再写出属于它的改动') : L('the same numbers land on units that do other jobs', '同样的数值落在了负责别的功能的单元上'),
          sx, h - 14, font(11.5, 500), rgb(C.muted));
      }
    });
    byName.reuse = A;
  })();

  /* =====================================================================
     WEIGHTCODE: the ramp gate (illustrative constants).
     ===================================================================== */
  (function () {
    var cv = anim('gate'); if (!cv) return;
    var r = rng(17), clean = [], noisy = [];
    for (var i = 0; i < 46; i++) clean.push({ x: randn(r) * 0.7, j: r(), d: r() });
    for (i = 0; i < 46; i++) noisy.push({ x: 4.3 + randn(r) * 0.7, j: r(), d: r() });
    var T0 = 2.0, PER = 8.5;
    var A = add(cv, {
      still: 6,
      draw: function (T) {
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, lt = T % PER;
        var x0 = 70, x1 = w - 24, X = function (v) { return x0 + (v + 2.5) / 9 * (x1 - x0); };
        var gy0 = 54, gh = Math.min(96, h * 0.28), base = gy0 + gh;
        var laneC = base + (h - base) * 0.3, laneN = base + (h - base) * 0.62;
        // gate curve
        var open = clamp((lt - 1.4) / 0.8), shift = easeIO(clamp((lt - 3.0) / 1.4));
        ctx.fillStyle = rgb(C.wc, 0.07); ctx.fillRect(X(T0), gy0 - 6, x1 - X(T0), h - gy0 - 10);
        ctx.strokeStyle = rgb(C.wc); ctx.lineWidth = 2.2; ctx.beginPath();
        for (var k = 0; k <= 120; k++) {
          var v = -2.5 + k / 120 * 9, gv = clamp((v - T0) / 1.2);
          var yy = base - gv * gh * 0.92;
          if (k) ctx.lineTo(X(v), yy); else ctx.moveTo(X(v), yy);
        }
        ctx.stroke();
        ctx.setLineDash([4, 4]); ctx.strokeStyle = rgb(C.text, 0.35); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(X(T0), gy0 - 18); ctx.lineTo(X(T0), h - 26); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, L('threshold t', '阈值 t'), X(T0) + 6, gy0 - 22, font(11.5, 650), rgb(C.text, 0.6));
        text(ctx, L('gate g', '门控 g'), x0, gy0 - 22, font(11.5, 650), rgb(C.wc));
        text(ctx, L('closed', '关闭'), x0, base - 8, font(11, 600), rgb(C.faint));
        text(ctx, L('open', '打开'), x1, base - gh * 0.92 - 8, font(11, 600), rgb(C.wc), 'right');
        // lanes
        ctx.strokeStyle = rgb(C.line); ctx.lineWidth = 1;
        [laneC, laneN].forEach(function (y) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); });
        text(ctx, L('clean', '干净'), x0 - 10, laneC + 4, font(11.5, 650), rgb(C.faint), 'right');
        text(ctx, L('noisy', '噪声'), x0 - 10, laneN + 4, font(11.5, 650), rgb(C.faint), 'right');
        var inP = function (p) { return clamp((lt - p.d * 0.9) / 0.5); };
        clean.forEach(function (p) {
          var a = inP(p); if (a <= 0) return;
          ctx.fillStyle = rgb(C.gray, 0.85 * a); ctx.beginPath(); ctx.arc(X(p.x), laneC + (p.j - 0.5) * 16 - (1 - ease(a)) * 30, 4, 0, TAU); ctx.fill();
        });
        noisy.forEach(function (p) {
          var a = inP(p); if (a <= 0) return;
          var on = p.x > T0 ? open : 0, xx = p.x - (p.x > T0 ? shift * 3.75 : 0);
          var col = mix(C.gray, C.wc, on);
          if (shift > 0 && p.x > T0) { ctx.strokeStyle = rgb(C.wcL, 0.35 * (1 - shift * 0.5)); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(p.x), laneN + (p.j - 0.5) * 16); ctx.lineTo(X(xx), laneN + (p.j - 0.5) * 16); ctx.stroke(); }
          ctx.fillStyle = rgb(col, 0.9 * a); ctx.beginPath(); ctx.arc(X(xx), laneN + (p.j - 0.5) * 16 - (1 - ease(a)) * 30, 4, 0, TAU); ctx.fill();
        });
        if (shift > 0.5) text(ctx, L('noise shift removed', '噪声偏移被减去'), X(2.2), laneN + 26, font(11.5, 650), rgb(C.wc, clamp((shift - 0.5) * 2)), 'center');
        text(ctx, L('token projection on the noise direction, d\u1d40z \u2192', 'token 在噪声方向上的投影 d\u1d40z \u2192'), x1, h - 10, font(11, 500), rgb(C.faint), 'right');
      }
    });
  })();

  /* =====================================================================
     WEIGHTCODE: a second program stacks on the first.
     ===================================================================== */
  (function () {
    var cv = anim('stack'); if (!cv) return;
    var ROWS = 9, COLS = 16, M = makeMat(ROWS, COLS, 77, 0.45), P1 = [1, 3], P2 = [6, 7], PER = 7.5, d1 = [], d2 = [];
    for (var j = 0; j < COLS; j++) { d1.push(Math.sin(j * 0.7) * 0.9); d2.push(Math.cos(j * 0.9 + 1) * 0.85); }
    add(cv, {
      still: 6,
      draw: function (T) {
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, lt = T % PER;
        var u = Math.floor(clamp(Math.min((w - 60) / COLS, (h - 160) / ROWS), 8, 22)), cs = u - 3, mx = (w - COLS * u) / 2, my = w < 470 ? 60 : 52;
        var p2 = clamp((lt - 1.2) / 1.2), bars = clamp((lt - 2.8) / 1.0);
        for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
          var col;
          if (P1.indexOf(r) >= 0) col = writeCol(d1[c]);
          else if (P2.indexOf(r) >= 0 && p2 > c / COLS) col = writeCol(d2[c], C.mcS, C.mc);
          else col = baseCol(M[r][c]);
          ctx.fillStyle = col; rrect(ctx, mx + c * u, my + r * u, cs, cs, 2.5); ctx.fill();
        }
        // shield around the installed gate units
        ctx.setLineDash([4, 3]); ctx.strokeStyle = rgb(C.wc, 0.7); ctx.lineWidth = 1.2;
        P1.forEach(function (rw) { ctx.strokeRect(mx - 4, my + rw * u - 4, COLS * u + 5, u + 5); });
        ctx.setLineDash([]);
        var nrw = w < 470;
        text(ctx, L('program 1: noise gate (kept)', '程序 1：噪声门控（保留）'), mx, my - (nrw ? 30 : 14), font(11.5, 650), rgb(C.wc));
        if (p2 > 0) text(ctx, L('program 2: contrast', '程序 2：对比度'), nrw ? mx : mx + COLS * u, my - 14, font(11.5, 650), rgb(C.mc), nrw ? 'left' : 'right');
        // result bars
        var LW = w < 470 ? 0 : 150, lx = w < 470 ? 18 : mx;
        var by = my + ROWS * u + 30, bw = Math.max(90, Math.min(w - lx - LW - 150, 360));
        function hbar(y, label, lo, hi, col, sc) {
          if (LW) text(ctx, label, lx, y + 9, font(12, 600), rgb(C.muted));
          else text(ctx, label, lx, y - 6, font(11, 600), rgb(C.muted));
          var x = lx + LW, z = x + bw * 0.1;
          ctx.fillStyle = rgb(C.line); ctx.fillRect(x, y + 3, bw, 2);
          ctx.fillStyle = rgb(C.text, 0.5); ctx.fillRect(z - 0.5, y - 4, 1, 16);
          var a = z + lo * sc * bars, b = z + hi * sc * bars;
          ctx.fillStyle = rgb(col, 0.9); rrect(ctx, Math.min(a, b), y - 1, Math.max(3, Math.abs(b - a)), 10, 5); ctx.fill();
        }
        var sc = (bw * 0.85) / 15;
        var gapY = LW ? 28 : 36;
        hbar(by, L('contrast robustness', '对比度鲁棒性'), 5.23, 14.5, C.mc, sc);
        hbar(by + gapY, L('noise robustness', '噪声鲁棒性'), -0.17, 0.23, C.wc, sc);
        if (bars > 0) {
          ctx.globalAlpha = bars;
          text(ctx, '+5.23 \u2026 +14.50 pt', lx + LW + bw + 10, by + 9, font(12, 700), rgb(C.mc));
          text(ctx, '\u22120.17 \u2026 +0.23 pt', lx + LW + bw + 10, by + gapY + 9, font(12, 700), rgb(C.wc));
          ctx.globalAlpha = 1;
        }
      }
    });
  })();

  /* =====================================================================
     MODELCODE: host stack + added recurrent module, load/unload.
     ===================================================================== */
  (function () {
    var cv = anim('graph'); if (!cv) return;
    var SEQ = [{ ops: ['A', 'J', 'K'], st: [0, 3, 6], out: 'G' }, { ops: ['A', 'K', 'J'], st: [0, 5, 1], out: 'B' }];
    var loaded = true, PER = 5.4;
    var A = add(cv, {
      still: 4.6,
      onMode: function (m) { loaded = m === 'on'; A.t = 0; },
      draw: function (T) {
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, cyc = Math.floor(T / PER), lt = T % PER, sq = SEQ[cyc % 2];
        var narrow = w < 460;
        var hx = narrow ? w * 0.33 : w * 0.4, bw = narrow ? 120 : 150, bh = 30;
        var yIn = h - 30, yEmb = h - (narrow ? 78 : 84), yB1 = yEmb - (narrow ? 42 : 48), yBL = yB1 - (narrow ? 54 : 62), yOut = yBL - (narrow ? 46 : 52), yTok = yOut - (narrow ? 34 : 44);
        // stream
        ctx.strokeStyle = rgb(C.line); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, yEmb); ctx.lineTo(hx, yOut + bh); ctx.stroke();
        function box(y, label, sub, col) {
          ctx.fillStyle = '#fff'; ctx.strokeStyle = col || rgb(C.line); ctx.lineWidth = 1.2;
          rrect(ctx, hx - bw / 2, y, bw, bh, 8); ctx.fill(); ctx.stroke();
          text(ctx, label, hx, y + bh / 2 + 4, font(12, 600), rgb(C.text), 'center');
          if (sub && !narrow) text(ctx, sub, hx - bw / 2 - 10, y + bh / 2 + 4, font(11, 500), rgb(C.faint), 'right');
        }
        box(yEmb, L('token embeddings', 'token 嵌入'), L('frozen', '冻结'));
        box(yB1, L('block 1', '第 1 块'));
        text(ctx, '\u22ee', hx, yB1 - 12, font(16, 700), rgb(C.faint), 'center');
        box(yBL, L('block L', '第 L 块'), L('frozen host', '冻结的宿主'));
        box(yOut, L('output projection', '输出投影'));
        // input tokens
        var tw = 30, tx0 = hx - (sq.ops.length * (tw + 6)) / 2;
        sq.ops.forEach(function (o, i) {
          var a = clamp((lt - 0.2 - i * 0.55) / 0.3);
          ctx.globalAlpha = a; ctx.fillStyle = i === 0 ? rgb(C.text) : rgb(C.mc, 0.12); ctx.strokeStyle = rgb(C.mc, 0.4);
          rrect(ctx, tx0 + i * (tw + 6), yIn - 12 + (1 - a) * 8, tw, 24, 6); ctx.fill(); if (i) ctx.stroke();
          text(ctx, o, tx0 + i * (tw + 6) + tw / 2, yIn + 4 + (1 - a) * 8, font(13, 700, true), i === 0 ? '#fff' : rgb(C.mc), 'center');
          ctx.globalAlpha = 1;
        });
        arrow(ctx, hx, yIn - 16, hx, yEmb + bh + 4, rgb(C.faint), 1.3, 6);
        // module
        var mw = narrow ? 130 : 156, mx = w - mw / 2 - (narrow ? 12 : 26), my = yBL - 4, mh = 92, ma = loaded ? 1 : 0.35;
        ctx.globalAlpha = ma;
        ctx.fillStyle = loaded ? rgb(C.mcS, 0.55) : 'rgba(255,255,255,0)'; ctx.strokeStyle = rgb(C.mc); ctx.lineWidth = 1.6;
        if (!loaded) ctx.setLineDash([5, 4]);
        rrect(ctx, mx - mw / 2, my, mw, mh, 12); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
        text(ctx, L('added: recurrent scan', '新增：循环扫描'), mx, my + 18, font(narrow ? 10.5 : 11.5, 700), rgb(C.mc), 'center');
        text(ctx, 's \u2190 T\u00b7vec(o \u2297 s)', mx, my + 36, font(narrow ? 10 : 11.5, 600, true), rgb(C.mc), 'center');
        // one-hot state
        var step = Math.min(2, Math.floor(clamp((lt - 0.2) / 0.55, 0, 2.999)));
        var cs8 = Math.min(13, (mw - 24) / 8 - 2), sx = mx - (8 * (cs8 + 2)) / 2;
        for (var k = 0; k < 8; k++) {
          var on = loaded && lt > 0.2 && k === sq.st[step];
          ctx.fillStyle = on ? rgb(C.mc) : rgb(C.mc, 0.14);
          rrect(ctx, sx + k * (cs8 + 2), my + 52, cs8, cs8, 3); ctx.fill();
        }
        text(ctx, L('state', '状态'), mx, my + mh - 6, font(10.5, 600), rgb(C.mc, 0.8), 'center');
        ctx.globalAlpha = 1;
        // wires: embeddings -> module, module -> before output
        var wcol = loaded ? rgb(C.mc, 0.8) : rgb(C.mc, 0.25);
        ctx.strokeStyle = wcol; ctx.lineWidth = 1.5; if (!loaded) ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(hx + bw / 2, yEmb + bh / 2); ctx.bezierCurveTo(mx, yEmb + bh / 2, mx, yEmb, mx, my + mh); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.bezierCurveTo(mx, yOut + bh + 14, hx + 40, yOut + bh + 14, hx + 4, yOut + bh + 12); ctx.stroke();
        ctx.setLineDash([]);
        if (loaded) {
          arrow(ctx, hx + 14, yOut + bh + 12, hx + 4, yOut + bh + 12, rgb(C.mc), 1.5, 6);
          // pulses
          var pp = (lt * 0.9) % 1;
          var bez = function (t, p0, p1, p2, p3) { var u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; };
          if (lt < 2.0) {
            var qx = bez(pp, hx + bw / 2, mx, mx, mx), qy = bez(pp, yEmb + bh / 2, yEmb + bh / 2, yEmb, my + mh);
            ctx.fillStyle = rgb(C.mc); ctx.beginPath(); ctx.arc(qx, qy, 3.5, 0, TAU); ctx.fill();
          }
        }
        // output
        var outA = clamp((lt - 2.1) / 0.4);
        if (outA > 0) {
          ctx.globalAlpha = outA;
          var ox = hx, oy = yTok;
          arrow(ctx, hx, yOut - 2, hx, oy + 14, rgb(C.faint), 1.3, 6);
          var good = loaded;
          ctx.fillStyle = good ? rgb(C.mc) : rgb(C.line);
          rrect(ctx, ox - 22, oy - 14, 44, 28, 8); ctx.fill();
          text(ctx, good ? sq.out : '?', ox, oy + 5, font(15, 700, true), good ? '#fff' : rgb(C.muted), 'center');
          text(ctx, good ? '\u2713 ' + sq.ops.join(' ') + ' \u2192 ' + sq.out : L('bare host: 0% of pairs', '原始模型：0% 答对'), ox + 34, oy + 5, font(12, 650), good ? rgb(C.mc) : rgb(C.red));
          ctx.globalAlpha = 1;
        }
      }
    });
    byName.graph = A;
  })();

  /* =====================================================================
     MODELCODE: the rule lives in one matrix T (tables illustrative).
     ===================================================================== */
  (function () {
    var cv = anim('tmat'); if (!cv) return;
    function perm(r) { var a = [0, 1, 2, 3, 4, 5, 6, 7]; for (var i = 7; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var TABLES = [0, 1, 2, 3, 4].map(function (k) { var r = rng(101 + k * 13), t = []; for (var op = 0; op < 4; op++) t = t.concat(perm(r)); return t; });
    var cur = 0, prev = 0, user = false, tSwitch = 0, PER = 3.4;
    var A = add(cv, {
      still: 2,
      onMode: function (m, u) { prev = cur; cur = +m; user = !!u; tSwitch = A.t; },
      draw: function (T) {
        if (!user && !REDUCED) {
          var want = Math.floor(T / PER) % 5;
          if (want !== cur) { prev = cur; cur = want; tSwitch = T; WI.setSeg && WI.setSeg('tmat', cur); }
        }
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, p = REDUCED ? 1 : (T - tSwitch);
        var left = 34, u = Math.max(6, Math.floor((w - left - 18) / 32)), cs = u - 2, gridH = 8 * u;
        var top = Math.max(64, Math.round((h - gridH) / 2 - 12)), opsW = 8 * u;
        text(ctx, 'T  (8 \u00d7 32)', left, top - 38, font(13, 700, true), rgb(C.mc));
        text(ctx, L('columns: operation \u00d7 current state \u00b7 rows: next state', '列：操作 \u00d7 当前状态 \u00b7 行：下一个状态'), left, top - 20, font(11, 500), rgb(C.faint));
        ['J', 'K', 'L', 'M'].forEach(function (o, i) {
          ctx.fillStyle = i % 2 ? 'rgba(122,81,149,0.035)' : 'rgba(122,81,149,0.07)';
          ctx.fillRect(left + i * opsW - 1, top - 4, opsW, gridH + 8);
          text(ctx, o, left + i * opsW + opsW / 2, top + gridH + 22, font(12, 700, true), rgb(C.mc), 'center');
        });
        'ABCDEFGH'.split('').forEach(function (s, i) { text(ctx, s, left - 8, top + i * u + cs - 1, font(u < 12 ? 8.5 : 10.5, 600, true), rgb(C.faint), 'right'); });
        for (var c = 0; c < 32; c++) {
          for (var r = 0; r < 8; r++) { ctx.fillStyle = rgb(C.mc, 0.06); rrect(ctx, left + c * u, top + r * u, cs, cs, 2); ctx.fill(); }
          var e = easeIO(clamp((p - c * 0.012) / 0.55)), ra = TABLES[prev][c], rb = TABLES[cur][c];
          var y = top + lerp(ra, rb, e) * u;
          ctx.fillStyle = rgb(C.mc); rrect(ctx, left + c * u, y, cs, cs, 2); ctx.fill();
        }
        var done = p > 0.9;
        var msg = cur === 0 ? L('decoded from the program: 32 / 32 transitions read', '从程序中解码：读出全部 32 条转移')
                            : L('same graph, new T: every pair solved, no search', '计算图不变，换上新的 T：全部答对，无需搜索');
        ctx.globalAlpha = done ? 1 : 0.35;
        text(ctx, (cur === 0 ? '' : '\u2713 ') + msg, left, top + gridH + 52, font(12.5, 650), rgb(cur === 0 ? C.muted : C.mc));
        ctx.globalAlpha = 1;
      }
    });
    byName.tmat = A;
  })();

  /* =====================================================================
     MODELCODE: tokens emitted with the gate closing vs held open.
     ===================================================================== */
  (function () {
    var box = document.querySelector('[data-emit]'); if (!box) return;
    var rows = Array.prototype.slice.call(box.querySelectorAll('.emit-out'));
    var last = rows.map(function () { return -1; }), PER = 5;
    function seq(mode) {
      var s = [{ t: 'A' }, { t: 'J' }, { t: 'K' }, { t: '\u2192', c: 'arr' }, { t: 'G', c: 'g' }];
      if (mode === 'ok') s.push({ t: L('end', '结束'), c: 'end' });
      else { for (var i = 0; i < 9; i++) s.push({ t: 'G', c: 'bad' }); s.push({ t: '\u2026', c: 'bad' }); }
      return s;
    }
    add(box, {
      still: 4.5,
      onLang: function () { last = rows.map(function () { return -1; }); },
      draw: function (T) {
        var lt = REDUCED ? 4.5 : T % PER;
        rows.forEach(function (el, i) {
          var s = seq(el.getAttribute('data-emit-mode'));
          var n = lt < 1.5 ? Math.floor(lt / 0.3) : 5 + Math.floor((lt - 1.5) / 0.22);
          n = Math.min(s.length, n);
          if (n !== last[i]) {
            last[i] = n;
            el.innerHTML = s.slice(0, n).map(function (x) { return '<span class="t ' + (x.c || '') + '">' + x.t + '</span>'; }).join('');
          }
        });
      }
    });
  })();

  /* =====================================================================
     BIOCODE: a procedural tissue tile, patch scan, write at block 23 of 32.
     ===================================================================== */
  (function () {
    var cv = anim('bio'); if (!cv) return;
    var tile = null, tileS = 0, mitoses = [], PER = 9.5;
    function buildTile(S) {
      var off = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
      off.width = off.height = Math.round(S * dpr);
      var c = off.getContext('2d'); c.scale(dpr, dpr);
      var r = rng(2024);
      var g = c.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#F5DCE8'); g.addColorStop(1, '#EDC9DB');
      c.fillStyle = g; c.fillRect(0, 0, S, S);
      for (var i = 0; i < 46; i++) {
        c.strokeStyle = 'rgba(' + (210 + r() * 30 | 0) + ',' + (140 + r() * 40 | 0) + ',' + (175 + r() * 30 | 0) + ',' + (0.25 + r() * 0.25).toFixed(2) + ')';
        c.lineWidth = 1 + r() * 4; c.beginPath();
        var x = r() * S, y = r() * S; c.moveTo(x, y);
        c.bezierCurveTo(x + (r() - 0.5) * S * 0.6, y + (r() - 0.5) * S * 0.6, x + (r() - 0.5) * S * 0.6, y + (r() - 0.5) * S * 0.6, x + (r() - 0.5) * S, y + (r() - 0.5) * S);
        c.stroke();
      }
      for (i = 0; i < 1400; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(190,110,160,.12)'; c.fillRect(r() * S, r() * S, 1.5, 1.5); }
      var nuc = Math.round(S * S / 1500);
      for (i = 0; i < nuc; i++) {
        var nx = r() * S, ny = r() * S, rx = 3.5 + r() * 5, ry = 3 + r() * 3.5, rot = r() * Math.PI;
        c.fillStyle = 'rgba(' + (88 + r() * 30 | 0) + ',' + (58 + r() * 20 | 0) + ',' + (140 + r() * 30 | 0) + ',' + (0.55 + r() * 0.3).toFixed(2) + ')';
        c.beginPath(); c.ellipse(nx, ny, rx, ry, rot, 0, TAU); c.fill();
        c.fillStyle = 'rgba(60,35,110,.35)'; for (var k = 0; k < 3; k++) { c.beginPath(); c.arc(nx + (r() - 0.5) * rx, ny + (r() - 0.5) * ry, 0.9, 0, TAU); c.fill(); }
      }
      mitoses = [];
      var spots = [[0.24, 0.3], [0.7, 0.22], [0.58, 0.66], [0.18, 0.78]];
      spots.forEach(function (p) {
        var mx = p[0] * S, my = p[1] * S, ang = r() * Math.PI, len = 11 + r() * 4;
        c.fillStyle = 'rgba(232,190,214,.9)'; c.beginPath(); c.ellipse(mx, my, len + 5, 9, ang, 0, TAU); c.fill();
        for (var q = 0; q < 26; q++) {
          var t = (r() - 0.5) * 2 * len, s = (r() - 0.5) * 5;
          c.fillStyle = 'rgba(' + (36 + r() * 20 | 0) + ',' + (20 + r() * 12 | 0) + ',' + (78 + r() * 20 | 0) + ',.9)';
          c.beginPath(); c.arc(mx + Math.cos(ang) * t - Math.sin(ang) * s, my + Math.sin(ang) * t + Math.cos(ang) * s, 1.4 + r() * 1.6, 0, TAU); c.fill();
        }
        mitoses.push([p[0], p[1]]);
      });
      return off;
    }
    add(cv, {
      still: 8,
      draw: function (T) {
        var g = fit(cv), ctx = g.ctx, w = g.w, h = g.h, lt = T % PER;
        var narrow = w < 470;
        var S = Math.floor(Math.min(h - 70, w - (narrow ? 150 : 200))), x0 = 22, y0 = 40;
        if (!tile || tileS !== S) { tile = buildTile(S); tileS = S; }
        text(ctx, L('tissue tile, new tumour type', '组织图像，新肿瘤类型'), x0, 26, font(11.5, 650), rgb(C.faint));
        ctx.save(); rrect(ctx, x0, y0, S, S, 12); ctx.clip(); ctx.drawImage(tile, x0, y0, S, S);
        var N = 6, ps = S / N, scan = REDUCED ? 1 : clamp(lt / 3.2), cur = Math.floor(scan * N * N);
        ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1;
        for (var i = 1; i < N; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * ps, y0); ctx.lineTo(x0 + i * ps, y0 + S); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x0, y0 + i * ps); ctx.lineTo(x0 + S, y0 + i * ps); ctx.stroke(); }
        if (scan < 1) {
          var cx = cur % N, cy = Math.floor(cur / N);
          ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x0 + cx * ps, y0 + cy * ps, ps, ps);
          ctx.strokeStyle = rgb(C.bio); ctx.lineWidth = 2; ctx.strokeRect(x0 + cx * ps + 1, y0 + cy * ps + 1, ps - 2, ps - 2);
        }
        ctx.restore();
        mitoses.forEach(function (m) {
          var idx = Math.floor(m[1] * N) * N + Math.floor(m[0] * N);
          if (idx <= cur || scan >= 1) {
            var age = REDUCED ? 1 : clamp((scan * N * N - idx) / 3);
            ctx.strokeStyle = rgb(C.bio, 0.9); ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(x0 + m[0] * S, y0 + m[1] * S, 17 + (1 - ease(age)) * 10, 0, TAU); ctx.stroke();
          }
        });
        text(ctx, L('\u25cb dividing cell (mitosis)', '\u25cb 正在分裂的细胞（有丝分裂）'), x0, y0 + S + 22, font(11.5, 650), rgb(C.bio));
        // model stack
        var sx = x0 + S + (narrow ? 26 : 40), sw = Math.max(28, Math.min(46, w - sx - 104)), sy = y0 + 4, sh = S - 70, bh = sh / 32;
        text(ctx, 'ViT, 32 ' + L('blocks', '块'), sx, 26, font(11.5, 650), rgb(C.faint));
        var wr = REDUCED ? 1 : clamp((lt - 3.4) / 0.9);
        for (var b = 0; b < 32; b++) {
          var yb = sy + (31 - b) * bh, isW = b === 22;
          ctx.fillStyle = isW && wr > 0 ? rgb(mix(C.line, C.bio, ease(wr))) : rgb(C.line);
          rrect(ctx, sx, yb, sw, Math.max(1.5, bh - 1.6), 1.5); ctx.fill();
        }
        var y23 = sy + (31 - 22) * bh;
        if (wr > 0) {
          ctx.strokeStyle = rgb(C.bio, wr); ctx.lineWidth = 1.5; ctx.strokeRect(sx - 3, y23 - 3, sw + 6, bh + 4);
          text(ctx, L('write', '写入'), sx + sw + 8, y23 + bh / 2 - 2, font(11, 700), rgb(C.bio, wr));
          text(ctx, L('block 23', '第 23 块'), sx + sw + 8, y23 + bh / 2 + 11, font(11, 700), rgb(C.bio, wr));
        }
        // arrow from tile to stack
        arrow(ctx, x0 + S + 6, sy + sh - 10, sx - 6, sy + sh - 10, rgb(C.faint), 1.3, 6);
        text(ctx, L('patches', 'patch'), (x0 + S + sx) / 2, sy + sh - 16, font(10, 600), rgb(C.faint), 'center');
        // AUROC readout
        var au = REDUCED ? 1 : ease(clamp((lt - 4.5) / 1.4));
        var val = 0.70 + (0.84 - 0.70) * au, ry = sy + sh + 26;
        text(ctx, 'AUROC', sx, ry, font(11, 650), rgb(C.faint));
        text(ctx, val.toFixed(2), sx, ry + 30, font(28, 750), au > 0.02 ? rgb(C.bio) : rgb(C.text));
        var bw2 = Math.min(140, w - sx - 16);
        ctx.fillStyle = rgb(C.line); rrect(ctx, sx, ry + 40, bw2, 6, 3); ctx.fill();
        ctx.fillStyle = rgb(C.bio); rrect(ctx, sx, ry + 40, bw2 * (val - 0.5) / 0.5, 6, 3); ctx.fill();
      }
    });
  })();
})();
