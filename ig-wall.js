/*
 * Drift Wall: vanilla port of React Bits DriftWall (reactbits.dev/components/drift-wall).
 * MIT + Commons Clause License Condition v1.0, Copyright (c) 2026 David Haz.
 * Permission is granted to use, copy, modify, merge, publish, and distribute the Software as part of an
 * application, website, or product. The above copyright notice and this permission notice shall be included
 * in all copies or substantial portions of the Software. Commons Clause: you may not sell, sublicense, or
 * redistribute the components themselves, whether alone, in a bundle, or as a ported version.
 *
 * 36 Streets additions: each tile gets the menu's hand-drawn pen outline (pencil underdrawing, ink line,
 * partial retrace) boiling through 3 frames, and the wall pauses while it is off screen.
 */
(function (global) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var DEF = {columns: 5, tileWidth: 200, tileHeight: 132, gap: 18, radius: 4, tilt: 16, turn: 0, roll: 0, perspective: 1200,
    depth: 120, speed: 42, direction: 'up', variance: 0.45, parallax: 0.6, pauseOnHover: false, lift: 64, fade: 0.6, dim: 0.55,
    grayscale: false, overlayColor: '#060010', sketch: true, sketchVariants: 6};
  var colFactor = function (i, v) { return 1 + v * ((((i * 0.6180339887 + 0.35) % 1) * 2) - 1); };

  /* ---- pen outline (same recipe as the menu cards' sketchCards) ---- */
  function rnd(seed) { var s = seed >>> 0 || 1; return function () { s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909); return (s >>> 0) / 4294967296; }; }
  function perimeter(w, h, R, step) {
    var pts = [], r = Math.min(R, w / 2, h / 2);
    var segs = [[r, 0, w - r, 0], ['arc', w - r, r, -Math.PI / 2, 0], [w, r, w, h - r], ['arc', w - r, h - r, 0, Math.PI / 2],
      [w - r, h, r, h], ['arc', r, h - r, Math.PI / 2, Math.PI], [0, h - r, 0, r], ['arc', r, r, Math.PI, Math.PI * 1.5]];
    segs.forEach(function (s) {
      var i, n;
      if (s[0] === 'arc') { n = Math.max(3, Math.round(Math.max(r, 2) * 1.6 / step)); for (i = 0; i < n; i++) { var a = s[3] + (s[4] - s[3]) * i / n; pts.push([s[1] + r * Math.cos(a), s[2] + r * Math.sin(a), Math.cos(a), Math.sin(a)]); } }
      else { var L = Math.hypot(s[2] - s[0], s[3] - s[1]), nx = (s[3] - s[1]) / L, ny = -(s[2] - s[0]) / L; n = Math.max(1, Math.round(L / step));
        for (i = 0; i < n; i++) pts.push([s[0] + (s[2] - s[0]) * i / n, s[1] + (s[3] - s[1]) * i / n, -nx, -ny]); }
    });
    return pts;
  }
  function pass(P, rand, amp, cover, startAt) {
    var N = P.length, k = [1, 2, 3, 5].map(function (f) { return [f * (1 + rand() * 3), rand() * 6.28, amp / Math.sqrt(f)]; });
    var len = Math.round(N * cover), s0 = Math.floor(startAt * N), d = '';
    for (var i = 0; i <= len; i++) {
      var p = P[(s0 + i) % N], t = i / N, o = 0;
      k.forEach(function (q) { o += q[2] * Math.sin(t * 6.283 * q[0] + q[1]); });
      o += (1 - Math.min(1, i / 6, (len - i) / 6)) * 1.6;
      d += (i ? 'L' : 'M') + (p[0] + p[2] * o).toFixed(1) + ' ' + (p[1] + p[3] * o).toFixed(1);
    }
    return d;
  }
  function outlines(w, h, R, count) {   // a few pre-drawn variants, shared by every tile (all tiles are one size)
    var out = [], P = perimeter(w, h, R, 5);
    for (var v = 0; v < count; v++) {
      var base = 7919 * (v + 1), pr = rnd(base * 7 + 3), amp = 0.9 + pr() * 0.45, pStart = pr(), pAmp = 1.6 + pr() * 0.8, html = '';
      for (var f = 0; f < 3; f++) {
        var rand = rnd(base + f * 977);
        html += '<g><path d="' + pass(P, rand, amp, 1.03, rand()) + '"/><path class="p" d="' + pass(P, rand, pAmp, 1.06, pStart) +
          '"/><path class="b" d="' + pass(P, rand, amp * 1.5, 0.3 + rand() * 0.3, rand()) + '"/></g>';
      }
      out.push(html);
    }
    return out;
  }

  function DriftWall(root, items, opts) {
    var o = Object.assign({}, DEF, opts || {});
    var reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
    root.classList.add('drift-wall');
    root.setAttribute('role', 'group');
    if (!root.hasAttribute('aria-label')) root.setAttribute('aria-label', 'Drifting wall of posts');
    var set = function (k, v) { root.style.setProperty(k, v); };
    set('--dw-tile-w', o.tileWidth + 'px'); set('--dw-tile-h', o.tileHeight + 'px'); set('--dw-gap', o.gap + 'px');
    set('--dw-radius', o.radius + 'px'); set('--dw-perspective', o.perspective + 'px'); set('--dw-lift', o.lift + 'px');
    set('--dw-dim', o.dim); set('--dw-gray', o.grayscale ? 1 : 0); set('--dw-overlay', o.overlayColor);
    set('--dw-edge', Math.max(0, (1 - o.fade) * 100) + '%');

    var plane = document.createElement('div'); plane.className = 'drift-wall__plane'; root.appendChild(plane);
    var cols = [], tracks = [], meta = [], offsets = [], vel = [], base = [];
    for (var c = 0; c < o.columns; c++) cols.push([]);
    items.forEach(function (it, i) { cols[i % o.columns].push(it); });
    cols = cols.map(function (col) { return col.length ? col : items.slice(0, 1); });
    var pad = 6, SK = o.sketch ? outlines(o.tileWidth + pad, o.tileHeight + pad, o.radius + 3, o.sketchVariants) : null;

    function tile(it, c, n) {
      var a = document.createElement(it.href ? 'a' : 'div');
      a.className = 'drift-wall__tile'; a.dataset.col = c;
      if (it.href) { a.href = it.href; a.target = '_blank'; a.rel = 'noreferrer noopener'; }
      else { a.tabIndex = 0; a.setAttribute('role', 'button'); }
      a.setAttribute('aria-label', it.title || 'Post');
      var card = '<span class="dw-card"><span class="drift-wall__inner"><img src="' + it.image + '" alt="" loading="lazy" decoding="async" draggable="false">' +
        '<span class="drift-wall__overlay" aria-hidden="true"></span></span>';
      if (SK) card += '<svg class="dw-sk" aria-hidden="true" viewBox="' + (-pad / 2 - 3) + ' ' + (-pad / 2 - 3) + ' ' + (o.tileWidth + pad + 6) + ' ' + (o.tileHeight + pad + 6) + '">' + SK[n % SK.length] + '</svg>';
      a.innerHTML = card + '</span>';
      return a;
    }
    function build() {
      var H = root.clientHeight || 600, unit = o.tileHeight + o.gap;
      plane.textContent = ''; tracks = []; meta = [];
      cols.forEach(function (col, c) {
        var copyH = Math.max(unit, col.length * unit), copies = Math.max(2, Math.ceil(H * 1.6 / copyH) + 1);
        meta.push({copyH: copyH, copies: copies});
        var cel = document.createElement('div'); cel.className = 'drift-wall__col';
        var tr = document.createElement('div'); tr.className = 'drift-wall__track';
        for (var k = 0; k < copies; k++) col.forEach(function (it, j) {
          var t = tile(it, c, c * 3 + j * 5 + k);
          if (k) { t.tabIndex = -1; t.setAttribute('aria-hidden', 'true'); }   // only the first copy is in the tab order
          tr.appendChild(t);
        });
        cel.appendChild(tr); plane.appendChild(cel); tracks.push(tr);
        if (offsets[c] == null) offsets[c] = copyH * ((c * 0.37) % 1);
        vel[c] = vel[c] || 0;
        base[c] = o.speed * colFactor(c, o.variance) * (o.direction === 'up' ? 1 : -1) * (c % 2 === 0 ? 1 : -1);
      });
    }
    build();
    var lastH = root.clientHeight;
    new ResizeObserver(function () { if (Math.abs(root.clientHeight - lastH) > 40) { lastH = root.clientHeight; build(); } }).observe(root);

    var hoverCol = -1, active = null, wallHover = false, ptr = {x: 0, y: 0}, damp = {x: 0, y: 0}, last = null, raf = 0, onScreen = false;
    function setActive(t) {
      if (t === active) return;
      if (active) active.classList.remove('is-active');
      active = t; hoverCol = t ? +t.dataset.col : -1;
      if (t) t.classList.add('is-active');
    }
    function frame(ts) {
      raf = 0;
      if (last === null) last = ts;
      var dt = Math.min(0.05, Math.max(0, ts - last) / 1000); last = ts;
      var reduce = reduceMQ.matches, mt = o.parallax * 8, e = 1 - Math.exp(-dt / 0.12);
      damp.x += (ptr.x * mt - damp.x) * e; damp.y += (-ptr.y * mt - damp.y) * e;
      plane.style.transform = 'translate(-50%, -50%) scale(1.18) rotateX(' + (o.tilt + damp.y) + 'deg) rotateY(' + (o.turn + damp.x) +
        'deg) rotateZ(' + o.roll + 'deg) translateZ(' + (-o.depth) + 'px)';
      for (var c = 0; c < tracks.length; c++) {
        var m = meta[c];
        if (!reduce) {
          var target = base[c] * ((wallHover && o.pauseOnHover) || hoverCol === c ? 0 : 1);
          vel[c] += (target - vel[c]) * (1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28)));
          offsets[c] = (((offsets[c] + vel[c] * dt) % m.copyH) + m.copyH) % m.copyH;
        }
        tracks[c].style.transform = 'translate3d(0, ' + (-offsets[c]) + 'px, 0)';
      }
      if (onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf && onScreen) { last = null; raf = requestAnimationFrame(frame); } }
    new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; root.classList.toggle('dw-off', !onScreen); wake(); }).observe(root);
    document.addEventListener('visibilitychange', wake);
    if (reduceMQ.matches) root.classList.add('drift-wall--reduced');
    reduceMQ.addEventListener('change', function (m) { root.classList.toggle('drift-wall--reduced', m.matches); });

    root.addEventListener('pointermove', function (e) {
      var r = root.getBoundingClientRect();
      if (o.parallax > 0 && !reduceMQ.matches && e.pointerType !== 'touch') ptr = {x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5};
      var hit = document.elementFromPoint(e.clientX, e.clientY), t = hit && hit.closest ? hit.closest('.drift-wall__tile') : null;
      if (t && root.contains(t)) setActive(t);
    });
    root.addEventListener('pointerenter', function () { wallHover = true; });
    root.addEventListener('pointerleave', function () { wallHover = false; ptr = {x: 0, y: 0}; setActive(null); });
    root.addEventListener('focusin', function (e) { var t = e.target.closest('.drift-wall__tile'); if (t) setActive(t); });
    root.addEventListener('focusout', function () { setActive(null); });
    return {rebuild: build};
  }
  global.DriftWall = DriftWall;
})(window);
