/*
 * RubberSegment: plain-JS port of React Bits "Rubber Segment"
 * (reactbits.dev, Micro/RubberSegment), without React or Motion.
 * Same behaviour: the thumb stretches toward the new slot, its leading edge
 * springs in, its trailing edge squashes and relaxes; the thumb can be dragged
 * and flicked, with rubber-banding at the ends.
 * Added for 36 Streets: optional cinematic motion blur. Moves are drawn on a
 * 24 fps clock with a 180-degree shutter (several thumb copies averaged over
 * the shutter interval), matching the hero. Drags draw live, blurred the same way.
 *
 * Original: Copyright (c) 2026 David Haz, MIT + Commons Clause License Condition v1.0.
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software. You may use this Software,
 * including for any commercial purpose, so long as you do not sell, sublicense,
 * or redistribute the components themselves, whether alone, in a bundle, or as
 * a ported version. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
 */
(function (global) {
  'use strict';
  var EASE_OUT = [0.23, 1, 0.32, 1];
  var SPRING_UI = { duration: 0.3, bounce: 0 };
  var SPRING_MOMENTUM = { duration: 0.4, bounce: 0.2 };
  var SPRING_RELAX = { duration: 0.16, bounce: 0 };
  var DILATE = 0.19, HANDOFF = 0.15, FLICK = 110, MAX_VELOCITY = 2000, DEADZONE = 4, SLOP = 10, RUBBER = 0.55;
  var SIZES = {
    sm: { height: 28, font: 12, pad: 10, min: 36 },
    md: { height: 36, font: 13, pad: 14, min: 44 },
    lg: { height: 44, font: 14, pad: 18, min: 48 }
  };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var rubber = function (over, dim) { return (over * dim * RUBBER) / (dim + RUBBER * Math.abs(over)); };
  var project = function (v, glide) { var d = 1 - 0.1 * Math.pow(0.05, glide / 100); return ((v / 1000) * d) / (1 - d); };
  var velocityOf = function (hist, now) {
    var recent = hist.filter(function (h) { return now - h[0] <= 100; });
    if (recent.length < 2) return 0;
    var a = recent[0], b = recent[recent.length - 1];
    return b[0] - a[0] >= 8 ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0;
  };
  var nearestSlot = function (slots, x) {
    var best = 0;
    for (var i = 1; i < slots.length; i++) {
      if (Math.abs((slots[i].l + slots[i].r) / 2 - x) < Math.abs((slots[best].l + slots[best].r) / 2 - x)) best = i;
    }
    return best;
  };
  function bezier(p1x, p1y, p2x, p2y) {
    var cx = 3 * p1x, bx = 3 * (p2x - p1x) - cx, ax = 1 - cx - bx;
    var cy = 3 * p1y, by = 3 * (p2y - p1y) - cy, ay = 1 - cy - by;
    var sx = function (t) { return ((ax * t + bx) * t + cx) * t; };
    var sy = function (t) { return ((ay * t + by) * t + cy) * t; };
    var dx = function (t) { return (3 * ax * t + 2 * bx) * t + cx; };
    return function (x) {
      var t = x;
      for (var i = 0; i < 8; i++) { var e = sx(t) - x; if (Math.abs(e) < 1e-5) break; var d = dx(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
      return sy(clamp(t, 0, 1));
    };
  }
  var easeOut = bezier.apply(null, EASE_OUT);

  /* A tiny stand-in for Motion's motion values: spring (duration + bounce) or tween. */
  function Value(v) { this.v = v; this.vel = 0; this.anim = null; }
  Value.prototype.jump = function (v) { this.v = v; this.vel = 0; this.anim = null; };
  Value.prototype.stop = function () { this.anim = null; };
  Value.prototype.spring = function (to, o, done) {
    var w = (2 * Math.PI) / Math.max(0.05, o.duration), z = 1 - (o.bounce || 0);
    if (o.velocity != null) this.vel = o.velocity;
    this.anim = { kind: 'spring', to: to, k: w * w, c: 2 * z * w, done: done };
  };
  Value.prototype.tween = function (to, dur, done) {
    this.anim = { kind: 'tween', from: this.v, to: to, t: 0, dur: Math.max(0.001, dur), done: done };
  };
  Value.prototype.step = function (dt) {
    var a = this.anim; if (!a) return false;
    if (a.kind === 'tween') {
      a.t += dt; var p = Math.min(1, a.t / a.dur), prev = this.v;
      this.v = a.from + (a.to - a.from) * easeOut(p);
      this.vel = (this.v - prev) / dt;
      if (p >= 1) { this.anim = null; this.vel = 0; a.done && a.done(); }
      return true;
    }
    var acc = a.k * (a.to - this.v) - a.c * this.vel;
    this.vel += acc * dt; this.v += this.vel * dt;
    if (Math.abs(a.to - this.v) < 0.05 && Math.abs(this.vel) < 2) { this.v = a.to; this.vel = 0; this.anim = null; a.done && a.done(); }
    return true;
  };

  function RubberSegment(root, opts) {
    var o = this.o = Object.assign({
      items: [], value: null, onChange: null,
      trackColor: '#27272a', thumbColor: '#fafafa', textColor: '#fafafa', activeTextColor: '#18181b',
      size: 'md', height: null, font: null, pad: null, min: null,
      radius: 10, inset: 3, equalSlots: true, stretch: 100, squash: 3, speed: 1, glide: 75, draggable: true,
      motionBlur: true, fps: 24, shutter: 180, samples: 6,
      ariaLabel: 'Segmented control'
    }, opts || {});
    var self = this;
    this.root = root;
    this.list = o.items.map(function (it) { return typeof it === 'string' ? { value: it, label: it } : it; });
    this.index = Math.max(0, this.list.findIndex(function (it) { return it.value === o.value; }));
    this.L = new Value(0); this.R = new Value(0); this.W = 0;
    this.gen = 0; this.handoff = 0; this.drag = null; this.raf = 0; this.last = 0;
    this.hist = []; this.shown = -1;
    this.reduce = global.matchMedia('(prefers-reduced-motion: reduce)');

    var p = SIZES[o.size] || SIZES.md;
    var thumbRadius = Math.max(0, o.radius - o.inset);
    root.classList.add('rubber-segment');
    root.setAttribute('role', 'radiogroup');
    root.setAttribute('aria-label', o.ariaLabel);
    if (o.equalSlots) root.setAttribute('data-equal', '');
    if (o.draggable) root.setAttribute('data-draggable', '');
    var css = {
      '--rs-track': o.trackColor, '--rs-thumb': o.thumbColor, '--rs-ink': o.textColor, '--rs-ink-active': o.activeTextColor,
      '--rs-radius': o.radius + 'px', '--rs-inset': o.inset + 'px', '--rs-thumb-radius': thumbRadius + 'px',
      '--rs-h': (o.height || p.height) + 'px', '--rs-font': (o.font || p.font) + 'px', '--rs-pad': (o.pad != null ? o.pad : p.pad) + 'px', '--rs-min': (o.min || p.min) + 'px'
    };
    for (var k in css) root.style.setProperty(k, css[k]);
    this.thumbRadius = thumbRadius;

    this.items = this.list.map(function (it, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'rubber-segment__item'; b.setAttribute('role', 'radio');
      b.textContent = it.label;
      b.addEventListener('pointerdown', function (e) { self.down(e, i); });
      b.addEventListener('keydown', function (e) { self.key(e); });
      return b;
    });
    var n = o.motionBlur ? Math.max(1, o.samples) : 1;
    this.thumbs = [];
    for (var s = 0; s < n; s++) {
      var t = document.createElement('div');
      t.className = 'rubber-segment__thumb'; t.setAttribute('aria-hidden', 'true');
      t.style.opacity = String(1 / (s + 1));
      if (s) t.style.visibility = 'hidden';
      this.list.forEach(function (it) {
        var c = document.createElement('span'); c.className = 'rubber-segment__item rubber-segment__copy'; c.textContent = it.label; t.appendChild(c);
      });
      this.thumbs.push(t);
    }
    root.replaceChildren.apply(root, this.items.concat(this.thumbs));
    this.sync();

    root.addEventListener('pointermove', function (e) { self.move(e); });
    root.addEventListener('pointerup', function (e) { self.up(e); });
    root.addEventListener('pointercancel', function (e) { self.cancel(e); });
    root.addEventListener('lostpointercapture', function (e) { self.cancel(e); });
    this.measure = this.measure.bind(this);
    new ResizeObserver(this.measure).observe(root);
    if (document.fonts) document.fonts.ready.then(this.measure);
    this.measure();
  }

  var P = RubberSegment.prototype;
  P.t = function (s) { return s / this.o.speed; };

  P.sync = function () {
    var self = this;
    this.items.forEach(function (b, i) {
      b.setAttribute('aria-checked', String(i === self.index));
      b.tabIndex = i === self.index ? 0 : -1;
    });
  };

  P.measure = function () {
    var rect = this.root.getBoundingClientRect(), ins = this.o.inset;
    this.box = rect;
    this.slots = this.items.map(function (el) {
      var r = el.getBoundingClientRect();
      return { l: r.left - rect.left - ins, r: r.right - rect.left - ins };
    });
    this.W = rect.width - ins * 2;
    this.jumpTo(this.index);
  };

  P.jumpTo = function (i) {
    var s = this.slots && this.slots[i]; if (!s) return;
    clearTimeout(this.handoff); this.gen++;
    this.L.jump(s.l); this.R.jump(s.r);
    this.hist = []; this.paint(performance.now(), true);
  };

  /* ---- drawing: clip each thumb copy to the edges at its shutter sample ---- */
  P.record = function (now) {
    this.hist.push([now, this.L.v, this.R.v]);
    var cut = now - 250; while (this.hist.length > 2 && this.hist[0][0] < cut) this.hist.shift();
  };
  P.at = function (time) {
    var h = this.hist;
    if (!h.length || time >= h[h.length - 1][0]) return [this.L.v, this.R.v];
    if (time <= h[0][0]) return [h[0][1], h[0][2]];
    for (var i = h.length - 1; i > 0; i--) {
      if (h[i - 1][0] <= time) {
        var a = h[i - 1], b = h[i], u = (time - a[0]) / Math.max(1e-6, b[0] - a[0]);
        return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      }
    }
    return [this.L.v, this.R.v];
  };
  P.clip = function (el, l, r) {
    el.style.clipPath = 'inset(0 ' + Math.max(0, this.W - r).toFixed(2) + 'px 0 ' + Math.max(0, l).toFixed(2) + 'px round ' + this.thumbRadius + 'px)';
  };
  P.paint = function (now, still) {
    var n = this.thumbs.length;
    var blur = this.o.motionBlur && !this.reduce.matches && !still && n > 1;
    if (!blur) {
      this.clip(this.thumbs[0], this.L.v, this.R.v);
      for (var i = 1; i < n; i++) this.thumbs[i].style.visibility = 'hidden';
      return;
    }
    var exposure = (this.o.shutter / 360) * (1000 / this.o.fps);
    for (var s = 0; s < n; s++) {
      var e = this.at(now - exposure * (s / (n - 1)));
      this.thumbs[s].style.visibility = '';
      this.clip(this.thumbs[s], e[0], e[1]);
    }
  };

  /* ---- loop: physics every frame, drawing on the 24 fps clock (live while dragging) ---- */
  P.kick = function () {
    var self = this;
    if (this.raf) return;
    this.last = performance.now();
    var tick = function (now) {
      var dt = Math.min(0.05, (now - self.last) / 1000);
      var steps = Math.max(1, Math.ceil(dt / 0.002)), h = dt / steps, busy = false;
      for (var i = 0; i < steps; i++) {
        var a = self.L.step(h), b = self.R.step(h);
        busy = busy || a || b;
        self.record(self.last + (i + 1) * h * 1000);
      }
      self.last = now;
      var live = !!(self.drag && self.drag.live);
      var frame = Math.floor(now / (1000 / self.o.fps));
      var pending = self.L.anim || self.R.anim || self.handoffPending;
      if (live || frame !== self.shown || !pending) { self.shown = frame; self.paint(live ? now : frame * (1000 / self.o.fps), !pending && !live); }
      if (pending || live) self.raf = requestAnimationFrame(tick);
      else { self.raf = 0; self.paint(now, true); }
    };
    this.raf = requestAnimationFrame(tick);
  };

  P.commit = function (i) {
    var was = this.index;
    this.index = i; this.sync();
    if (i !== was && this.o.onChange) this.o.onChange(this.list[i].value, i);
  };

  P.land = function (to, v, flick, withSquash) {
    var b = this.slots[to]; if (!b) return;
    var self = this, g = ++this.gen;
    this.handoffPending = false;
    var dir = Math.sign((b.l + b.r) / 2 - (this.L.v + this.R.v) / 2) || 1;
    var lead = dir > 0 ? this.R : this.L, leadTo = dir > 0 ? b.r : b.l;
    var trail = dir > 0 ? this.L : this.R, trailTo = dir > 0 ? b.l : b.r;
    var vel = function (mv) { return clamp(v === null ? mv.vel : v, -MAX_VELOCITY, MAX_VELOCITY); };
    lead.spring(leadTo, { duration: this.t(flick ? 0.4 : 0.3), bounce: flick ? SPRING_MOMENTUM.bounce : 0, velocity: vel(lead) });
    if (!withSquash || this.o.squash <= 0) {
      trail.spring(trailTo, { duration: this.t(0.3), bounce: 0, velocity: vel(trail) });
    } else {
      trail.spring(trailTo + dir * this.o.squash, { duration: this.t(0.3), bounce: 0, velocity: vel(trail) }, function () {
        if (self.gen === g) trail.spring(trailTo, { duration: self.t(SPRING_RELAX.duration), bounce: 0 });
      });
    }
    this.kick();
  };

  P.travel = function (from, to) {
    var a = this.slots[from], b = this.slots[to]; if (!a || !b) return;
    var self = this;
    clearTimeout(this.handoff); this.gen++;
    if (this.reduce.matches) { this.L.jump(b.l); this.R.jump(b.r); this.paint(performance.now(), true); return; }
    var u = this.o.stretch / 100;
    this.L.tween(b.l + (Math.min(a.l, b.l) - b.l) * u, this.t(DILATE));
    this.R.tween(b.r + (Math.max(a.r, b.r) - b.r) * u, this.t(DILATE));
    this.handoffPending = true;
    this.handoff = setTimeout(function () { self.land(to, null, false, true); }, this.t(HANDOFF) * 1000);
    this.kick();
  };

  /* Public: select a value from outside (e.g. "Show everything"). */
  P.set = function (value, animate) {
    var i = this.list.findIndex(function (it) { return it.value === value; });
    if (i < 0 || i === this.index) return;
    var from = this.index; this.index = i; this.sync();
    if (animate === false) this.jumpTo(i); else this.travel(from, i);
  };

  P.localX = function (e) { return e.clientX - (this.box ? this.box.left : 0) - this.o.inset; };

  P.down = function (e, i) {
    if (this.drag || e.button !== 0) return;
    this.box = this.root.getBoundingClientRect();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    var x = this.localX(e);
    var onThumb = this.o.draggable && x >= this.L.v && x <= this.R.v;
    this.drag = { id: e.pointerId, x0: x, slot: i, onThumb: onThumb, live: false, offset: 0, w: 0, hist: [[e.timeStamp, x]] };
    if (onThumb) { clearTimeout(this.handoff); this.handoffPending = false; this.gen++; this.L.stop(); this.R.stop(); }
    else if (!this.reduce.matches) e.currentTarget.dataset.pressed = '';
  };

  P.move = function (e) {
    var d = this.drag;
    if (!d || e.pointerId !== d.id || !d.onThumb) return;
    var x = this.localX(e);
    d.hist.push([e.timeStamp, x]); if (d.hist.length > 8) d.hist.shift();
    if (!d.live) {
      if (Math.abs(x - d.x0) < DEADZONE) return;
      d.live = true; d.offset = x - this.L.v; d.w = this.R.v - this.L.v;
      this.root.dataset.held = '';
      this.kick();
    }
    var width = this.W, l = x - d.offset, maxL = width - d.w;
    if (this.reduce.matches) { var c = clamp(l, 0, maxL); this.L.v = c; this.R.v = c + d.w; }
    else if (l < 0) { this.L.v = 0; this.R.v = d.w - rubber(-l, d.w); }
    else if (l > maxL) { this.R.v = width; this.L.v = maxL + rubber(l - maxL, d.w); }
    else { this.L.v = l; this.R.v = l + d.w; }
  };

  P.release = function () {
    var d = this.drag; this.drag = null;
    delete this.root.dataset.held;
    var el = this.items[d.slot]; if (el) delete el.dataset.pressed;
    return d;
  };

  P.up = function (e) {
    var d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.release();
    var x = this.localX(e);
    if (!d.live) {
      if (Math.abs(x - d.x0) <= SLOP && d.slot !== this.index) { var from = this.index; this.commit(d.slot); this.travel(from, d.slot); }
      return;
    }
    var v = velocityOf(d.hist, e.timeStamp);
    var flick = Math.abs(v) > FLICK;
    var to = nearestSlot(this.slots, (this.L.v + this.R.v) / 2 + project(v, this.o.glide));
    if (flick && to === this.index) to = clamp(to + Math.sign(v), 0, this.list.length - 1);
    this.L.vel = this.R.vel = 0;
    this.commit(to);
    if (this.reduce.matches) this.jumpTo(to); else this.land(to, v, flick, flick);
  };

  P.cancel = function (e) {
    var d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.release();
    if (!d.live) return;
    if (this.reduce.matches) this.jumpTo(this.index); else this.land(this.index, null, false, false);
  };

  P.key = function (e) {
    var last = this.list.length - 1, next = null, i = this.index;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = Math.min(last, i + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = Math.max(0, i - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    if (next === null) return;
    e.preventDefault();
    if (next === i) return;
    this.commit(next); this.jumpTo(next);
    this.items[next].focus();
  };

  global.RubberSegment = RubberSegment;
})(window);
