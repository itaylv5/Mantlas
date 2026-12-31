// The jungle, in pixel art: flat silhouettes, a handful of inks, a low sun and a dithered sky. Art is drawn once from SVG into bitmaps, then one canvas composes every frame:
// sky, parallax trees, three stretches of trail, soil, light and particles.
// The mantis and the signs are page elements that share the same camera.
// Units: the visible scene is 600 units tall and the trail surface is at 530.
window.makeScene = (root, calm) => {
  const PACE = 20, TILE = 1800, FEET = 530, SOIL = 420;
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, R = (a, b) => a + r() * (b - a), n = v => v.toFixed(1);

  /* ---- art ---- */
  // spread() repeats things over the tile's edge so it loops. inside() keeps them clear of the edge, for one-off stretches
  const spread = (k, f, jitter = .5) => { let o = ''; for (let i = 0; i < k; i++) { const x = TILE * (i + .2 + r() * jitter) / k, seed = s; for (const X of [x - TILE, x, x + TILE]) if (X > -400 && X < TILE + 400) { s = seed; o += f(X, i) } } return o };
  const inside = (k, f, pad = 150) => { let o = ''; for (let i = 0; i < k; i++) o += f(pad + (TILE - 2 * pad) * (i + .15 + r() * .7) / k, i); return o };
  const HILL = '#d3b76c', TREE = '#a9a45a', DEEP = '#5f7f52', DARK = '#23483c', PATH = '#d99a4e', EARTH = '#2a2620';
  const leaf = (x, y, len, a, fat = .2) => `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" d="M0 0C${n(len * .3)} ${n(-len * fat)} ${n(len * .7)} ${n(-len * fat)} ${n(len)} 0C${n(len * .7)} ${n(len * fat * .5)} ${n(len * .3)} ${n(len * fat * .5)} 0 0Z"/>`;
  const fern = (x, y, size, k = 5) => { let o = ''; for (let i = 0; i < k; i++) o += leaf(x, y, size * R(.75, 1.05), -160 + 140 * i / (k - 1) + R(-5, 5)); return o };
  const palm = (x, y, size) => `<path d="M${n(x - 6)} ${n(y)}Q${n(x + 10)} ${n((y + 540) / 2)} ${n(x - 16)} 560H${n(x + 10)}Q${n(x + 24)} ${n((y + 540) / 2)} ${n(x + 6)} ${n(y)}Z"/>` + [-176, -146, -110, -70, -34, -4].map(a => leaf(x, y, size, a, .16)).join('');
  const trunk = (x, w) => `<path d="M${n(x - w)} -60C${n(x - w * .7)} 260 ${n(x - w * .8)} 440 ${n(x - w * 2)} 560H${n(x + w * 2)}C${n(x + w * .8)} 440 ${n(x + w * .7)} 260 ${n(x + w)} -60Z"/>`;
  const leaves = (y, size, k) => `<rect y="-60" width="${TILE}" height="${n(60 + y * .5)}"/>` + spread(k, x => { const q = size * R(.8, 1.2); return `<ellipse cx="${n(x)}" cy="${n(y * .45)}" rx="${n(q * 1.5)}" ry="${n(q * .6)}"/>` }, .6);
  const hills = (y, size, k) => spread(k, x => { const q = size * R(.8, 1.3); return `<ellipse cx="${n(x)}" cy="${n(y + q * .3)}" rx="${n(q * 1.9)}" ry="${n(q * .8)}"/>` }, .6) + `<rect y="${y}" width="${TILE}" height="${620 - y}"/>`;
  const vine = (x, len) => `<path d="M${n(x - 2)} -60Q${n(x + 16)} ${n(len * .5)} ${n(x)} ${n(len)}Q${n(x + 22)} ${n(len * .5)} ${n(x + 3)} -60Z"/>` + leaf(x, len - 4, 26, 74, .3);
  const cane = (x, w) => { let o = '', y = 560; while (y > -60) { const q = R(80, 104); o += `<rect x="${n(x - w / 2)}" y="${n(y - q)}" width="${n(w)}" height="${n(q - 5)}" rx="3"/>`; if (r() < .3 && y < 430) o += leaf(x, y, R(46, 70), r() < .5 ? -20 : 200, .13); y -= q } return o };
  const cap = (x, y, k, col) => `<path fill="#ecd9a6" d="M${n(x - 4 * k)} ${n(y)}L${n(x - 3 * k)} ${n(y - 22 * k)}H${n(x + 3 * k)}L${n(x + 4 * k)} ${n(y)}Z"/><path fill="${col}" d="M${n(x - 17 * k)} ${n(y - 18 * k)}C${n(x - 15 * k)} ${n(y - 42 * k)} ${n(x + 15 * k)} ${n(y - 42 * k)} ${n(x + 17 * k)} ${n(y - 18 * k)}Z"/>`;
  const caps = [], flat = (col, art) => `<g fill="${col}">${art}</g>`;
  const art = {
    far: () => flat(HILL, hills(430, 110, 5) + spread(3, x => palm(x, R(270, 330), 96))),
    mid: () => flat(TREE, spread(6, x => trunk(x, R(13, 19))) + leaves(70, 120, 6) + hills(486, 60, 8)),
    base: () => flat(DEEP, leaves(34, 120, 7) + hills(516, 18, 12)),
    leafy: () => flat(DARK, inside(3, x => trunk(x, R(26, 36))) + inside(3, x => vine(x, R(150, 230))) + inside(6, x => fern(x, 524, R(78, 118)))),
    reeds: () => flat(DARK, inside(9, x => cane(x, R(16, 24)), 110) + inside(3, x => fern(x, 524, R(66, 90)))),
    glow: () => flat(DARK, inside(2, x => trunk(x, R(40, 52)), 260) + inside(3, x => fern(x, 524, R(64, 90)))) + inside(5, (x, i) => { const k = R(2.2, 4.2), hot = i % 2; caps.push([x, 520 - 30 * k, k * 36, hot ? '240,150,80' : '130,210,190']); return cap(x, 524, k, hot ? '#c65a33' : '#3f8f85') }, 170),
    ground: () => `<rect x="-20" y="510" width="${TILE + 40}" height="60" fill="${PATH}"/><rect x="-20" y="510" width="${TILE + 40}" height="5" fill="#efc27a"/>` + flat(DEEP, spread(16, x => [-120, -92, -64].map(a => leaf(x, 514, R(15, 24), a, .18)).join(''))),
    soil: () => `<rect width="${TILE}" height="${SOIL}" fill="${EARTH}"/>` + flat('#4a3a2a', `<path d="M0 0H${TILE}V22Q${TILE * .875} 44 ${TILE * .75} 24T${TILE * .5} 24T${TILE * .25} 24T0 22Z"/>`) + flat('#38302a', spread(12, x => `<ellipse cx="${n(x)}" cy="${n(R(80, 380))}" rx="${n(R(10, 26))}" ry="${n(R(5, 11))}"/>`)),
  };
  // name: [top edge, height, detail]. Distant layers need fewer pixels
  const SPEC = { far: [-60, 660, .6], mid: [-60, 660, .75], base: [-60, 660, 1], leafy: [-60, 660, 1], reeds: [-60, 660, 1], glow: [-60, 660, 1], ground: [470, 96, 1], soil: [0, SOIL, .75] };
  const pics = {}, tiles = {};
  for (const k in SPEC) { const img = new Image(), [y, h] = SPEC[k]; img.onload = () => { pics[k] = img; raster(k); dirty = true }; img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${h}" viewBox="0 ${y} ${TILE} ${h}">${art[k]()}</svg>`) }

  /* ---- stage ----
     Everything is composed on a small canvas and shown enlarged, so one art pixel covers PX screen pixels. */
  root.innerHTML = '<canvas></canvas><div class="trail"></div>';
  const cv = root.firstChild, c = cv.getContext('2d', { alpha: false }), trail = root.lastChild, I = Math.round;
  let W = 1, H = 1, PX = 3, lw = 1, lh = 1, v = 1, dirty = true, T = 0;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const INKS = [HILL, TREE, DEEP, DARK, PATH, EARTH, '#efc27a', '#ecd9a6', '#c65a33', '#3f8f85', '#4a3a2a', '#38302a'].map(hex);
  // Snap smooth art to hard pixels: no soft edges, only the poster's own inks, a lit rim along the top of things
  const harden = (t, seed) => { const x = t.getContext('2d', { willReadFrequently: true }), img = x.getImageData(0, 0, t.width, t.height), d = img.data, w = t.width; let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) { d[i + 3] = 0; continue } let b = INKS[0], m = 1e9; for (const k of INKS) { const q = (k[0] - d[i]) ** 2 + (k[1] - d[i + 1]) ** 2 + (k[2] - d[i + 2]) ** 2; if (q < m) { m = q; b = k } } d[i] = b[0]; d[i + 1] = b[1]; d[i + 2] = b[2]; d[i + 3] = 255 }
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const open = i >= w * 4 && !d[i - w * 4 + 3], f = open ? 1.22 : rnd() < .035 ? .86 : 1; if (f !== 1) for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, d[i + k] * f) }
    x.putImageData(img, 0, 0) };
  const raster = k => { if (!pics[k]) return; const [, h] = SPEC[k], t = tiles[k] = tiles[k] || document.createElement('canvas'); t.width = Math.max(1, I(TILE * v)); t.height = Math.max(1, I(h * v)); t.getContext('2d', { willReadFrequently: true }).drawImage(pics[k], 0, 0, t.width, t.height); harden(t, 11) };
  // A critically damped spring: quick, smooth, never overshoots
  const spring = (x, w) => ({ x, v: 0, to: x, w, step(dt) { const f = this.x - this.to, q = (this.v + this.w * f) * dt, e = Math.exp(-this.w * dt); this.v = (this.v - this.w * q) * e; this.x = this.to + (f + q) * e; if (Math.abs(this.x - this.to) < .001 && Math.abs(this.v) < .001) { this.x = this.to; this.v = 0; return false } return true }, cut(v) { this.x = this.to = v; this.v = 0; dirty = true } });

  /* ---- light: sunset into deep night ---- */
  const KEY = [0, .3, .62, 1], SKY = [['#6d2f3c', '#c2543a', '#f0a653'], ['#3d2440', '#8f3f4a', '#dd7a45'], ['#101d2c', '#1d3a48', '#33615a'], ['#0b1522', '#152c3b', '#28504e']].map(a => a.map(hex));
  const TINT = [[60, 20, 40, .22], [44, 18, 50, .36], [10, 24, 46, .54], [6, 16, 40, .6]];
  const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t), up = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
  // The sky is nine flat bands, blended with a checkered dither
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], skyCv = document.createElement('canvas');
  const paintSky = sky => { const h = Math.max(1, I(560 * v)), x = skyCv.getContext('2d'); skyCv.width = 4; skyCv.height = lh; const img = x.createImageData(4, lh), N = 9; for (let y = 0; y < lh; y++) { const f = Math.min(1, y / h) * N; for (let a = 0; a < 4; a++) { const s = Math.min(N, Math.floor(f) + (f % 1 > (BAYER[y % 4 * 4 + a] + .5) / 16 ? 1 : 0)) / N, q = s < .55 ? mix(sky[0], sky[1], s / .55) : mix(sky[1], sky[2], (s - .55) / .45), i = (y * 4 + a) * 4; img.data[i] = q[0]; img.data[i + 1] = q[1]; img.data[i + 2] = q[2]; img.data[i + 3] = 255 } } x.putImageData(img, 0, 0); c.fillStyle = c.createPattern(skyCv, 'repeat-x'); c.fillRect(0, 0, lw, lh) };
  const disc = (x, y, q, col, a = 1, holes = false) => { c.fillStyle = col; c.globalAlpha = a; x = I(x); y = I(y); q = I(q); for (let j = -q; j <= q; j++) { const w = I(Math.sqrt(q * q - j * j + q * .6)); if (!holes) c.fillRect(x - w, y + j, w * 2 + 1, 1); else for (let i = -w + ((j + w) & 1); i <= w; i += 2) c.fillRect(x + i, y + j, 1, 1) } c.globalAlpha = 1 };

  /* ---- small moving things ---- */
  const bits = [], motes = Array.from({ length: 22 }, () => ({ x: r(), y: r(), z: .5 + r(), a: r() * 6.3, s: .4 + r() })), stars = Array.from({ length: 46 }, () => [r(), r() * .55, r() * 6.3]), flies = [0, 1].map(i => ({ o: i * 820 + 300, y: 230 + (i * 83) % 190, c: ['#f3e3b4', '#e4703a'][i], a: i * 1.7 }));
  const drawBits = dt => { for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t >= b.l) { bits.splice(i, 1); continue } b.vy += b.g * dt; b.vx *= 1 - 1.2 * dt; b.x += b.vx * dt; b.y += b.vy * dt; const k = 1 - b.t / b.l, q = Math.max(1, I(b.r * v * (b.puff ? 1 + b.t * 1.6 : 1) * (k < .35 ? .6 : 1))); if (b.puff && k < .5 && (i & 1)) continue; c.fillStyle = b.c; c.fillRect(I(b.x * v - px()), I(b.y * v - api.lift.x / PX), q, q) } };
  // All in art pixels from here on
  const px = () => I((api.cam.x * PACE * api.u - W * api.focus.x) / PX), mod = (a, b) => ((a % b) + b) % b;
  const strip = (k, speed) => { const t = tiles[k]; if (!t) return; const y = I(SPEC[k][0] * v - api.lift.x / PX * (.25 + .75 * speed)); for (let x = -mod(I(px() * speed), t.width); x < lw; x += t.width) c.drawImage(t, x, y) };
  const biome = k => k < 0 ? 'leafy' : ['leafy', 'leafy', 'reeds', 'reeds', 'glow', 'glow', 'glow'][k % 7];
  const draw = dt => {
    c.imageSmoothingEnabled = false; const L = api.lift.x / PX, m = Math.max(0, api.cam.x) % 1200, p = (m > 600 ? 1200 - m : m) / 600; let i = 0; while (i < 2 && p > KEY[i + 1]) i++; const t = up(p, KEY[i], KEY[i + 1]), night = up(p, .38, .7), day = 1 - night;
    paintSky(SKY[i].map((a, j) => mix(a, SKY[i + 1][j], t)));
    if (night > .05) for (const [x, y, a] of stars) { const b = night * (.45 + .55 * Math.sin(T * 1.3 + a)); if (b > .3) { c.globalAlpha = b; c.fillStyle = '#f8ebc8'; c.fillRect(I(x * lw), I(y * lh - L * .1), 1, 1) } } c.globalAlpha = 1;
    // A low sun that sinks, then a moon that climbs
    const sun = 1 - up(p, .42, .56), moon = up(p, .5, .66), sx = lw * (.7 + p * .1), sy = v * (250 + 420 * p) - L * .1; if (sun > 0) { disc(sx, sy, 124 * v, '#f3b65c', sun * .5, true); disc(sx, sy, 94 * v, '#f6c469', sun) }
    if (moon > 0) { const x = lw * .7, y = v * (330 - 170 * up(p, .5, 1)) - L * .1; disc(x, y, 96 * v, '#dfe6c4', moon * .35, true); disc(x, y, 66 * v, '#f0e6c0', moon); disc(x - 22 * v, y - 14 * v, 13 * v, '#d5cba2', moon); disc(x + 20 * v, y + 18 * v, 18 * v, '#d5cba2', moon) }
    strip('far', .18); strip('mid', .42); strip('base', 1);
    const w = tiles.leafy ? tiles.leafy.width : I(TILE * v), P0 = px(), glow = [], Y0 = I(-60 * v - L); for (let k = Math.floor(P0 / w); k * w - P0 < lw; k++) { const b = biome(k), q = tiles[b]; if (q) c.drawImage(q, k * w - P0, Y0); if (b === 'glow') glow.push(k * w - P0) }
    strip('ground', 1); if (tiles.soil) { const y = I(564 * v - L); for (let x = -mod(P0, tiles.soil.width); x < lw; x += tiles.soil.width) c.drawImage(tiles.soil, x, y); const end = y + tiles.soil.height; if (end < lh) { c.fillStyle = EARTH; c.fillRect(0, end, lw, lh - end) } }
    const tn = mix(TINT[i], TINT[i + 1], t); c.fillStyle = `rgba(${tn.slice(0, 3).map(I).join()},${tn[3].toFixed(3)})`; c.fillRect(0, 0, lw, lh);
    if (glow.length) { c.globalCompositeOperation = 'lighter'; for (const x0 of glow) for (const [x, y, q, col] of caps) { const X = x0 + x * v, Q = q * v, pulse = 1 + (Math.sin(T * 1.6 + x) > 0 ? .07 : 0); if (X < -Q || X > lw + Q) continue; for (const s of [1, .68, .4]) disc(X, y * v - L, Q * s * pulse, `rgb(${col})`, .05 + .06 * night, s === 1) } c.globalCompositeOperation = 'source-over' }
    // Fireflies, more of them as it gets dark
    motes.forEach((q, n) => { if (n > 6 + 16 * night) return; const x = I(mod(q.x * lw * 1.2 - P0 * .5 * q.z + Math.sin(T * .4 * q.s + q.a) * 40 * v, lw * 1.2) - lw * .1), y = I((90 + q.y * 400 + Math.cos(T * .5 * q.s + q.a) * 26) * v - L), b = Math.sin(T * 1.8 * q.s + q.a); if (b < -.2) return; c.fillStyle = night > .4 ? '#e9f58a' : '#fbe7b4'; c.fillRect(x, y, 1, 1); if (night > .4 && b > .45) { c.globalAlpha = .35; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); c.globalAlpha = 1 } });
    if (day > .3) for (const f of flies) { const span = lw + 300 * v, x = I(mod(f.o * v + T * 34 * v - P0 * .8, span) - 150 * v), y = I((f.y + Math.sin(T * 1.3 + f.a) * 34) * v - L), o = Math.floor(T * 7 + f.a) % 2; c.fillStyle = f.c; if (o) { c.fillRect(x - 3, y - 2, 3, 3); c.fillRect(x + 1, y - 2, 3, 3); c.fillRect(x - 2, y + 1, 2, 2); c.fillRect(x + 1, y + 1, 2, 2) } else { c.fillRect(x - 1, y - 2, 1, 4); c.fillRect(x + 1, y - 2, 1, 4) } c.fillStyle = '#17201b'; c.fillRect(x, y - 2, 1, 5) }
    drawBits(dt);
  };

  // Page elements move in whole art pixels too, so they stay on the same grid as the scene
  const snap = n => I(n / PX) * PX;
  const place = o => { const z = o.bug ? api.zoom.x : 1; o.e.style.transform = `translate3d(${snap((o.at * PACE + (o.dx || 0)) * api.u)}px,${snap(-o.up * api.u)}px,0)` + (o.bug ? ` scale(${(z * o.sx).toFixed(3)},${(z * o.sy).toFixed(3)})` : '') };
  const api = {
    u: 1, cam: spring(0, 9), focus: spring(.5, 6), lift: spring(0, 9), zoom: spring(1, 6), trail, things: new Set(), hooks: new Set(), PACE, FEET,
    // h is the height left for the trail above the panel. It only changes when the window does
    size(w, h, full) { if (w === W && full === H && api.u === h / 600) return; W = w; H = full; api.u = h / 600; PX = Math.max(2, I(3 * api.u)); v = api.u / PX; lw = Math.ceil(W / PX); lh = Math.ceil(H / PX); api.cam.w = W < 760 ? 15 : 9; cv.width = lw; cv.height = lh; cv.style.width = lw * PX + 'px'; cv.style.height = lh * PX + 'px'; root.style.setProperty('--u', api.u + 'px'); root.style.setProperty('--px', PX + 'px'); for (const k in SPEC) raster(k); dirty = true; for (const o of api.things) place(o) },
    put(cls, at, html = '') { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; trail.append(e); const o = { e, at, up: 0, rot: 0, sx: 1, sy: 1, bug: cls === 'bug', move(a, h = 0) { o.at = a; o.up = h; place(o) }, drop() { e.remove(); api.things.delete(o) } }; place(o); api.things.add(o); return o },
    clear() { trail.innerHTML = ''; api.things.clear(); bits.length = 0 },
    // Turn any drawing into a pixel sprite on the scene's grid
    pixelate(svg, w, h, t) { const img = new Image(); img.onload = () => { t.width = I(w * v); t.height = I(h * v); t.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, t.width, t.height); harden(t, 5) }; img.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `)) },
    // Petals, dust and sparks, thrown from a pace on the trail
    burst(at, h, k, cols, o = {}) { if (calm) return; for (let i = 0; i < k; i++) { const a = (o.flat ? Math.PI * (1 + Math.random()) : Math.random() * 6.3), q = (o.v || 260) * (.35 + Math.random()); bits.push({ x: at * PACE + (Math.random() - .5) * (o.wide || 20), y: FEET - h, vx: Math.cos(a) * q, vy: Math.sin(a) * q * (o.flat ? .35 : 1), g: o.g ?? 420, r: (o.r || 8) * (.6 + Math.random() * .8), c: cols[i % cols.length], t: 0, l: (o.life || 1.3) * (.7 + Math.random() * .6), puff: o.puff }) } },
  };
  let last = 0, odd = false, owed = 0;
  const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (document.hidden) return;
    for (const f of api.hooks) f(dt, t); for (const o of api.things) if (o.bug) mantisFrame(o, calm ? 0 : t);
    if (calm) for (const k of ['cam', 'focus', 'lift', 'zoom']) if (api[k].x !== api[k].to) api[k].cut(api[k].to);
    const z = api.zoom.step(dt), moving = [api.cam.step(dt), api.focus.step(dt), api.lift.step(dt), z].some(Boolean);
    if (z || dirty) for (const o of api.things) if (o.bug) place(o);
    if (calm && !moving && !dirty) return; if (!calm) T += dt; owed += dt;
    odd = !odd; if (!moving && !dirty && !bits.length && odd) return;
    dirty = false; draw(owed); owed = 0;
    trail.style.transform = `translate3d(${-px() * PX}px,${-snap(api.lift.x)}px,0)` };
  requestAnimationFrame(loop);
  return api;
};
