/*
 * 36 Streets menu section: search, Rubber Segment filters, location, featured lockup,
 * accordion cards, Animated Content motion, and the cart drawer.
 * Usage: M36Menu.mount(element, {base: 'path/to/assets/', cartButton: true, onCount: n => {}})
 * Needs menu.css (same folder as the .webp files) and rubber-segment.js loaded first.
 */
(function (global) {
  'use strict';
  const MARKUP = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="m36-i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="m36-i-filter" viewBox="0 0 24 24"><path d="M4 7h16M7 12h10M10 17h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="m36-i-pin" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.5" fill="currentColor"/></symbol>
  <symbol id="m36-i-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6L5 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 8V6a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
  <symbol id="m36-i-cup" viewBox="0 0 64 64"><path d="M14 22h30l-3 30a4 4 0 01-4 4H21a4 4 0 01-4-4z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 28h4a6 6 0 010 12h-5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 8c-3 4 3 6 0 10M33 8c-3 4 3 6 0 10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></symbol>
  <symbol id="m36-i-leaf" viewBox="0 0 64 64"><path d="M14 22h30l-3 30a4 4 0 01-4 4H21a4 4 0 01-4-4z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M29 18c0-8 7-12 14-12 0 8-6 12-14 12zm0 0c2-4 6-7 10-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></symbol>
  <symbol id="m36-i-plate" viewBox="0 0 64 64"><ellipse cx="32" cy="44" rx="26" ry="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 40c2-12 10-20 18-20s16 8 18 20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 30l4 4m6-8l3 5m6 1l-3 3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></symbol>
  <symbol id="m36-i-box" viewBox="0 0 64 64"><path d="M8 24l24-12 24 12v24L32 60 8 48z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M8 24l24 12 24-12M32 36v24" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></symbol>
</svg>

<header class="wrap head">
  <h1 class="disp">Menu</h1>
  <p class="where" id="m36-where"></p>
</header>

<div class="bar">
  <div class="wrap">
    <div class="fwrap"><div class="chips" id="m36-chips"></div>
      <button class="fbtn" type="button" aria-label="Show filters" tabindex="-1"><svg><use href="#m36-i-filter"/></svg><i></i></button></div>
    <div class="loc"><svg><use href="#m36-i-pin"/></svg>
      <select id="m36-loc" aria-label="Location"><option value="lyn">Lynnwood</option><option value="kir">Kirkland</option></select>
    </div>
    <div class="srch" id="m36-srch">
      <button class="sbtn" type="button" aria-label="Search the menu" aria-expanded="false" aria-controls="m36-q"><svg><use href="#m36-i-search"/></svg></button>
      <input id="m36-q" type="search" placeholder="Search the menu" autocomplete="off" aria-label="Search the menu" tabindex="-1">
      <button class="sx" type="button" aria-label="Close search" tabindex="-1"><svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
    </div>
    <button class="cartbtn" id="m36-cartbtn" type="button" aria-haspopup="dialog"><svg><use href="#m36-i-bag"/></svg>Cart <span class="count" id="m36-count">0</span></button>
  </div>
</div>

<main class="wrap">
  <p class="note">Preview: drinks, food and combos and their prices come from the Lynnwood menu board. Kirkland-only items and catering packages use placeholder names and prices.</p>
  <div class="grid" id="m36-grid"></div>
  <p id="m36-status" class="vh" role="status"></p>
</main>

<dialog id="m36-cart" aria-labelledby="m36-cart-h">
  <div class="drawer">
    <div class="dh"><h2 class="disp" id="m36-cart-h">Your order</h2>
      <button class="x" type="button" id="m36-close" aria-label="Close cart"><svg width="18" height="18" viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2"/></svg></button></div>
    <div class="dloc"><label for="m36-loc2">Pick up at</label>
      <div class="loc"><svg><use href="#m36-i-pin"/></svg><select id="m36-loc2"><option value="lyn">Lynnwood</option><option value="kir">Kirkland</option></select></div>
    </div>
    <ul class="lines" id="m36-lines"></ul>
    <div class="df">
      <div class="sum"><span>Subtotal</span><b id="m36-sub">$0.00</b></div>
      <small>Tax is added at checkout.</small>
      <button class="co" id="m36-co" type="button">Checkout</button>
      <p class="msg" id="m36-msg" role="status"></p>
    </div>
  </div>
</dialog>`;

  function mount(root, opts = {}) {
    const A = opts.base || '';
    root.classList.add('m36');
    root.innerHTML = MARKUP;
    if (opts.cartButton === false) root.querySelector('#m36-cartbtn').hidden = true;

  const LOC = {lyn: {name: 'Lynnwood', where: 'Lynnwood, inside Ding Tea at 18700 33rd Ave W'}, kir: {name: 'Kirkland', where: 'Kirkland, with our newer expanded menu'}};
  const CATS = [['all', 'All'], ['coffee', 'Coffee'], ['tea', 'Tea'], ['food', 'Food'], ['combo', 'Combo'], ['catering', 'Catering']];
  const ICON = {coffee: 'm36-i-cup', tea: 'm36-i-leaf', food: 'm36-i-plate', combo: 'm36-i-plate', catering: 'm36-i-box'};
  const BOTH = ['lyn', 'kir'], KIR = ['kir'];
  // [id, cat, English, Vietnamese, sizes, locations, extra]
  const ITEMS = [
    ['trung', 'coffee', 'Egg Coffee', 'Cà Phê Trứng', [['12oz', 6], ['16oz', 6.75]], BOTH, {img: 'ca-phe-trung', fav: 1, featured: 1,
      desc: 'Egg yolk whipped with sugar until it is silky as custard, floating on strong phin coffee. Hanoi in a glass.'}],
    ['sua-da', 'coffee', 'Condensed Milk Coffee', 'Cà Phê Sữa Đá', [['12oz', 5.25], ['16oz', 6]], BOTH, {desc: 'Dark phin drip over sweetened condensed milk, stirred and poured over ice. The one everyone starts with.', img: 'ca-phe-sua-da', fav: 1}],
    ['muoi', 'coffee', 'Salt Coffee', 'Cà Phê Muối', [['12oz', 6], ['16oz', 6.75]], BOTH, {desc: 'A cap of lightly salted cream over strong phin coffee. Sweet, salty, and a little like toffee.', img: 'ca-phe-muoi', fav: 1}],
    ['dua', 'coffee', 'Coconut Coffee', 'Cà Phê Dừa', [['16oz', 6.75]], BOTH, {desc: 'Iced coffee under whipped coconut cream, finished with toasted coconut flakes.', img: 'ca-phe-dua'}],
    ['bac-xiu', 'coffee', 'Condensed Milk Coffee Latte', 'Bạc Xỉu', [['12oz', 5.5], ['16oz', 6.25]], BOTH, {desc: 'More milk than coffee, the gentle Saigon way. Made for slow mornings.', img: 'bac-xiu'}],
    ['sua-chua', 'coffee', 'Homemade Yogurt Coffee', 'Cà Phê Sữa Chua', [['16oz', 7]], BOTH, {desc: 'Our own yogurt layered under phin coffee. Tangy, creamy, and nothing like you expect.', img: 'ca-phe-sua-chua'}],
    ['bo', 'coffee', 'Avocado Coffee', 'Cà Phê Bơ', [['16oz', 7.25]], KIR, {desc: 'Avocado blended smooth with condensed milk, topped with a shot of phin coffee.', ph: 1}],
    ['tonic', 'coffee', 'Espresso Tonic', 'Cà Phê Tonic', [['16oz', 6.5]], KIR, {desc: 'Espresso poured over tonic and ice. Bright, bitter, and fizzy.', ph: 1}],
    ['olong', 'tea', 'Oolong Milk Tea', 'Trà Sữa Ô Long', [['16oz', 5.75]], KIR, {desc: 'Roasted oolong steeped strong and finished with milk.', ph: 1}],
    ['matcha', 'tea', 'Matcha Latte', 'Trà Xanh Sữa', [['16oz', 6]], KIR, {desc: 'Stone-ground matcha whisked into milk over ice.', ph: 1}],
    ['panini', 'food', 'Panini', 'Bánh Mì Truyền Thống', [['Each', 8.5]], BOTH, {desc: 'A traditional Vietnamese sandwich, pressed hot until the bread crackles.', img: 'panini', wide: 1, fav: 1}],
    ['waffle', 'food', 'Pandan Bubble Waffle', 'Bánh Trứng Gà Non Lá Dứa', [['Each', 6.95]], BOTH, {desc: 'A pandan bubble waffle served with homemade whipped cream and toasted coconut.', img: 'banh-waffle', fav: 1}],
    ['snack', 'food', 'Snack of the Week', 'Ăn Vặt Theo Tuần', [['Each', 2.5]], BOTH, {desc: 'A small Vietnamese street snack that changes every week. Ask at the counter what is on.',}],
    ['pho-co', 'combo', 'Phố Cổ Combo', 'Bánh Mì và Cà Phê Sữa Đá', [['Combo', 13.25]], BOTH, {desc: 'A traditional pressed sandwich with a 16oz condensed milk coffee. Add phin table service for $1.99.', img: 'pho-co-combo', wide: 1, fav: 1}],
    ['flight', 'combo', '3 Coffee Flight', 'Cà Phê Muối, Trứng và Bạc Xỉu', [['Flight', 12]], BOTH, {desc: 'Salt coffee, egg coffee and bạc xỉu in three small glasses, so you do not have to choose. Add phin table service for $1.99.', img: 'flight', wide: 1, fav: 1}],
    ['cat-phin', 'catering', 'Phin Coffee Box', 'Serves 10', [['Box', 55]], BOTH, {desc: 'Condensed milk coffee for ten, with cups, ice and condensed milk on the side.', ph: 1}],
    ['cat-egg', 'catering', 'Egg Coffee Party Pack', 'Serves 12', [['Pack', 85]], BOTH, {desc: 'Egg coffee for twelve, whipped fresh and packed so the foam travels well.', ph: 1}],
    ['cat-banhmi', 'catering', 'Panini Platter', 'Serves 10', [['Platter', 80]], BOTH, {desc: 'Ten pressed sandwiches, halved and boxed for sharing.', ph: 1}],
    ['cat-office', 'catering', 'Office Morning', 'Coffee box and panini platter, serves 10', [['Package', 125]], BOTH, {desc: 'The Phin Coffee Box and the Panini Platter together, for a morning meeting of ten.', ph: 1}]
  ].map(([id, cat, en, vn, sizes, locs, x]) => ({id, cat, en, vn, sizes, locs, ...x}));
  // Subtitles with Vietnamese letters get the script font; English ones (catering) keep the body font.
  const isVi = t => /[\u00C0-\u00FF\u0102\u0103\u0110\u0111\u0128\u0129\u0168\u0169\u01A0\u01A1\u01AF\u01B0\u1EA0-\u1EF9]/.test(t);
  const vnLine = t => isVi(t) ? `<p class="vn" lang="vi">${esc(t)}</p>` : `<p class="vn en" lang="en">${esc(t)}</p>`;
  const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));

  const $ = s => root.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
  const money = n => '$' + n.toFixed(2);
  const short = n => (n % 1 ? n.toFixed(2) : String(n));
  const store = {get(k, d) { try { return JSON.parse(localStorage.getItem('36s-' + k)) ?? d; } catch { return d; } },
                 set(k, v) { try { localStorage.setItem('36s-' + k, JSON.stringify(v)); } catch {} }};

  const state = {cat: 'coffee',  // Billy (Dec 10): open on Coffee
 q: '', loc: store.get('loc', 'lyn'), cart: store.get('cart', []), size: {}};
  if (!LOC[state.loc]) state.loc = 'lyn';
  state.cart = state.cart.filter(l => byId[l.id]);

  const pic = (it, big) => {
    if (it.trio) return `<div class="pic trio">${it.trio.map(n => `<img src="${A}${n}.webp" alt="" width="529" height="560" loading="lazy">`).join('')}</div>`;
    if (it.img) return `<div class="pic${it.wide ? ' wide' : ''}"><img src="${A}${it.img}.webp" alt="${esc(it.en)}" width="529" height="560" ${big ? 'fetchpriority="high"' : 'loading="lazy"'}></div>`;
    return `<div class="pic"><svg class="ico" viewBox="0 0 64 64" aria-hidden="true"><use href="#${ICON[it.cat]}"/></svg></div>`;
  };
  // Billy (Dec 8): no category label; fan favourite is an icon only
  // Fan favourite (Billy, Dec 11): his woven bamboo heart (1 frame). The red plastic stool (3 boiling frames) is kept as an
  // alternative: set FAV_KIND = 'stool' to switch back.
  const FAV_KIND = 'heart';
  const FAV_ICON = `<span class="fav ${FAV_KIND}" role="img" aria-label="Fan favourite" title="Fan favourite">${FAV_KIND === 'stool' ? '<i></i><i></i><i></i>' : '<i></i>'}</span>`;
  const eyebrow = it => (it.fav ? FAV_ICON : '') + (it.ph ? '<p class="eyebrow"><span class="ph">Placeholder</span></p>' : '');
  const sizeOf = it => Math.min(state.size[it.id] ?? 0, it.sizes.length - 1);
  const sizes = it => {
    const si = sizeOf(it);
    return it.sizes.length > 1
      ? `<div class="sizes" role="group" aria-label="Size">${it.sizes.map(([s], i) => `<button type="button" data-size="${it.id}:${i}" aria-pressed="${i === si}">${esc(s)}</button>`).join('')}</div>`
      : /oz$/i.test(it.sizes[0][0]) ? `<div class="sizes"><span>${esc(it.sizes[0][0])}</span></div>` : '<div class="sizes none"></div>';
  };
  const addBtn = (it, word) => {
    const si = sizeOf(it), p = it.sizes[si][1];
    return `<button class="add" type="button" data-add="${it.id}" data-si="${si}" data-word="${word}" aria-label="${word} ${esc(it.en)}, ${esc(it.sizes[si][0])}, ${money(p)}">${word}<span class="ap">${money(p)}</span></button>`;
  };

  // Billy (Dec 10): no expand; the description sits between the Vietnamese line and a buy row
  // (size left, Add right). The featured item is the same card in the dark wood treatment.
  const card = it => `<article class="card${it.featured ? ' feat' : ''}" aria-labelledby="h-${it.id}" data-id="${it.id}">
      <div class="txt">${eyebrow(it)}<h2 class="disp" id="h-${it.id}">${esc(it.en)}</h2>${vnLine(it.vn)}
        <p class="desc">${esc(it.desc || '')}</p></div>
      <div class="pt">${pic(it, it.featured)}</div>
      <div class="buy">${sizes(it)}${addBtn(it, 'Add')}</div></article>`;
  const feature = card;

  function visible(cat) {
    const q = fold(state.q.trim());
    return ITEMS.filter(it => it.locs.includes(state.loc) && (cat === 'all' || it.cat === cat) &&
      (!q || fold(`${it.en} ${it.vn} ${it.cat} ${it.desc || ''}`).includes(q)));
  }

  const phoneMQ = matchMedia('(max-width:640px)');
  const seg = new RubberSegment($('#m36-chips'), {
    items: CATS.map(([value, label]) => ({value, label})), value: state.cat,
    onChange: v => { state.cat = v; root.querySelector('.bar').dataset.cat = v; renderGrid(); },
    trackColor: '#EDE3DB', thumbColor: '#FFFBF7', textColor: '#333132', activeTextColor: '#333132',
    size: 'md', height: 46, font: 14, pad: 14, radius: 12, inset: 3,
    equalSlots: !phoneMQ.matches, stretch: 100, squash: 3, speed: 1, glide: 75, draggable: true,
    motionBlur: true, fps: 24, shutter: 180, samples: 6, ariaLabel: 'Filter by category'
  });
  phoneMQ.addEventListener('change', m => { seg.root.toggleAttribute('data-equal', !m.matches); seg.measure(); });
  // Pinned toolbar: on phones only the filter row stays visible, tucked under any fixed nav (--m36-top).
  // While pinned, the bar's background also extends up behind that nav so cards don't show through it.
  const barEl = root.querySelector('.bar');
  barEl.dataset.cat = state.cat;
  const pin = () => {
    barEl.style.top = phoneMQ.matches ? `calc(var(--m36-top, 0px) - ${root.querySelector('.fwrap').offsetTop - 8}px)` : '';
    const t = parseFloat(getComputedStyle(barEl).top) || 0;
    barEl.classList.toggle('stuck', barEl.getBoundingClientRect().top <= t + 1 && scrollY > 0);
  };
  pin();
  addEventListener('scroll', pin, {passive: true});
  addEventListener('resize', pin);
  phoneMQ.addEventListener('change', pin);
  function renderChips() {}

  /* Motion: Animated Content (React Bits, reactbits.dev/animations/animated-content) settings from Billy:
     distance 140, vertical, duration 1.1s, expo.out, blur 4px, stagger 0.08s, threshold 0.1, once.
     Re-implemented with the Web Animations API (no GSAP). Filter changes reuse the same language:
     cards that stay glide to their new slot (FLIP), new ones rise in, removed ones use the disappear move. */
  const M = {distance: 140, dur: 1100, ease: 'cubic-bezier(0.16, 1, 0.3, 1)', blur: 4, stagger: 80, out: 650, outEase: 'cubic-bezier(0.5, 0, 0.75, 0)', enterAfterExit: 220};
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const grid = $('#m36-grid');
  const nodes = new Map();
  const toEl = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const live = () => [...grid.children].filter(el => !el.dataset.leaving);

  function reveal(els, offset = 0) {
    els.sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1).forEach((el, i) => {
      el.classList.remove('pre');
      if (still()) return;
      el.animate([{translate: `0 ${M.distance}px`, opacity: 0, filter: `blur(${M.blur}px)`}, {translate: '0 0', opacity: 1, filter: 'blur(0px)'}],
        {duration: M.dur, easing: M.ease, delay: offset + Math.min(i, 10) * M.stagger, fill: 'backwards'});
    });
  }
  let batch = [], batchRaf = 0;
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); batch.push(e.target); }
    if (batch.length && !batchRaf) batchRaf = requestAnimationFrame(() => { reveal(batch); batch = []; batchRaf = 0; });
  }, {rootMargin: '0px 0px -10% 0px', threshold: 0});
  const inView = r => r.top < innerHeight * 0.9 && r.bottom > 0;

  // When a filter makes the page shorter than where you are scrolled, the browser would snap you up.
  // Instead, hold the old height, glide up to the top of the menu, then let the page shrink.
  let holdT = 0;
  function releaseHold() { clearTimeout(holdT); grid.style.minHeight = ''; removeEventListener('scrollend', releaseHold); }
  function glideToMenu(oldH) {
    // The grid is still held at its old height here, so the scroll position has not been clamped yet.
    const kids = live();
    const natural = kids.length ? Math.max(...kids.map(c => c.offsetTop + c.offsetHeight)) + parseFloat(getComputedStyle(grid).paddingBottom) : 0;
    // Measure from layout boxes, not scrollHeight: cards that are leaving are absolutely placed and would inflate it.
    const gr = grid.getBoundingClientRect(), tail = document.body.getBoundingClientRect().bottom - gr.bottom;
    const newMax = gr.top + scrollY + natural + tail - innerHeight;
    const bar = root.querySelector('.bar');
    const pinned = bar.offsetHeight + (parseFloat(getComputedStyle(bar).top) || 0);
    const target = Math.max(0, Math.min(newMax, grid.getBoundingClientRect().top + scrollY - pinned - 14));
    if (scrollY <= newMax + 1) { releaseHold(); return; }
    clearTimeout(holdT);
    scrollTo({top: target, behavior: still() ? 'instant' : 'smooth'});
    addEventListener('scrollend', releaseHold, {once: true});
    holdT = setTimeout(releaseHold, 1600);
  }

  function renderGrid() {
    const oldH = grid.offsetHeight;
    grid.style.minHeight = oldH + 'px';
    const list = visible(state.cat);
    const showFeat = !state.q.trim() && (state.cat === 'all' || state.cat === 'coffee');
    let want;
    if (!list.length) {
      const elsewhere = state.q.trim() && ITEMS.some(it => !it.locs.includes(state.loc) && fold(`${it.en} ${it.vn} ${it.cat}`).includes(fold(state.q.trim())));
      const other = state.loc === 'lyn' ? 'kir' : 'lyn';
      const what = state.q.trim() ? `“${esc(state.q.trim())}”` : esc(CATS.find(c => c[0] === state.cat)[1].toLowerCase());
      const html = `<div class="empty"><p>No ${what} at ${LOC[state.loc].name} right now.</p>
        ${elsewhere || (!state.q.trim() && ITEMS.some(it => it.cat === state.cat && it.locs.includes(other))) ? `<button type="button" data-switch="${other}">See ${LOC[other].name}</button>` : ''}
        <button type="button" data-clear>Show everything</button></div>`;
      const key = 'empty:' + html;
      if (!nodes.has(key)) nodes.set(key, toEl(html));
      want = [key];
    } else {
      want = list.map(it => {
        const key = showFeat && it.featured ? it.id + ':feat' : it.id;
        if (!nodes.has(key)) nodes.set(key, toEl(showFeat && it.featured ? feature(it) : card(it)));
        return key;
      });
    }
    $('#m36-status').textContent = list.length ? `${list.length} item${list.length === 1 ? '' : 's'} shown` : 'No items match';
    const wantEls = want.map(k => nodes.get(k));
    const before = live();
    const first = new Map(before.map(el => [el, el.getBoundingClientRect()]));
    const g = grid.getBoundingClientRect();

    // Leaving: freeze where they are, then drop away (the entrance in reverse), one after another.
    let k = 0;
    for (const el of before) {
      if (wantEls.includes(el)) continue;
      io.unobserve(el);
      if (still() || el.classList.contains('pre')) { el.remove(); el.classList.remove('pre'); continue; }
      const r = first.get(el);
      el.getAnimations().forEach(a => a.cancel());
      Object.assign(el.style, {position: 'absolute', left: r.left - g.left + 'px', top: r.top - g.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, pointerEvents: 'none', zIndex: -1});
      el.dataset.leaving = '1';
      const out = el.animate([
        {translate: '0 0', opacity: 1, filter: 'blur(0px)'},
        {opacity: 1, offset: 0.45},
        {translate: `0 ${M.distance}px`, opacity: 0, filter: `blur(${M.blur}px)`}],
        {duration: M.out, easing: M.outEase, delay: Math.min(k++, 6) * M.stagger * 0.5, fill: 'both'});
      out.finished.then(() => { out.cancel(); el.remove(); el.removeAttribute('style'); delete el.dataset.leaving; }).catch(() => {});
    }
    // Reset any card coming back (mid-exit or parked): clear its exit pose so it can enter cleanly.
    for (const el of wantEls) {
      if (first.has(el)) continue;
      el.getAnimations().forEach(a => a.cancel());
      el.removeAttribute('style'); delete el.dataset.leaving; el.classList.remove('pre');
    }
    // Place the wanted cards in order (moving a node keeps its state, like the chosen size).
    wantEls.forEach(el => grid.appendChild(el));

    let i = 0;
    const entering = [];
    for (const el of wantEls) {
      const was = first.get(el);
      if (!was) {
        if (still()) continue;
        if (inView(el.getBoundingClientRect())) entering.push(el);
        else { el.classList.add('pre'); io.observe(el); }
        continue;
      }
      if (el.classList.contains('pre')) {
        if (inView(el.getBoundingClientRect())) { io.unobserve(el); entering.push(el); }
        continue;
      }
      if (still()) continue;
      el.getAnimations().filter(a => a.id === 'move').forEach(a => a.cancel());
      const now = el.getBoundingClientRect();
      const dx = was.left - now.left, dy = was.top - now.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      const a = el.animate([{transform: `translate(${dx}px, ${dy}px)`}, {transform: 'none'}],
        {duration: M.dur, easing: M.ease, delay: Math.min(i++, 6) * M.stagger * 0.5, fill: 'backwards'});
      a.id = 'move';
    }
    reveal(entering, k ? M.enterAfterExit : 0);
    glideToMenu(oldH);
  }


  /* Accordion: tap a card's title or picture to open it into the featured layout (same card colour).
     The card resizes and every other card glides to its new slot with the same expo motion. */
  function setOpen(el, on) {
    el.classList.toggle('open', on);
    el.querySelector('.tt')?.setAttribute('aria-expanded', String(on));
  }
  // Bring an opened card to the top of the view, just under the part of the toolbar that stays pinned.
  function scrollToCard(pageTop) {
    const bar = root.querySelector('.bar');
    const pinned = bar.offsetHeight + (parseFloat(getComputedStyle(bar).top) || 0);
    const max = document.documentElement.scrollHeight - innerHeight;
    const top = Math.min(max, Math.max(0, pageTop - pinned - 14));
    scrollTo({top, behavior: still() ? 'instant' : 'smooth'});
  }
  function toggleCard(el) {
    const others = live();
    const first = new Map(others.map(e => [e, e.getBoundingClientRect()]));
    const prev = others.find(e => e !== el && e.classList.contains('open'));
    if (prev) setOpen(prev, false);
    const opening = !el.classList.contains('open');
    setOpen(el, opening);
    // Final resting place of the opened card, read before any motion starts.
    const landTop = el.getBoundingClientRect().top + scrollY;
    if (opening) scrollToCard(landTop);
    if (still()) return;
    let i = 0;
    for (const e of others) {
      if (e.classList.contains('pre')) continue;
      e.getAnimations().filter(a => a.id === 'move' || a.id === 'size').forEach(a => a.cancel());
      const a = first.get(e), b = e.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      const resized = e === el || e === prev;
      if (!resized && Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      const anim = resized
        ? e.animate([{transform: `translate(${dx}px, ${dy}px)`, width: a.width + 'px', height: a.height + 'px'}, {transform: 'none', width: b.width + 'px', height: b.height + 'px'}],
            {duration: M.dur, easing: M.ease})
        : e.animate([{transform: `translate(${dx}px, ${dy}px)`}, {transform: 'none'}],
            {duration: M.dur, easing: M.ease, delay: Math.min(i++, 6) * M.stagger * 0.4, fill: 'backwards'});
      anim.id = resized ? 'size' : 'move';
      if (resized) {
        e.style.zIndex = e === el ? 3 : 2;
        anim.finished.then(() => { e.style.zIndex = ''; }).catch(() => {});
      }
    }
  }
  void toggleCard; // accordion retired (Billy, Dec 10)

  function firstPaint() {
    renderGrid();
    if (still()) return;
    live().forEach(el => { el.getAnimations().forEach(a => a.cancel()); el.classList.add('pre'); io.observe(el); });
  }

  function render() { renderChips(); renderGrid(); }

  function setLoc(v) {
    state.loc = v; store.set('loc', v);
    $('#m36-loc').value = $('#m36-loc2').value = v;
    $('#m36-where').textContent = LOC[v].where;
    render(); renderCart();
  }

  /* cart */
  const avail = l => byId[l.id].locs.includes(state.loc);
  function saveCart() { store.set('cart', state.cart); }
  function addToCart(id, si) {
    const it = byId[id];
    si = si ?? 0;
    const hit = state.cart.find(l => l.id === id && l.si === si);
    if (hit) hit.qty++; else state.cart.push({id, si, qty: 1});
    saveCart(); renderCart();
    const c = $('#m36-count'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  }
  function renderCart() {
    const n = state.cart.reduce((a, l) => a + l.qty, 0);
    $('#m36-count').textContent = n;
    opts.onCount && opts.onCount(n);
    $('#m36-cartbtn').setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`);
    const lines = $('#m36-lines');
    if (!state.cart.length) {
      lines.innerHTML = `<li class="dempty"><p>Your cart is empty.</p><button type="button" data-browse>Browse the menu</button></li>`;
    } else {
      lines.innerHTML = state.cart.map((l, i) => {
        const it = byId[l.id], ok = avail(l), p = it.sizes[l.si][1] * l.qty;
        const th = it.img || it.trio ? `<img src="${A}${it.trio ? it.trio[0] : it.img}.webp" alt="">` : `<svg viewBox="0 0 64 64"><use href="#${ICON[it.cat]}"/></svg>`;
        return `<li class="line${ok ? '' : ' na'}"><div class="th">${th}</div>
          <div><h3>${esc(it.en)}</h3><div class="meta">
            ${it.sizes.length > 1 ? `<select data-li="${i}" aria-label="Size for ${esc(it.en)}">${it.sizes.map(([s, pr], k) => `<option value="${k}"${k === l.si ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>` : `<span style="font-size:13px;color:var(--mute)">${esc(it.sizes[0][0])}</span>`}
            <span class="step"><button type="button" data-dec="${i}" aria-label="One fewer">−</button><span>${l.qty}</span><button type="button" data-inc="${i}" aria-label="One more">+</button></span>
          </div></div>
          <div><div class="lp">${ok ? money(p) : '—'}</div><button class="rm" type="button" data-rm="${i}">Remove</button></div>
          ${ok ? '' : `<p class="na-msg">Not available at ${LOC[state.loc].name}. Switch location or remove it.</p>`}</li>`;
      }).join('');
    }
    const sub = state.cart.filter(avail).reduce((a, l) => a + byId[l.id].sizes[l.si][1] * l.qty, 0);
    $('#m36-sub').textContent = money(sub);
    $('#m36-co').disabled = !state.cart.some(avail);
    $('#m36-co').textContent = sub ? `Checkout, pick up at ${LOC[state.loc].name}` : 'Checkout';
    $('#m36-msg').textContent = '';
  }

  /* events */
  const dlg = $('#m36-cart');
  /* Search (Billy, Dec 10): a magnifier by default. Tapping it expands the field while the filters and the
     location fold down to just their icons. Tapping the filter icon, ×, or Esc closes it and clears the query. */
  const fw = root.querySelector('.fwrap'), locBox = root.querySelector('.bar .loc'), qEl = $('#m36-q'), sbtn = root.querySelector('.sbtn');
  const fold36 = (el, on) => {   // animate an element's width between its natural size and a 46px icon
    const w = el.getBoundingClientRect().width;
    el.getAnimations().forEach(a => a.cancel());
    if (on) { el.dataset.full = w; el.style.flex = '0 0 auto'; el.style.width = w + 'px'; el.offsetWidth; el.style.width = '46px'; }
    else {
      const full = +el.dataset.full || w; el.style.width = w + 'px'; el.offsetWidth; el.style.width = full + 'px';
      const done = e => { if (e && e.target !== el) return; el.removeEventListener('transitionend', done); if (!barEl.classList.contains('searching')) { el.style.width = ''; el.style.flex = ''; seg.measure(); pin(); } };
      el.addEventListener('transitionend', done); setTimeout(done, still() ? 0 : 700);
    }
  };
  function setSearch(on) {
    if (barEl.classList.contains('searching') === on) return;
    if (!on) {   // reopen the filter row: its natural width is measured with the field shrunk again
      barEl.classList.remove('searching');
      [fw, locBox].forEach(el => fold36(el, false));
      if (state.q) { state.q = ''; qEl.value = ''; render(); }
    } else {
      [fw, locBox].forEach(el => fold36(el, true));
      barEl.classList.add('searching');
      setTimeout(() => qEl.focus({preventScroll: true}), still() ? 0 : 120);
    }
    sbtn.setAttribute('aria-expanded', String(on));
    qEl.tabIndex = on ? 0 : -1; root.querySelector('.sx').tabIndex = on ? 0 : -1; root.querySelector('.fbtn').tabIndex = on ? 0 : -1;
    requestAnimationFrame(pin);
  }
  sbtn.addEventListener('click', () => barEl.classList.contains('searching') ? qEl.focus() : setSearch(true));
  root.querySelector('.sx').addEventListener('click', () => { setSearch(false); sbtn.focus(); });
  root.querySelector('.fbtn').addEventListener('click', () => setSearch(false));
  qEl.addEventListener('input', e => { state.q = e.target.value; render(); });
  qEl.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); setSearch(false); sbtn.focus(); } });
  addEventListener('keydown', e => {
    if (e.key === '/' && !dlg.open && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); setSearch(true); qEl.focus(); }
  });
  $('#m36-loc').addEventListener('change', e => setLoc(e.target.value));
  $('#m36-loc2').addEventListener('change', e => setLoc(e.target.value));
  $('#m36-grid').addEventListener('click', e => {
    const s = e.target.closest('[data-size]');
    if (s) {
      const [id, i] = s.dataset.size.split(':'); state.size[id] = +i;
      s.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === s));
      const a = s.closest('.buy').querySelector('.add');
      a.outerHTML = addBtn(byId[id], a.dataset.word);
      return;
    }
    const a = e.target.closest('[data-add]');
    if (a) {
      addToCart(a.dataset.add, a.dataset.si != null ? +a.dataset.si : 0);
      const label = a.innerHTML; a.classList.add('done'); a.firstChild.textContent = 'Added';
      setTimeout(() => { if (a.isConnected) { a.classList.remove('done'); a.innerHTML = label; } }, 1100);
      return;
    }
    const sw = e.target.closest('[data-switch]'); if (sw) { setLoc(sw.dataset.switch); return; }
    if (e.target.closest('[data-clear]')) { setSearch(false); state.q = ''; qEl.value = ''; state.cat = 'all'; seg.set('all'); render(); }
  });
  $('#m36-cartbtn').addEventListener('click', () => { renderCart(); dlg.showModal(); });
  $('#m36-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('#m36-lines').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.browse != null) { dlg.close(); root.querySelector('.bar').scrollIntoView({behavior: still() ? 'instant' : 'smooth'}); return; }
    const i = +(t.dataset.inc ?? t.dataset.dec ?? t.dataset.rm);
    if (t.dataset.inc != null) state.cart[i].qty++;
    else if (t.dataset.dec != null) { if (--state.cart[i].qty < 1) state.cart.splice(i, 1); }
    else if (t.dataset.rm != null) state.cart.splice(i, 1);
    saveCart(); renderCart();
  });
  $('#m36-lines').addEventListener('change', e => {
    const s = e.target.closest('select[data-li]'); if (!s) return;
    const l = state.cart[+s.dataset.li], si = +s.value;
    const twin = state.cart.find(o => o !== l && o.id === l.id && o.si === si);
    if (twin) { twin.qty += l.qty; state.cart.splice(+s.dataset.li, 1); } else l.si = si;
    saveCart(); renderCart();
  });
  $('#m36-co').addEventListener('click', () => { $('#m36-msg').textContent = 'Checkout is not connected yet in this preview.'; });

  $('#m36-loc').value = $('#m36-loc2').value = state.loc;
  $('#m36-where').textContent = LOC[state.loc].where;
  renderChips(); firstPaint(); renderCart();

  sketchCards(root);

  return {openCart: () => { renderCart(); dlg.showModal(); }, count: () => state.cart.reduce((a, l) => a + l.qty, 0)};
  }

  // Hand-drawn card borders that "boil": 3 jittered frames swapped ~7.5 times a second (Billy, Dec 8).
  function sketchCards(root, sel = '.card') {
    const NS = 'http://www.w3.org/2000/svg';
    const R = 20, FRAMES = 3;
    function rnd(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s >>> 0) / 4294967296)); }
    function perimeter(w, h, step) {
      const pts = [], r = Math.min(R, w / 2, h / 2);
      const segs = [[r, 0, w - r, 0], ['arc', w - r, r, -Math.PI / 2, 0], [w, r, w, h - r], ['arc', w - r, h - r, 0, Math.PI / 2],
        [w - r, h, r, h], ['arc', r, h - r, Math.PI / 2, Math.PI], [0, h - r, 0, r], ['arc', r, r, Math.PI, Math.PI * 1.5]];
      for (const s of segs) {
        if (s[0] === 'arc') { const n = Math.max(3, Math.round(r * 1.6 / step)); for (let i = 0; i < n; i++) { const a = s[3] + (s[4] - s[3]) * i / n; pts.push([s[1] + r * Math.cos(a), s[2] + r * Math.sin(a), Math.cos(a), Math.sin(a)]); } }
        else { const L = Math.hypot(s[2] - s[0], s[3] - s[1]), n = Math.max(1, Math.round(L / step)), nx = (s[3] - s[1]) / L, ny = -(s[2] - s[0]) / L;
          for (let i = 0; i < n; i++) pts.push([s[0] + (s[2] - s[0]) * i / n, s[1] + (s[3] - s[1]) * i / n, -nx, -ny]); }
      }
      return pts;
    }
    function pass(P, rand, amp, cover, startAt) {
      const N = P.length, k = [1, 2, 3, 5].map(f => [f * (1 + rand() * 3), rand() * 6.28, amp / Math.sqrt(f)]);
      const len = Math.round(N * cover), s0 = Math.floor(startAt * N);
      let d = '';
      for (let i = 0; i <= len; i++) {
        const p = P[(s0 + i) % N], t = i / N;
        let o = 0; for (const [f, ph, a] of k) o += a * Math.sin(t * 6.283 * f + ph);
        const lift = Math.min(1, i / 6, (len - i) / 6); // pen eases in/out
        o += (1 - lift) * 1.6;
        d += (i ? 'L' : 'M') + (p[0] + p[2] * o).toFixed(1) + ' ' + (p[1] + p[3] * o).toFixed(1);
      }
      return d;
    }
    function seg(a, b, rand, amp, over) { // wobbly straight pen line from a to b, extended by `over` px at both ends
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, n = Math.max(2, Math.round(L / 6));
      const ph = rand() * 6.28, f = 1 + rand() * 2, o1 = over * (0.4 + rand() * 0.8), o2 = over * (0.4 + rand() * 0.8);
      let d = '';
      for (let i = 0; i <= n; i++) {
        const t = i / n, s = -o1 + (L + o1 + o2) * t, o = amp * Math.sin(t * 6.283 * f + ph) + amp * 0.5 * Math.sin(t * 17 + ph * 2);
        d += (i ? 'L' : 'M') + (a[0] + ux * s - uy * o).toFixed(1) + ' ' + (a[1] + uy * s + ux * o).toFixed(1);
      }
      return d;
    }
    function hatch(w, h, rand) { // short diagonal shading strokes along the bottom-right corner
      let d = ''; const n = 7 + Math.floor(rand() * 6), x0 = w - 18 - rand() * w * 0.3;
      for (let i = 0; i < n; i++) { const x = x0 + i * 6 + rand() * 1.5, l = 7 + rand() * 4; if (x > w - 8) break; d += `M${x.toFixed(1)} ${(h - 3).toFixed(1)}L${(x - l * 0.6).toFixed(1)} ${(h - 3 - l).toFixed(1)}`; }
      const y0 = h - 18 - rand() * h * 0.25;
      for (let i = 0; i < n; i++) { const y = y0 + i * 6 + rand() * 1.5, l = 7 + rand() * 4; if (y > h - 10) break; d += `M${(w - 3).toFixed(1)} ${y.toFixed(1)}L${(w - 3 - l * 0.6).toFixed(1)} ${(y - l).toFixed(1)}`; }
      return d;
    }
    const M = 6;
    function draw(card) {
      const w0 = card.offsetWidth, h0 = card.offsetHeight;
      if (!w0 || !h0 || (card._skW === w0 && card._skH === h0)) return;
      card._skW = w0; card._skH = h0;
      let svg = card.querySelector(':scope > svg.sk');
      if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'sk'); svg.setAttribute('aria-hidden', 'true'); card.prepend(svg); }
      svg.setAttribute('viewBox', `${-M} ${-M} ${w0} ${h0}`);
      const w = w0 - 2 * M, h = h0 - 2 * M, P = perimeter(w, h, 5);
      const base = (card.dataset.id || '').split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
      // One look everywhere (Billy): pencil underdrawing, then the ink line with a partial retrace; small per-card differences from the seed.
      card.dataset.sk = 0;
      const pr = rnd(base * 7 + 3), amp = 0.9 + pr() * 0.45, pStart = pr(), pAmp = 1.6 + pr() * 0.8;
      let html = '';
      for (let f = 0; f < FRAMES; f++) {
        const rand = rnd(base + f * 977);
        html += `<g><path d="${pass(P, rand, amp, 1.03, rand())}"/>` +
          `<path class="p" d="${pass(P, rand, pAmp, 1.06, pStart)}"/>` +
          `<path class="b" d="${pass(P, rand, amp * 1.5, 0.3 + rand() * 0.3, rand())}"/></g>`;
      }
      svg.innerHTML = html;
    }
    const ro = new ResizeObserver(es => es.forEach(e => draw(e.target)));
    const seen = new WeakSet();
    const scan = () => root.querySelectorAll(sel).forEach(c => { if (!seen.has(c)) { seen.add(c); ro.observe(c); draw(c); } });
    new MutationObserver(scan).observe(root, {childList: true, subtree: true});
    scan();
  }

  global.M36Menu = {mount, sketch: sketchCards};
})(window);
