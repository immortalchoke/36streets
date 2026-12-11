/*
 * Gooey nav — vanilla port of React Bits "GooeyNav" with rounded-rectangle shapes.
 * Original: https://www.reactbits.dev/components/gooey-nav
 * Copyright (c) 2026 David Haz. MIT + Commons Clause License Condition v1.0.
 * Permission is granted to use, copy, modify, merge, publish, and distribute the Software as part of an
 * application, website, or product. The above copyright notice and this permission notice shall be included
 * in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY
 * OF ANY KIND. (Full license: https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md)
 *
 * Changes for 36 Streets: plain DOM (no React), corner radius option instead of pill ends, brand palette,
 * 24fps motion blur, and "sinks": targets outside the nav (the hero logo) that the goo can flow into and out of.
 */
(function () {
  const MAX_DROPS = 32, MAX_PILLS = 4, MARGIN = 72;
  const VERTEX = `#version 300 es
in vec2 aPosition;void main(){gl_Position=vec4(aPosition,0.0,1.0);}`;
  const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;uniform float uRatio;uniform vec4 uPills[${MAX_PILLS}];uniform vec4 uHover;
uniform vec4 uDrops[${MAX_DROPS}];uniform vec2 uTails[${MAX_DROPS}];uniform vec3 uTints[${MAX_DROPS}];
uniform int uCount;uniform float uSmooth;uniform vec3 uPill;uniform vec4 uHoverColor;uniform float uShadow;uniform float uRadius;uniform float uWeight;
out vec4 outColor;
float sdBox(vec2 p, vec4 box){
  vec2 extent=max(box.zw,vec2(0.0));
  float r=min(uRadius,min(extent.x,extent.y));
  vec2 q=abs(p-box.xy)-extent+r;
  return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;
}
float sdCapsule(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),0.0001),0.0,1.0);return length(pa-ba*h)-r;}
vec4 blend(vec4 a,vec4 b,float k){float h=clamp(0.5+0.5*(b.w-a.w)/k,0.0,1.0);return vec4(mix(b.rgb,a.rgb,h),mix(b.w,a.w,h)-k*h*(1.0-h));}
vec4 field(vec2 p){
  vec4 shape=vec4(uPill,1e5);
  for(int i=0;i<${MAX_PILLS};i++){vec4 pill=uPills[i];if(pill.z<=0.0)continue;shape=blend(shape,vec4(uPill,sdBox(p,pill)),uSmooth);}
  for(int i=0;i<${MAX_DROPS};i++){if(i>=uCount)break;vec4 drop=uDrops[i];if(drop.z<=0.0)continue;
    float d=sdCapsule(p,drop.xy,drop.xy-uTails[i],drop.z);if(d>shape.w+uSmooth)continue;shape=blend(shape,vec4(uTints[i],d),uSmooth);}
  return shape;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uSize.y*uRatio-gl_FragCoord.y)/uRatio;
  vec4 shape=field(p);float d=shape.w;float aa=max(fwidth(d),0.35);float body=clamp(0.5-d/aa,0.0,1.0);
  vec2 grad=vec2(dFdx(d),-dFdy(d));vec2 n=length(grad)>0.0001?normalize(grad):vec2(0.0,1.0);
  float rim=(1.0-smoothstep(0.0,1.6,-d))*max(0.0,-n.y)*0.3;
  vec3 fill=mix(shape.rgb,vec3(1.0),rim)*(1.0-0.06*max(0.0,n.y)*(1.0-smoothstep(0.0,6.0,-d)));
  float lifted=field(p-vec2(0.0,3.0)).w;float shadow=(1.0-smoothstep(-3.0,9.0,lifted))*uShadow*(1.0-body);
  float hover=clamp(0.5-sdBox(p,uHover)/aa,0.0,1.0)*uHoverColor.a;
  vec4 color=vec4(0.0,0.0,0.0,shadow);
  color=vec4(uHoverColor.rgb*hover,hover)+color*(1.0-hover);
  color=vec4(fill*body,body)+color*(1.0-body);
  outColor=color*uWeight;
}`;
  const parse = v => {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v).trim());
    if (m) { const h = m[1].length === 3 ? m[1].replace(/./g, c => c + c) : m[1]; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).concat(1); }
    const r = /rgba?\(([^)]+)\)/i.exec(String(v));
    if (r) { const p = r[1].split(',').map(parseFloat); return [p[0] / 255, p[1] / 255, p[2] / 255, p[3] ?? 1]; }
    return [1, 1, 1, 1];
  };
  const clamp01 = v => Math.min(1, Math.max(0, v));
  const travelEase = t => { const x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
  const bezier = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  const boxPath = (x, y, w, h, R) => {
    if (w <= 0.5 || h <= 0.5) return '';
    const r = Math.min(R, w / 2, h / 2);
    return `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`;
  };
  const compile = (gl, type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const UNIFORMS = ['uSize', 'uRatio', 'uPills', 'uHover', 'uDrops', 'uTails', 'uTints', 'uCount', 'uSmooth', 'uPill', 'uHoverColor', 'uShadow', 'uRadius', 'uWeight'];
  const build = gl => {
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return null; }
    const uniforms = Object.fromEntries(UNIFORMS.map(n => [n, gl.getUniformLocation(program, n)]));
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    return { program, uniforms, buffer, position: gl.getAttribLocation(program, 'aPosition') };
  };

  /* GooeyNav(navEl, opts). navEl is a <nav class="gooey-nav"> holding .gooey-nav__stage > ul.gooey-nav__list
     with li[data-gooey-index] > a.gooey-nav__link. A clipped copy of the list (active ink) is made here. */
  window.GooeyNav = function (nav, o) {
    const s = Object.assign({ active: 0, radius: 10, textItems: [], motionBlur: true, fps: 24, shutter: 180, samples: 6, pill: '#FBAB1A', hover: 'rgba(250,241,236,0.10)', shadow: 0.35,
      sinks: [], animationTime: 600, particleCount: 15, timeVariance: 300, spread: 56, gooeyness: 0.5, wobble: 0.5, hoverEffect: true, colors: [] }, o || {});
    const NL = () => list.children.length;
    const isSink = i => i >= NL();                       // index past the list = an outside target (getter returning a DOMRect)
    const isText = i => s.textItems.includes(i) || isSink(i);   // items whose goo fills the letters instead of drawing a box
    s.pillRgb = parse(s.pill); s.hoverRgb = parse(s.hover); s.tints = s.colors.map(parse);
    nav.style.setProperty('--gn-radius', s.radius + 'px');
    nav.style.setProperty('--gn-pill', s.pill);
    const stage = nav.querySelector('.gooey-nav__stage');
    const list = stage.querySelector('.gooey-nav__list');
    const canvas = document.createElement('canvas'); canvas.className = 'gooey-nav__canvas'; canvas.setAttribute('aria-hidden', 'true');
    const fallback = document.createElement('span'); fallback.className = 'gooey-nav__fallback'; fallback.setAttribute('aria-hidden', 'true');
    const overlay = list.cloneNode(true);
    overlay.classList.add('gooey-nav__list--active'); overlay.setAttribute('aria-hidden', 'true');
    overlay.querySelectorAll('a').forEach(a => { const sp = document.createElement('span'); sp.className = a.className; sp.innerHTML = a.innerHTML; a.replaceWith(sp); });
    overlay.querySelectorAll('[data-gooey-index]').forEach(li => li.removeAttribute('data-gooey-index'));
    stage.prepend(fallback); stage.prepend(canvas); stage.append(overlay);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    const pipeline = gl ? build(gl) : null;
    fallback.style.display = pipeline ? 'none' : 'block';
    canvas.style.display = pipeline ? 'block' : 'none';

    const view = { width: 0, height: 0 };
    let rects = [], target = -1, raf = 0, last = 0;
    const pills = new Map(), drops = [];
    const hover = { x: 0, y: 0, w: 0, h: 0, alpha: 0, index: -1 };
    const pillData = new Float32Array(MAX_PILLS * 4), dropData = new Float32Array(MAX_DROPS * 4);
    const tailData = new Float32Array(MAX_DROPS * 2), tintData = new Float32Array(MAX_DROPS * 3);

    /* the canvas hugs the nav, and only grows to take in a sink while goo is travelling to or from it */
    const off = { l: MARGIN, t: MARGIN, r: MARGIN, b: MARGIN }; let wide = false;
    const measure = () => {
      const box = stage.getBoundingClientRect();
      view.width = box.width; view.height = box.height;
      rects = Array.from(list.children).map(item => { const r = item.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }; });
      for (const get of s.sinks) { const r = get(); rects.push(r ? { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height } : null); }
      off.l = off.t = off.r = off.b = MARGIN;
      if (wide) for (let i = NL(); i < rects.length; i++) { const r = rects[i]; if (!r) continue;
        off.l = Math.max(off.l, -r.x + 40); off.t = Math.max(off.t, -r.y + 40); off.r = Math.max(off.r, r.x + r.w - view.width + 40); off.b = Math.max(off.b, r.y + r.h - view.height + 40); }
      const ratio = Math.min(window.devicePixelRatio || 1, 2) * (wide ? 0.75 : 1);
      const ow = view.width + off.l + off.r, oh = view.height + off.t + off.b;
      Object.assign(canvas.style, { left: -off.l + 'px', top: -off.t + 'px', width: ow + 'px', height: oh + 'px' });
      const w = Math.max(1, Math.round(ow * ratio)), h = Math.max(1, Math.round(oh * ratio));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    };
    const widen = on => { if (wide === on) return; wide = on; measure(); };

    /* the active-ink copy of the labels is clipped to the same shape, traced on the CPU as 1px scanlines */
    const trace = (boxes, blobs, smooth) => {
      const field = (x, y) => {
        let d = 1e5;
        const merge = v => { const h = clamp01(0.5 + (0.5 * (v - d)) / smooth); d = v + (d - v) * h - smooth * h * (1 - h); };
        for (const b of boxes) {
          const r = Math.min(s.radius, b.hw, b.hh);
          const qx = Math.abs(x - b.cx) - b.hw + r, qy = Math.abs(y - b.cy) - b.hh + r;
          merge(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r);
        }
        for (const b of blobs) {
          const px = x - b.x, py = y - b.y, bx = -b.tx, by = -b.ty, span = bx * bx + by * by;
          const h = span > 0.0001 ? clamp01((px * bx + py * by) / span) : 0;
          const v = Math.hypot(px - bx * h, py - by * h) - b.r;
          if (v > d + smooth) continue; merge(v);
        }
        return d;
      };
      const step = 2, parts = [];
      for (let y = 0; y < view.height; y += 1) {
        const cy = y + 0.5; let prev = field(0, cy), start = prev < 0 ? 0 : null;
        for (let x = step; x <= view.width + step; x += step) {
          const v = field(Math.min(x, view.width), cy);
          if (prev < 0 !== v < 0) {
            const cross = x - step + (step * prev) / (prev - v);
            if (v < 0) start = cross;
            else if (start !== null) { parts.push(`M${start.toFixed(1)},${y}H${cross.toFixed(1)}V${y + 1}H${start.toFixed(1)}Z`); start = null; }
          }
          prev = v;
        }
        if (start !== null) parts.push(`M${start.toFixed(1)},${y}H${view.width}V${y + 1}H${start.toFixed(1)}Z`);
      }
      return parts.join('');
    };

    const pill = i => { if (!pills.has(i)) pills.set(i, { mass: 0, scale: 0, velocity: 0, outgoing: 0 }); return pills.get(i); };
    const shape = (i, amount) => {
      const r = rects[i]; if (!r || amount <= 0.002) return null;
      const h = r.h * Math.min(1.08, 0.42 + 0.58 * Math.sqrt(Math.max(0, amount)));
      const w = Math.max(h, r.w * Math.max(0, amount) ** 0.75);
      return { x: r.x + r.w / 2 - w / 2, y: r.y + r.h / 2 - h / 2, w, h };
    };
    const plan = (drop, i, now, fresh) => {
      const r = rects[i]; if (!r) return;
      const reach = Math.max(0, s.spread);
      const ex = r.x + r.w / 2 + (Math.random() - 0.5) * r.w * (isSink(i) ? 0.3 : 0.45), ey = r.y + r.h / 2 + (Math.random() - 0.5) * r.h * (isSink(i) ? 0.3 : 0.2);
      const far = isSink(i) || isSink(drop.source) ? Math.min(2.2, 1 + Math.hypot(ex - drop.x, ey - drop.y) / 500) : 1;
      const base = Math.max(0.15, s.animationTime / 1000) * far, variance = (Math.random() - 0.5) * (Math.max(0, s.timeVariance) / 1000);
      const duration = Math.max(0.15, base * (0.62 + Math.random() * 0.32) + variance * 0.6);
      const out = Math.random() * Math.PI * 2, into = Math.random() * Math.PI * 2;
      const burst = reach * (0.7 + Math.random() * 0.6), swing = reach * (0.55 + Math.random() * 0.55), carry = Math.min(duration / 3, 0.12);
      drop.index = i; drop.start = now; drop.duration = duration;
      drop.path = [drop.x, drop.y,
        fresh ? drop.x + Math.cos(out) * burst * 1.6 : drop.x + drop.vx * carry,
        fresh ? drop.y + Math.sin(out) * burst * 1.6 : drop.y + drop.vy * carry,
        ex + Math.cos(into) * swing * 1.5, ey + Math.sin(into) * swing * 1.5, ex, ey];
    };
    const emit = (from, to, now) => {
      const source = pills.get(from), r = rects[from];
      if (!source || !r || !rects[to]) return;
      const available = source.mass - source.outgoing; if (available <= 0.002) return;
      const count = Math.min(MAX_DROPS - drops.length, Math.max(1, Math.round(Math.max(1, s.particleCount) * available)));
      if (count <= 0) return;
      const win = Math.max(0.15, s.animationTime / 1000) * 0.16;
      for (let k = 0; k < count; k++) {
        const mass = available / count; source.outgoing += mass;
        const sp = isSink(from) ? 0.3 : 1;
        drops.push({ x: r.x + r.w / 2 + (Math.random() - 0.5) * r.w * 0.6 * sp, y: r.y + r.h / 2 + (Math.random() - 0.5) * r.h * 0.3 * (isSink(from) ? 1 : 1),
          vx: 0, vy: 0, mass, size: 0.8 + Math.random() * 0.4, given: 0, source: from, index: to,
          leave: now + Math.random() * win * 1000, emerged: 0, absorbed: 0, state: 'waiting',
          tint: s.tints.length ? s.tints[Math.floor(Math.random() * s.tints.length)] : null });
      }
    };

    /* snapshot of the goo at the current simulation time */
    const collect = () => {
      const height = (isSink(target) ? rects[0]?.h : rects[target]?.h) ?? rects[0]?.h ?? 36;
      const smooth = height * (0.18 + 0.5 * clamp01(s.gooeyness));
      const boxes = [], blobs = [], drawn = [];
      for (const [i, st] of pills) { if (isSink(i)) continue; const b = shape(i, st.scale); if (b) { const bx = { cx: b.x + b.w / 2, cy: b.y + b.h / 2, hw: b.w / 2, hh: b.h / 2 }; boxes.push(bx); if (!isText(i)) drawn.push(bx); } }
      for (const d of drops) {
        if (d.state === 'waiting') continue;
        const radius = 0.26 * height * d.size * Math.min(d.emerged, 1 - d.absorbed); if (radius <= 0.05) continue;
        const speed = Math.hypot(d.vx, d.vy), len = Math.min(radius * 1.1, speed * 0.018);
        blobs.push({ x: d.x, y: d.y, r: radius, tx: speed > 0.01 ? (d.vx / speed) * len : 0, ty: speed > 0.01 ? (d.vy / speed) * len : 0, tint: d.tint });
      }
      return { boxes, blobs, drawn, smooth, hx: hover.x, hy: hover.y, hw: hover.w, hh: hover.h, ha: hover.alpha };
    };
    /* draw one or more snapshots; several are averaged (additive blend, each weighted 1/n) = shutter motion blur */
    const paint = samples => {
      const L = samples[samples.length - 1];
      if (L.boxes.length === 1 && !L.blobs.length) { const b = L.boxes[0]; overlay.style.clipPath = `path('${boxPath(b.cx - b.hw, b.cy - b.hh, b.hw * 2, b.hh * 2, s.radius)}')`; }
      else overlay.style.clipPath = `path('${trace(L.boxes, L.blobs, L.smooth) || 'M0,0Z'}')`;
      overlay.style.visibility = 'visible';
      if (!pipeline) {
        const b = isText(target) ? null : shape(target, 1);
        if (b) { fallback.style.transform = `translate(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px)`; fallback.style.width = b.w + 'px'; fallback.style.height = b.h + 'px'; }
        fallback.style.opacity = b ? '1' : '0';
        return;
      }
      const { program, uniforms: u, buffer, position } = pipeline;
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(u.uSize, view.width + off.l + off.r, view.height + off.t + off.b);
      gl.uniform1f(u.uRatio, canvas.width / Math.max(1, view.width + off.l + off.r));
      gl.uniform3f(u.uPill, s.pillRgb[0], s.pillRgb[1], s.pillRgb[2]);
      gl.uniform1f(u.uShadow, s.shadow); gl.uniform1f(u.uRadius, s.radius);
      gl.uniform1f(u.uWeight, 1 / samples.length);
      if (samples.length > 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } else gl.disable(gl.BLEND);
      for (const S of samples) {
        let slot = 0;
        for (const b of S.drawn) { if (slot >= MAX_PILLS) break; pillData.set([b.cx + off.l, b.cy + off.t, b.hw, b.hh], slot * 4); slot++; }
        pillData.fill(0, slot * 4);
        let count = 0;
        for (const b of S.blobs) {
          if (count >= MAX_DROPS) break;
          dropData.set([b.x + off.l, b.y + off.t, b.r, 0], count * 4); tailData.set([b.tx, b.ty], count * 2);
          const t = b.tint || s.pillRgb; tintData.set([t[0], t[1], t[2]], count * 3); count++;
        }
        gl.uniform4fv(u.uPills, pillData);
        gl.uniform4f(u.uHover, S.hx + off.l, S.hy + off.t, S.hw / 2, S.hh / 2);
        gl.uniform4fv(u.uDrops, dropData); gl.uniform2fv(u.uTails, tailData); gl.uniform3fv(u.uTints, tintData);
        gl.uniform1i(u.uCount, count); gl.uniform1f(u.uSmooth, S.smooth);
        gl.uniform4f(u.uHoverColor, s.hoverRgb[0], s.hoverRgb[1], s.hoverRgb[2], s.hoverRgb[3] * S.ha);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
    const render = () => paint([collect()]);

    /* advance the simulation to time `now` (ms) */
    const step = (now, dt) => {
      const emergeTime = 0.09, absorbTime = 0.12;
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        if (d.state === 'waiting') { if (now < d.leave) continue; d.state = 'flying'; plan(d, d.index, now, true); }
        if (d.state === 'flying') {
          d.emerged = Math.min(1, d.emerged + dt / emergeTime);
          const source = pills.get(d.source);
          if (source && d.given < d.mass) {
            const st = Math.min(d.mass * (dt / emergeTime), d.mass - d.given);
            source.mass = Math.max(0, source.mass - st); source.outgoing = Math.max(0, source.outgoing - st); d.given += st;
          }
          const t = clamp01((now - d.start) / 1000 / d.duration), e = travelEase(t);
          const [x0, y0, x1, y1, x2, y2, x3, y3] = d.path;
          const x = bezier(x0, x1, x2, x3, e), y = bezier(y0, y1, y2, y3, e);
          if (dt > 0) { d.vx = (x - d.x) / dt; d.vy = (y - d.y) / dt; }
          d.x = x; d.y = y;
          if (t >= 1) d.state = 'absorbing';
        }
        if (d.state === 'absorbing') {
          const st = Math.min(1 - d.absorbed, dt / absorbTime); d.absorbed += st; d.vx *= 0.8; d.vy *= 0.8;
          const host = pill(d.index); host.mass = Math.min(1, host.mass + d.mass * st);
          if (d.absorbed >= 1) drops.splice(i, 1);
        }
      }
      const zeta = reduced ? 1 : 1 - 0.72 * clamp01(s.wobble), omega = 26;
      const steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps;
      for (const [i, st] of pills) {
        for (let n = 0; n < steps; n++) { st.velocity += (omega * omega * (st.mass - st.scale) - 2 * zeta * omega * st.velocity) * h; st.scale += st.velocity * h; }
        if (i !== target && st.mass <= 0.002 && st.outgoing <= 0.002 && Math.abs(st.scale) < 0.004) pills.delete(i);
      }
      if (hover.index >= 0 && rects[hover.index]) {
        const r = rects[hover.index], k = 1 - Math.exp(-dt / 0.06);
        hover.x += (r.x + r.w / 2 - hover.x) * k; hover.y += (r.y + r.h / 2 - hover.y) * k; hover.w += (r.w - hover.w) * k; hover.h += (r.h - hover.h) * k;
      }
      const hoverGoal = s.hoverEffect && hover.index >= 0 && hover.index !== target ? 1 : 0;
      hover.alpha += (hoverGoal - hover.alpha) * (1 - Math.exp(-dt / 0.08));
    };
    /* simulation clock: advances by at most 50ms per step, so a busy main thread slows the goo instead of skipping it */
    let sim = performance.now();
    const advance = t => { if (t <= last) return; const dt = Math.min(0.05, (t - last) / 1000); sim += dt * 1000; step(sim, dt); last = t; };

    /* cinematic mode: the picture only changes on a 24fps clock; each picture averages `samples` moments
       spread across the shutter (180° = the second half of the frame interval) */
    let lastTick = -1;
    const frame = now => {
      raf = 0;
      const mb = s.motionBlur && !reduced;
      if (!mb) { advance(now); render(); }
      else {
        const F = 1000 / s.fps, tick = Math.floor(now / F);
        if (tick === lastTick) { raf = requestAnimationFrame(frame); return; }
        lastTick = tick;
        const T = Math.max(tick * F, last), sh = F * s.shutter / 360, n = Math.max(1, s.samples), out = [];
        for (let k = 0; k < n; k++) { advance(T - sh + (n > 1 ? sh * k / (n - 1) : sh)); out.push(collect()); }
        paint(out);
      }
      const hoverGoal = s.hoverEffect && hover.index >= 0 && hover.index !== target ? 1 : 0;
      const host = pills.get(target);
      const resting = drops.length === 0 && pills.size === 1 && host && Math.abs(host.mass - host.scale) < 0.0008 && Math.abs(host.velocity) < 0.004;
      const hr = rects[hover.index];
      const hovering = Math.abs(hoverGoal - hover.alpha) > 0.003 || (hr && Math.abs(hr.x + hr.w / 2 - hover.x) + Math.abs(hr.w - hover.w) > 0.1);
      if (!resting || hovering) raf = requestAnimationFrame(frame);
      else { host.mass = 1; host.scale = 1; host.velocity = 0; hover.alpha = hoverGoal; widen(false); render(); }
    };
    const wake = () => { if (raf) return; last = performance.now(); raf = requestAnimationFrame(frame); };
    const settle = i => { pills.clear(); drops.length = 0; target = i; const st = pill(i); st.mass = 1; st.scale = 1; st.velocity = 0; render(); };
    const mark = i => list.querySelectorAll('[data-gooey-index]').forEach((li, k) => {
      const a = li.querySelector('a'); if (k === i) { li.setAttribute('data-active', ''); a.setAttribute('aria-current', 'page'); } else { li.removeAttribute('data-active'); a.removeAttribute('aria-current'); }
    });
    const go = i => {
      if (i === target) return; mark(i);
      if (s.sinks.length) { measure(); if (isSink(i) || isSink(target)) widen(true); }
      if (!rects[i] || reduced || target < 0) { settle(i); return; }
      const now = sim; target = i; pill(i);
      for (const d of drops) {
        d.index = i;
        if (d.state === 'flying') plan(d, i, now, false);
        if (d.state === 'absorbing') { d.state = 'flying'; d.mass *= 1 - d.absorbed; d.absorbed = 0; plan(d, i, now, false); }
      }
      for (const from of [...pills.keys()]) if (from !== i) emit(from, i, now);
      wake();
    };
    list.addEventListener('pointerover', e => {
      const item = e.target.closest('[data-gooey-index]'); if (!item || !list.contains(item)) return;
      const i = Number(item.dataset.gooeyIndex), r = rects[i]; if (!r || isText(i)) { hover.index = -1; wake(); return; }
      if (hover.alpha < 0.01) { hover.x = r.x + r.w / 2; hover.y = r.y + r.h / 2; hover.w = r.w; hover.h = r.h; }
      hover.index = i; wake();
    });
    list.addEventListener('pointerleave', () => { hover.index = -1; wake(); });
    list.addEventListener('click', e => {
      const item = e.target.closest('[data-gooey-index]'); if (!item) return;
      const a = item.querySelector('a'); if (a && (!a.getAttribute('href') || a.getAttribute('href').startsWith('#'))) e.preventDefault();
      go(Number(item.dataset.gooeyIndex));
    });
    const ro = new ResizeObserver(() => { measure(); if (!drops.length) settle(target < 0 ? s.active : target); else render(); });
    ro.observe(stage); ro.observe(list);
    if (s.sinks.length && s.active >= NL()) s.active = NL();   // any index past the links means "home" (first sink), however many links there are
    measure(); mark(s.active); settle(s.active);
    document.fonts?.ready.then(() => { measure(); if (!drops.length) settle(target); });
    return { go, home: k => go(NL() + (k || 0)), measure: () => { measure(); render(); }, state: () => ({ target, wide, drops: drops.map(d => d.state + ':' + Math.round(d.x) + ',' + Math.round(d.y)), pills: [...pills.entries()].map(([i, q]) => i + ':' + q.mass.toFixed(2)) }) };
  };
})();
