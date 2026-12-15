/* Brand pack: 36 Streets. Everything brand-specific lives here; the app reads only these values.
   A new brand = a new folder like this one (brand.js + its assets), no app code changes. */
{
const W = '#FFFBF7', Y = '#FBAB1A', C = '#333132', N = '#3A5276', R = '#AB221C', CR = '#FAF1EC';
(window.BRANDS = window.BRANDS || {})['36streets'] = {
  name: '36 Streets',
  fontsCss: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;1,400family=Be+Vietnam+Pro:wght@400;500;600&family=Bebas+Neue&family=Dela+Gothic+One&family=Licorice&family=Work+Sans:wght@700&display=block',
  fonts: {display: '"Dela Gothic One",sans-serif', script: 'Licorice,cursive', body: '"Be Vietnam Pro",sans-serif', label: '"Work Sans",sans-serif', tag: '"Bebas Neue",sans-serif'},   // tag: the brand line, in the site's stand-in for the logo wordmark
  fontLoads: ['1em "Dela Gothic One"', '1em "Bebas Neue"', '1em Licorice', '1em "Be Vietnam Pro"', '600 1em "Be Vietnam Pro"', '700 1em "Work Sans"'],
  fontSample: 'Cà Phê Trứng Đồ ăn Thực đơn ABC 0123',
  displayShadow: '.07em',                 // hand-painted sign: hard offset shadow, white on light grounds, black .55 on dark
  // rule: the script font only on Vietnamese text; anything else falls back to the body font
  scriptTest: /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i,
  secondLanguage: false,               // Billy, Dec 11: Vietnamese lines off on menu boards (cluttered)
  wideImages: ['panini', 'flight', 'pho-co-combo', 'cat-platter', 'cat-office'],
  drinkCats: ['coffee', 'tea'], drinkRef: 560,          // drink canvases: 529 wide, cup base 60px above the bottom
  drinkHeights: {bo: 619, oolong: 571, matcha: 577, tonic: 574},
  /* Real-world size of each picture (cm per picture pixel), so products keep true proportions to each other in promos.
     Drink canvases are normalised: glass 410px wide = the faceted 250 ml tumbler, 86 mm across x 90 mm tall (Duralex
     Picardie spec). Panini and waffle are measured against that glass in the Egg-bubble-panini promo, and the panini is
     cross-checked in the Pho co combo photo (glass 143px, two halves 342px = 20.6 cm). Flight + combo trays: glass width. */
  realScale: {drink: 8.6 / 410, panini: .0292, 'banh-waffle': .0391, flight: .0597, 'pho-co-combo': .060, snack: .043,
    'cat-phin': .060, 'cat-egg': .065, 'cat-platter': .072, 'cat-office': .070},
  uploadWidth: 9,   // cm: an owner's own picture is treated as glass-sized until they nudge it
  title: 'Menu', titleScript: 'Thực đơn', badge: 'Fan favourite', badgeImg: 'heart-0.webp',
  sampleNote: 'Items and prices come from the Lynnwood menu board on the website; Kirkland-only items and catering use placeholder prices.',
  textures: {plaster: 'wall-plaster-768.webp', leafA: 'shadow-a.webp', leafB: 'shadow-c.webp', wood: ['wood-0.webp', 'wood-1.webp', 'wood-2.webp'], paper: 'paper-rip.webp', paperFill: '#EBE8E0'},   // paper: torn strip, paper above the rip, seamless 1464px repeat   // wood: white pen ink on alpha, 3 boil frames
  // background illustrations: the website's line-drawn Lotties (3840x2160, stroke-only, recoloured by the theme in CSS).
  // Each file draws itself in from frame 0 to `rest`; `loop` = it has its own ambient motion from rest to the end (the spinning hats)
  tagline: [['One', 'Farm'], ['One', 'Sip'], ['One', 'Family']],
  stamp: {text: 'Vietnam', ring: R, fig: N, bg: W, dark: {ring: CR, fig: Y}},   // bg: cream disc so it never gets lost (Billy)   // the price stamp from the Coffee Flight poster
  paperInk: {tk: C},                    // on torn paper (2-tone): theme colours that don't read on the paper fall back to charcoal
  illoStroke: .0019,   // illustration line weight as a share of the frame's short side (about 2px on a 1080p screen)
  illustrations: [
    {id: 'xichlo', n: 'Xích lô', file: 'illo-xichlo.json', rest: 96, drop: [0, 1, 2, 3, 4, 5], dropAt: [24, 9]},
    {id: 'nonla', n: 'Nón lá', file: 'illo-nonla.json', rest: 60, loop: true},
    {id: 'denlong', n: 'Lanterns + stools', file: 'illo-denlong.json', rest: 66},
    {id: 'ngocson', n: 'Ngọc Sơn + Văn Miếu', file: 'illo-ngocson.json', rest: 60}
  ],
  // passing shadows from the website hero: sprite sheets of side-view silhouettes facing right, 12fps loops.
  // nat = stride in heights/s, hm = real height (m), v = walking speed (m/s), d = metres from the wall
  walkers: {
    ganh: {n: 'Shoulder-pole vendor', frames: 19, cols: 5, rows: 4, ar: .9688, nat: .62, hm: 1.62, v: 1.05, d: [1.2, 4]},
    hoa: {n: 'Flower bicycle', frames: 9, cols: 3, rows: 3, ar: 1.1328, nat: .6, hm: 1.6, v: .95, d: [1.5, 4]},
    xichlo: {n: 'Cyclo', frames: 18, cols: 4, rows: 5, ar: 1.2812, nat: 1.0, hm: 1.75, v: 2.3, d: [3.5, 6.5]},
    xedap: {n: 'Bicycle', frames: 26, cols: 5, rows: 6, ar: 1.0703, nat: 1.35, hm: 1.72, v: 3.6, d: [3.5, 7]},
    kids: {n: 'Schoolkids', frames: 32, cols: 5, rows: 7, ar: 1.3047, nat: .74, hm: 1.35, v: 1.0, d: [1, 3.5]},
    aodai: {n: 'Ao dai walker', frames: 23, cols: 7, rows: 4, ar: .5781, nat: .68, hm: 1.62, v: 1.1, d: [1.2, 4]},
    sv: {n: 'Students', frames: 18, cols: 5, rows: 4, ar: 1.0, nat: .71, hm: 1.72, v: 1.2, d: [1.5, 4.5]},
    me: {n: 'Mother and child', frames: 21, cols: 5, rows: 5, ar: .8438, nat: .56, hm: 1.6, v: .9, d: [1.2, 4]},
    xedien: {n: 'E-bike', frames: 15, cols: 4, rows: 4, ar: 1.1094, nat: 2.6, hm: 1.6, v: 4.2, d: [3.5, 7]}
  },
  surfaces: {wood: [.11, .08, .07], plaster: [.35, .16, .22], shadow: ['#5b3b22', '#1c120b'], shadowAlpha: [.42, .5]},   // [colour ground, light ground, dark ground]
  // drip logo Lottie: crop box in comp pixels (x, y, w, h) and how each theme recolours it
  logo: {file: 'driplogo-2s.json', comp: [3840, 2160], crop: [1440, 500, 950, 1190],
    lockup: {mark: [1546, 524, 736, 736], word: [1474, 1464, 880, 198]},   // horizontal lockup: circle + wordmark
    recolor(d, th, paint, rgb) {
      for (const a of d.assets || []) if (a.layers) paint(a.layers, rgb(th.cu));
      for (const l of d.layers) { if (l.nm === 'Circle') paint(l.shapes, rgb(th.ci)); if (/^36 STREETS/.test(l.nm)) paint(l.shapes, rgb(th.wd)); }
    }},
  defaults: {on: i => i.cat !== 'catering', featured: ['trung', 'flight', 'muoi', 'panini']},
  cats: {coffee: ['Coffee', 'Cà phê'], tea: ['Tea', 'Trà'], food: ['Food', 'Đồ ăn'], combo: ['Combos', ''], catering: ['Catering', 'Đặt tiệc']},
  // [id, category, name, second-language name, sizes, picture, description]
  items: [
  ['trung', 'coffee', 'Egg Coffee', 'Cà Phê Trứng', [['12oz', 6], ['16oz', 6.75]], 'ca-phe-trung', 'Phin coffee, whipped egg yolk, condensed milk'],
  ['sua-da', 'coffee', 'Condensed Milk Coffee', 'Cà Phê Sữa Đá', [['12oz', 5.25], ['16oz', 6]], 'ca-phe-sua-da', 'Phin coffee, condensed milk, ice'],
  ['muoi', 'coffee', 'Salt Coffee', 'Cà Phê Muối', [['12oz', 6], ['16oz', 6.75]], 'ca-phe-muoi', 'Phin coffee, salted cream, condensed milk'],
  ['dua', 'coffee', 'Coconut Coffee', 'Cà Phê Dừa', [['16oz', 6.75]], 'ca-phe-dua', 'Iced coffee, coconut cream, toasted coconut'],
  ['bac-xiu', 'coffee', 'Condensed Milk Latte', 'Bạc Xỉu', [['12oz', 5.5], ['16oz', 6.25]], 'bac-xiu', 'Milk, condensed milk, a little phin coffee, ice'],
  ['sua-chua', 'coffee', 'Homemade Yogurt Coffee', 'Cà Phê Sữa Chua', [['16oz', 7]], 'ca-phe-sua-chua', 'Homemade yogurt, phin coffee'],
  ['bo', 'coffee', 'Avocado Coffee', 'Cà Phê Bơ', [['16oz', 7.25]], 'bo', 'Avocado, condensed milk, phin coffee'],
  ['tonic', 'coffee', 'Espresso Tonic', 'Cà Phê Tonic', [['16oz', 6.5]], 'tonic', 'Espresso, tonic water, ice'],
  ['olong', 'tea', 'Oolong Milk Tea', 'Trà Sữa Ô Long', [['16oz', 5.75]], 'oolong', 'Roasted oolong tea, milk'],
  ['matcha', 'tea', 'Matcha Latte', 'Trà Xanh Sữa', [['16oz', 6]], 'matcha', 'Matcha, milk, ice'],
  ['panini', 'food', 'Panini', 'Bánh Mì Truyền Thống', [['Each', 8.5]], 'panini', 'Pressed Vietnamese-style sandwich'],
  ['waffle', 'food', 'Pandan Bubble Waffle', 'Bánh Trứng Gà Non Lá Dứa', [['Each', 6.95]], 'banh-waffle', 'Pandan waffle, whipped cream, toasted coconut'],
  ['snack', 'food', 'Snack of the Week', 'Ăn Vặt Theo Tuần', [['Each', 2.5]], 'snack', 'Changes every week'],
  ['pho-co', 'combo', 'Phố Cổ Combo', 'Bánh Mì và Cà Phê Sữa Đá', [['Combo', 13.25]], 'pho-co-combo', 'Panini + 16oz condensed milk coffee'],
  ['flight', 'combo', '3 Coffee Flight', 'Cà Phê Muối, Trứng và Bạc Xỉu', [['Flight', 12]], 'flight', 'Salt coffee, egg coffee, condensed milk latte'],
  ['cat-phin', 'catering', 'Phin Coffee Box', 'Serves 10', [['Box', 55]], 'cat-phin', 'Condensed milk coffee for 10, cups, ice'],
  ['cat-egg', 'catering', 'Egg Coffee Party Pack', 'Serves 12', [['Pack', 85]], 'cat-egg', 'Egg coffee for 12'],
  ['cat-platter', 'catering', 'Panini Platter', 'Serves 10', [['Platter', 80]], 'cat-platter', '10 pressed sandwiches, halved'],
  ['cat-office', 'catering', 'Office Morning', 'Serves 10', [['Package', 125]], 'cat-office', 'Phin Coffee Box + Panini Platter']
  ],

  // the 10 pairings from the Color combinations board: ground, text, heading, logo circle, cup, wordmark
  themes: [
  {n: 'Yellow wall, charcoal logo', g: Y, tk: C, hd: C, ci: C, cu: '#FFFFFF', wd: C},
  {n: 'Yellow wall, navy logo', g: Y, tk: C, hd: N, ci: N, cu: '#FFFFFF', wd: N},
  {n: 'Yellow wall, red logo', g: Y, tk: C, hd: R, ci: R, cu: CR, wd: R},
  {n: 'Tết red', g: R, tk: CR, hd: Y, ci: Y, cu: R, wd: Y, dark: 1},
  {n: 'Charcoal night', g: C, tk: CR, hd: Y, ci: Y, cu: C, wd: '#FFFFFF', dark: 1},
  {n: 'Navy, cream logo', g: N, tk: CR, hd: CR, ci: CR, cu: N, wd: CR, dark: 1},
  {n: 'Navy, yellow logo', g: N, tk: CR, hd: Y, ci: Y, cu: N, wd: Y, dark: 1},
  {n: 'Cream, navy logo', light: 1, g: W, tk: C, hd: N, ci: N, cu: CR, wd: N},
  {n: 'Cream, yellow logo', light: 1, g: W, tk: C, hd: C, ci: Y, cu: CR, wd: C},
  {n: 'Cream, yellow and charcoal', light: 1, g: W, tk: C, hd: C, ci: Y, cu: C, wd: C}
],
};
}
