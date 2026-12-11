/*
 * Carousel: vanilla port of React Bits Carousel (reactbits.dev/components/carousel).
 * MIT + Commons Clause License Condition v1.0, Copyright (c) 2026 David Haz.
 * Permission is granted to use, copy, modify, merge, publish, and distribute the Software as part of an
 * application, website, or product. The above copyright notice and this permission notice shall be included
 * in all copies or substantial portions of the Software. Commons Clause: you may not sell, sublicense, or
 * redistribute the components themselves, whether alone, in a bundle, or as a ported version.
 * Same spring (150/24), poses, drag/flick, wheel, keys, autoplay bars and edge mask as the original.
 * Effects ported: tilt, slide, scale, fade (cube left out). Arrows use inline SVG instead of Hugeicons.
 */
(function (global) {
  'use strict';
  var THEMES = {
    dark: {'--carousel-frame': 'rgba(38, 35, 46, 0.66)', '--carousel-frame-edge': 'rgba(255, 255, 255, 0.08)', '--carousel-frame-highlight': 'rgba(255, 255, 255, 0.07)',
      '--carousel-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -8px rgba(0, 0, 0, 0.5)', '--carousel-tile': 'linear-gradient(180deg, #3a3644 0%, #27242f 100%)',
      '--carousel-tile-edge': 'rgba(255, 255, 255, 0.07)', '--carousel-tile-highlight': 'rgba(255, 255, 255, 0.12)', '--carousel-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.7)',
      '--carousel-ink': '#f4f4f5', '--carousel-muted': 'rgba(244, 244, 245, 0.6)', '--carousel-faint': 'rgba(255, 255, 255, 0.22)', '--carousel-soft': 'rgba(255, 255, 255, 0.42)',
      '--carousel-badge': 'rgba(255, 255, 255, 0.08)', '--carousel-hover': 'brightness(1.12)', '--carousel-press': 'brightness(0.8)'},
    light: {'--carousel-frame': 'rgba(240, 240, 243, 0.8)', '--carousel-frame-edge': 'rgba(24, 24, 27, 0.07)', '--carousel-frame-highlight': 'rgba(255, 255, 255, 0.95)',
      '--carousel-frame-shadow': '0 22px 44px -22px rgba(24, 24, 27, 0.3), 0 6px 16px -10px rgba(24, 24, 27, 0.16)', '--carousel-tile': 'linear-gradient(180deg, #ffffff 0%, #f6f6f8 100%)',
      '--carousel-tile-edge': 'rgba(24, 24, 27, 0.08)', '--carousel-tile-highlight': 'rgba(255, 255, 255, 1)', '--carousel-tile-shadow': '0 4px 10px -5px rgba(24, 24, 27, 0.25)',
      '--carousel-ink': '#27272a', '--carousel-muted': 'rgba(39, 39, 42, 0.6)', '--carousel-faint': 'rgba(24, 24, 27, 0.16)', '--carousel-soft': 'rgba(24, 24, 27, 0.34)',
      '--carousel-badge': 'rgba(24, 24, 27, 0.05)', '--carousel-hover': 'brightness(0.97)', '--carousel-press': 'brightness(0.92)'}
  };
  var K = 150, D = 24;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var wrap = function (v, n) { return ((v % n) + n) % n; };
  var nearest = function (o, n) { return wrap(o + n / 2, n) - n / 2; };
  var ss = function (t) { return t * t * t * (t * (t * 6 - 15) + 10); };
  function edgeMask(size) {
    var st = [0, .15, .3, .45, .6, .75, .9, 1].map(function (t) { return [ss(t).toFixed(3), (t * size).toFixed(1)]; });
    var l = st.map(function (s) { return 'rgba(0, 0, 0, ' + s[0] + ') ' + s[1] + 'px'; });
    var r = st.slice().reverse().map(function (s) { return 'rgba(0, 0, 0, ' + s[0] + ') calc(100% - ' + s[1] + 'px)'; });
    return 'linear-gradient(to right, ' + l.concat(r).join(', ') + ')';
  }
  var band = function (v, max) { if (v < 0) return -0.3 * (1 - Math.exp(v / 0.55)); if (v > max) return max + 0.3 * (1 - Math.exp((max - v) / 0.55)); return v; };
  function pose(i, p, s) {
    var off = s.loop ? nearest(i - p, s.count) : i - p, dist = Math.abs(off), near = Math.min(dist, 1);
    var r = {transform: 'none', opacity: 1, visible: true, layer: 10 - Math.min(9, Math.round(dist * 2)), focus: 1};
    if (s.mode === 'fade') { var h = Math.min(1, near * 2); r.visible = dist < 1; r.opacity = 1 - near * near * (3 - 2 * near); r.transform = 'scale(' + (1 - 0.04 * near) + ')'; r.focus = 1 - h * h * (3 - 2 * h); return r; }
    var x = off * s.span;
    r.visible = x > -(s.inset + s.cardWidth + 2) && x < s.width + s.bleed * 2 - s.inset + 2;
    r.focus = 1 - near * near * (3 - 2 * near);
    if (s.mode === 'tilt') { r.visible = r.visible && dist < 1; r.transform = 'translate3d(' + x + 'px, 0, 0) rotateY(' + (-clamp(off, -1, 1) * 90) + 'deg)'; }
    else if (s.mode === 'scale') { x -= Math.sign(off) * near * s.cardWidth * 0.06; r.transform = 'translate3d(' + x + 'px, 0, 0) scale(' + (1 - 0.12 * near) + ')'; r.opacity = 1 - 0.5 * near; }
    else r.transform = 'translate3d(' + x + 'px, 0, 0)';
    return r;
  }
  var CHEV = function (flip) { return '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (flip ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6') + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };

  function Carousel(host, items, opts) {
    var o = Object.assign({baseWidth: 300, aspectRatio: 1.25, peek: 0, gap: 16, radius: 12, effect: 'tilt', indicator: 'dots', arrows: false, autoplay: false,
      autoplayDelay: 3000, pauseOnHover: false, loop: false, draggable: true, initialIndex: 0, theme: 'dark', label: 'Carousel', onChange: null}, opts || {});
    var count = items.length, mode = ['tilt', 'slide', 'scale', 'fade'].indexOf(o.effect) >= 0 ? o.effect : 'tilt', stacked = mode === 'fade';
    var ratio = clamp(o.aspectRatio, 0.3, 4), active = clamp(Math.round(o.initialIndex), 0, Math.max(0, count - 1));
    var root = document.createElement('div');
    root.className = 'carousel-container';
    var th = THEMES[o.theme] || THEMES.dark; for (var k in th) root.style.setProperty(k, th[k]);
    root.style.setProperty('--carousel-radius', Math.max(0, o.radius) + 'px');
    root.style.width = '100%'; root.style.maxWidth = o.baseWidth + 'px';
    root.setAttribute('role', 'region'); root.setAttribute('aria-roledescription', 'carousel'); root.setAttribute('aria-label', o.label); root.tabIndex = 0;
    var stage = document.createElement('div'); stage.className = 'carousel-stage';
    var vp = document.createElement('div'); vp.className = 'carousel-viewport';
    var drag0 = o.draggable && count > 1; if (drag0) vp.dataset.draggable = 'true';
    vp.setAttribute('aria-live', o.autoplay && count > 1 ? 'off' : 'polite');
    var slides = items.map(function (it, i) {
      var sl = document.createElement('div'); sl.className = 'carousel-slide';
      sl.setAttribute('role', 'group'); sl.setAttribute('aria-roledescription', 'slide'); sl.setAttribute('aria-label', (i + 1) + ' of ' + count);
      var text = it.title || it.description;
      sl.innerHTML = '<div class="carousel-card' + (it.image ? ' has-image' : '') + '">' +
        (it.image ? '<img class="carousel-image" src="' + esc(it.image) + '" alt="' + esc(it.alt || '') + '" draggable="false" decoding="async" loading="lazy">' : '') +
        (it.image && text ? '<span class="carousel-scrim"></span>' : '') + (it.html || '') +
        (text ? '<div class="carousel-text">' + (it.title ? '<div class="carousel-title">' + esc(it.title) + '</div>' : '') +
          (it.description ? '<p class="carousel-description">' + esc(it.description) + '</p>' : '') + '</div>' : '') +
        '<span class="carousel-card-rim"></span></div>';
      sl.addEventListener('click', function () { if (i !== active) goTo(i); });
      vp.appendChild(sl); return sl;
    });
    stage.appendChild(vp); root.appendChild(stage);
    var fills = [], bars = [], prev, next, ctr = null;
    if (count > 1 && (o.indicator !== 'none' || o.arrows)) {
      ctr = document.createElement('div'); ctr.className = 'carousel-controls';
      if (o.arrows) { prev = document.createElement('button'); prev.type = 'button'; prev.className = 'carousel-arrow'; prev.setAttribute('aria-label', 'Previous slide'); prev.innerHTML = CHEV(true); prev.onclick = function () { step(-1); }; ctr.appendChild(prev); }
      if (o.indicator === 'bars' || o.indicator === 'dots') {
        var box = document.createElement('div'); box.className = o.indicator === 'bars' ? 'carousel-bars' : 'carousel-dots';
        items.forEach(function (_, i) {
          var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
          if (o.indicator === 'bars') { b.className = 'carousel-bar'; b.innerHTML = '<span class="carousel-bar-track"><span class="carousel-bar-fill"></span></span>'; fills.push(b.querySelector('.carousel-bar-fill')); }
          else { b.className = 'carousel-dot'; b.innerHTML = '<span class="carousel-dot-mark"></span>'; }
          b.onclick = function () { goTo(i); }; bars.push(b); box.appendChild(b);
        });
        ctr.appendChild(box);
      }
      if (o.arrows) { next = document.createElement('button'); next.type = 'button'; next.className = 'carousel-arrow'; next.setAttribute('aria-label', 'Next slide'); next.innerHTML = CHEV(false); next.onclick = function () { step(1); }; ctr.appendChild(next); }
      root.appendChild(ctr);
    }
    host.appendChild(root);

    var S = {};
    function layout() {
      var width = Math.max(1, Math.round(stage.getBoundingClientRect().width || o.baseWidth));
      var side = stacked ? 0 : clamp(o.peek, 0, width * 0.2), slot = Math.max(40, width - side * 2);
      var cw = slot, chh = slot / ratio, clipped = !stacked, bleed = clipped ? Math.round(Math.min(48, cw * 0.12)) : 0, inset = bleed + (width - cw) / 2;
      S = {count: count, mode: mode, width: width, bleed: bleed, inset: inset, cardWidth: cw, span: cw + Math.max(0, o.gap), loop: o.loop && count > 1,
        autoplay: o.autoplay && count > 1, delay: Math.max(600, o.autoplayDelay), draggable: drag0, bars: o.indicator === 'bars'};
      root.style.setProperty('--carousel-scale', clamp(cw / 300, 0.86, 1));
      vp.style.height = chh + 'px'; vp.style.marginInline = bleed ? -bleed + 'px' : '';
      vp.style.perspective = mode === 'tilt' ? '1000px' : ''; vp.style.overflowX = clipped ? 'clip' : 'visible';
      var m = clipped ? edgeMask(inset) : ''; vp.style.maskImage = m; vp.style.webkitMaskImage = m;
      slides.forEach(function (sl) { sl.style.left = inset + 'px'; sl.style.width = cw + 'px'; sl.style.height = chh + 'px'; });
      if (ctr) ctr.style.width = cw + 'px';
    }

    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var st = {p: active, v: 0, target: active, shown: -1, elapsed: 0, hovered: false, focused: false, visible: true, drag: null, wheeling: false, wt: 0, suppress: false, last: 0};
    var raf = 0;
    var unit = function () { return stacked ? S.cardWidth : S.span; };
    var limit = function (v) { return S.loop ? v : clamp(v, 0, S.count - 1); };
    function apply() {
      for (var i = 0; i < count; i++) {
        var n = pose(i, st.p, S), sl = slides[i];
        sl.style.transform = n.transform; sl.style.opacity = n.opacity; sl.style.visibility = n.visible ? 'visible' : 'hidden';
        sl.style.zIndex = n.layer; sl.style.setProperty('--carousel-focus', n.focus);
      }
      if (!S.bars) return;
      var pr = S.autoplay ? clamp(st.elapsed / S.delay, 0, 1) : 1;
      fills.forEach(function (f, i) { f.style.transform = 'scaleX(' + (i < st.shown ? 1 : i === st.shown ? pr : 0) + ')'; });
    }
    function announce() {
      if (!count) return;
      var idx = S.loop ? wrap(Math.round(st.target), count) : clamp(Math.round(st.target), 0, count - 1);
      if (idx === st.shown) return;
      st.shown = active = idx;
      slides.forEach(function (sl, i) { if (i === idx) sl.dataset.current = 'true'; else delete sl.dataset.current; });
      bars.forEach(function (b, i) { if (i === idx) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); b.classList.toggle('is-active', i === idx); });
      if (prev) prev.disabled = !S.loop && idx === 0;
      if (next) next.disabled = !S.loop && idx === count - 1;
      if (o.onChange) o.onChange(idx);
    }
    var paused = function () { return (o.pauseOnHover && st.hovered) || st.focused || !!st.drag || st.wheeling || !st.visible || document.hidden; };
    function tick(now) {
      raf = 0;
      var dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 1 / 60; st.last = now;
      var busy = false;
      if (!(st.drag && st.drag.moved) && !st.wheeling) {
        if (reduce) { st.p = st.target; st.v = 0; }
        else {
          var n = Math.ceil(dt * 240), h = dt / n;
          for (var k = 0; k < n; k++) { st.v += (K * (st.target - st.p) - D * st.v) * h; st.p += st.v * h; }
          if (Math.abs(st.target - st.p) < 0.0004 && Math.abs(st.v) < 0.004) { st.p = st.target; st.v = 0; } else busy = true;
        }
        if (!busy && S.loop && count) { st.target = wrap(Math.round(st.target), count); st.p = st.target; }
      }
      if (S.autoplay && !paused()) { st.elapsed += dt * 1000; if (st.elapsed >= S.delay) step(1, true); busy = true; }
      apply();
      if (busy) raf = requestAnimationFrame(tick); else st.last = 0;
    }
    var wake = function () { if (!raf) raf = requestAnimationFrame(tick); };
    function moveTo(t) { st.target = t; st.elapsed = 0; announce(); apply(); wake(); }
    function step(dir, auto) {
      if (count < 2) return;
      var n = Math.round(st.target) + dir;
      if (!S.loop) { if (auto && n > count - 1) n = 0; n = clamp(n, 0, count - 1); }
      moveTo(n);
    }
    function goTo(i) {
      var g = clamp(Math.round(i), 0, count - 1), cur = Math.round(st.target);
      moveTo(S.loop ? cur + nearest(g - wrap(cur, count), count) : g);
    }
    vp.addEventListener('pointerdown', function (e) {
      if (!S.draggable || (e.pointerType === 'mouse' && e.button !== 0)) return;
      st.drag = {id: e.pointerId, x: e.clientX, y: e.clientY, p: st.p, from: 0, moved: false, samples: []};
    });
    vp.addEventListener('pointermove', function (e) {
      var d = st.drag; if (!d || e.pointerId !== d.id) return;
      if (!d.moved) {
        var dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { st.drag = null; return; }
        d.moved = true; d.x = e.clientX; d.p = st.p; d.from = Math.round(st.target);
        try { vp.setPointerCapture(e.pointerId); } catch (_) {}
        vp.dataset.dragging = 'true';
      }
      var raw = d.p - (e.clientX - d.x) / unit();
      st.p = S.loop ? raw : band(raw, count - 1); st.v = 0; st.target = Math.round(limit(st.p));
      d.samples.push([e.timeStamp, e.clientX]); if (d.samples.length > 8) d.samples.shift();
      announce(); apply();
    });
    function up(e) {
      var d = st.drag; if (!d || e.pointerId !== d.id) return;
      st.drag = null; delete vp.dataset.dragging;
      if (!d.moved) { wake(); return; }
      st.suppress = true; setTimeout(function () { st.suppress = false; }, 0);
      var smp = d.samples.find(function (q) { return e.timeStamp - q[0] < 90; }) || [e.timeStamp, e.clientX];
      var el = Math.max(16, e.timeStamp - smp[0]), vel = clamp(((smp[1] - e.clientX) / el) * (1000 / unit()), -12, 12), tr = st.p - d.from;
      var t = Math.round(st.p + vel * 0.2);
      if (t === d.from) { if (Math.abs(vel) > 0.8) t += Math.sign(vel); else if (Math.abs(tr) > 0.18) t += Math.sign(tr); }
      if (!S.loop) t = clamp(t, 0, count - 1);
      st.v = (S.loop || (st.p >= 0 && st.p <= count - 1)) ? vel : 0;
      moveTo(t);
    }
    vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
    vp.addEventListener('click', function (e) { if (!st.suppress) return; e.preventDefault(); e.stopPropagation(); st.suppress = false; }, true);
    vp.addEventListener('wheel', function (e) {
      if (!S.draggable || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      var raw = st.p + e.deltaX / unit();
      st.p = S.loop ? raw : clamp(raw, -0.15, count - 0.85); st.v = 0; st.wheeling = true; st.target = Math.round(limit(st.p));
      announce(); apply(); clearTimeout(st.wt);
      st.wt = setTimeout(function () { st.wheeling = false; moveTo(Math.round(limit(st.p))); }, 120);
    }, {passive: false});
    root.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      var f = {ArrowRight: function () { step(1); }, ArrowLeft: function () { step(-1); }, Home: function () { goTo(0); }, End: function () { goTo(count - 1); }}[e.key];
      if (!f) return; e.preventDefault(); f();
    });
    root.addEventListener('mouseenter', function () { st.hovered = true; });
    root.addEventListener('mouseleave', function () { st.hovered = false; wake(); });
    root.addEventListener('focusin', function () { try { st.focused = root.matches(':focus-visible') || !!root.querySelector(':focus-visible'); } catch (_) { st.focused = false; } });
    root.addEventListener('focusout', function (e) { if (root.contains(e.relatedTarget)) return; st.focused = false; wake(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { st.last = 0; wake(); } });
    new ResizeObserver(function () { layout(); apply(); }).observe(stage);
    new IntersectionObserver(function (es) { st.visible = es.some(function (x) { return x.isIntersecting; }); if (st.visible) wake(); }).observe(root);
    layout(); announce(); apply(); wake();
    return {goTo: goTo, step: step, root: root};
  }
  global.Carousel = Carousel;
})(window);
