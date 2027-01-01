// The trail, in pixel art. Six lands, one for every 100 points, each with its own sky, backdrop, plants, ground and weather.
// Art is drawn once from SVG and hardened into pixels. After that the layers only slide.
// The mantis, the signposts and the ruler share the same camera.
// Units: the visible scene is 600 units tall, the trail surface is at 530, and one point is 20 units long.
window.makeScene = (root, calm) => {
  const PACE = 20, LAND = 100, TILE = LAND * PACE, FEET = 530, SOIL = 420;
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, R = (a, b) => a + r() * (b - a), n = v => v.toFixed(1);

  /* ---- art ---- */
  // spread() repeats things over the tile's edge so it loops. inside() keeps them clear of the edge, where one land meets the next
  const spread = (k, f, jitter = .5) => { let o = ''; for (let i = 0; i < k; i++) { const x = TILE * (i + .2 + r() * jitter) / k, seed = s; for (const X of [x - TILE, x, x + TILE]) if (X > -500 && X < TILE + 500) { s = seed; o += f(X, i) } } return o };
  const inside = (k, f, pad = 170) => { let o = ''; for (let i = 0; i < k; i++) o += f(pad + (TILE - 2 * pad) * (i + .15 + r() * .7) / k, i); return o };
  const ink = (col, art) => `<g fill="${col}">${art}</g>`, poly = p => `<path d="M${p.map(([x, y]) => n(x) + ' ' + n(y)).join('L')}Z"/>`, box = (x, y, w, h) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/>`;
  const leaf = (x, y, len, a, fat = .2) => `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" d="M0 0C${n(len * .3)} ${n(-len * fat)} ${n(len * .7)} ${n(-len * fat)} ${n(len)} 0C${n(len * .7)} ${n(len * fat * .5)} ${n(len * .3)} ${n(len * fat * .5)} 0 0Z"/>`;
  const fern = (x, y, size, k = 5) => { let o = ''; for (let i = 0; i < k; i++) o += leaf(x, y, size * R(.75, 1.05), -160 + 140 * i / (k - 1) + R(-5, 5)); return o };
  const palm = (x, y, size) => poly([[x - 6, y], [x + 4, (y + 540) / 2], [x - 16, 560], [x + 12, 560], [x + 18, (y + 540) / 2], [x + 6, y]]) + [-176, -146, -110, -70, -34, -4].map(a => leaf(x, y, size, a, .16)).join('');
  const trunk = (x, w) => `<path d="M${n(x - w)} -60C${n(x - w * .7)} 260 ${n(x - w * .8)} 440 ${n(x - w * 2)} 560H${n(x + w * 2)}C${n(x + w * .8)} 440 ${n(x + w * .7)} 260 ${n(x + w)} -60Z"/>`;
  const blob = (x, y, a, b) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}"/>`;
  const canopy = (y, size, k) => box(-10, -60, TILE + 20, 60 + y * .5) + spread(k, x => { const q = size * R(.8, 1.2); return blob(x, y * .45, q * 1.5, q * .6) }, .6);
  const hills = (y, size, k) => spread(k, x => { const q = size * R(.8, 1.3); return blob(x, y + q * .3, q * 1.9, q * .8) }, .6) + box(-10, y, TILE + 20, 640 - y);
  const vine = (x, len) => box(x - 3, -60, 6, len + 60) + leaf(x, len - 4, 30, 74, .3) + leaf(x, len * .6, 24, 110, .3);
  const cane = (x, w) => { let o = '', y = 560; while (y > -60) { const q = R(70, 96); o += box(x - w / 2, y - q, w, q - 6); if (r() < .45 && y < 470) o += leaf(x, y, R(50, 80), r() < .5 ? -24 : 204, .13) + leaf(x, y, R(40, 60), r() < .5 ? 12 : 168, .13); y -= q } return o };
  const mangrove = (x, w) => { let o = poly([[x - w, 390], [x - w * .8, -60], [x + w * .8, -60], [x + w, 390]]); for (const d of [-3.6, -2.2, -.9, .9, 2.2, 3.6]) o += `<path d="M${n(x + d * w * .2)} 360Q${n(x + d * w)} 400 ${n(x + d * w * 1.1)} 560" fill="none" stroke="currentColor" stroke-width="${n(w * .42)}"/>`; return o };
  const mesa = (x, y, w) => poly([[x - w, 580], [x - w * .84, y + 70], [x - w * .6, y + 62], [x - w * .55, y], [x + w * .5, y], [x + w * .58, y + 44], [x + w * .86, y + 54], [x + w, 580]]);
  const cactus = (x, h, w) => box(x - w / 2, 530 - h, w, h + 20) + box(x - w * 2, 530 - h * .62, w * 1.6, w * .8) + box(x - w * 2, 530 - h * .86, w * .8, h * .3) + box(x + w * .4, 530 - h * .46, w * 1.6, w * .8) + box(x + w * 1.3, 530 - h * .74, w * .8, h * .34);
  const pine = (x, h, w, snow) => { let o = ink(snow[0], box(x - w * .1, 530 - h * .16, w * .2, h * .2)), c = ''; for (let i = 0; i < 4; i++) { const y = 530 - h * (.1 + i * .2), q = w * (1 - i * .2); o += ink(snow[0], poly([[x - q / 2, y], [x, y - h * .32], [x + q / 2, y]])); c += poly([[x - q * .2, y - h * .19], [x, y - h * .32], [x + q * .2, y - h * .19], [x + q * .07, y - h * .165], [x - q * .05, y - h * .2]]) } return o + ink(snow[1], c) };
  const alp = (x, y, w, cap) => poly([[x - w, 600], [x - w * .5, y + (600 - y) * .46], [x - w * .34, y + (600 - y) * .4], [x, y], [x + w * .3, y + (600 - y) * .34], [x + w * .52, y + (600 - y) * .44], [x + w, 600]]) + ink(cap, poly([[x, y], [x + w * .22, y + (600 - y) * .25], [x + w * .1, y + (600 - y) * .2], [x + w * .02, y + (600 - y) * .3], [x - w * .1, y + (600 - y) * .21], [x - w * .24, y + (600 - y) * .285]]));
  const rock = (x, w, h) => poly([[x - w, 540], [x - w * .8, 530 - h * .6], [x - w * .3, 530 - h], [x + w * .4, 530 - h * .9], [x + w * .9, 530 - h * .4], [x + w, 540]]);
  const caps = [], cap = (x, y, k, col) => ink('#cbbfd8', poly([[x - 4 * k, y], [x - 3 * k, y - 22 * k], [x + 3 * k, y - 22 * k], [x + 4 * k, y]])) + ink(col, `<path d="M${n(x - 17 * k)} ${n(y - 18 * k)}C${n(x - 15 * k)} ${n(y - 42 * k)} ${n(x + 15 * k)} ${n(y - 42 * k)} ${n(x + 17 * k)} ${n(y - 18 * k)}Z"/>`);
  const tufts = (col, k = 18, size = 20) => ink(col, spread(k, x => [-120, -92, -64].map(a => leaf(x, 514, size * R(.75, 1.2), a, .18)).join('')));

  // far, mid, near: three backdrops. front: what stands beside the trail. [path, its lit edge, soil, soil flecks]
  const LANDS = [
    { name: 'Sunset jungle', sky: ['#5c2a42', '#c2503a', '#f3ab55'], orb: ['#f8c86a', .7, 270, 92], air: 'motes', ground: ['#b9733c', '#e6ab60', '#2b1f22', '#45302c'], grass: '#4f7045',
      far: () => ink('#c98b4c', hills(430, 110, 5) + spread(3, x => palm(x, R(280, 330), 96))), mid: () => ink('#8c7440', spread(6, x => trunk(x, R(12, 18))) + canopy(70, 120, 6) + hills(486, 60, 8)), near: () => ink('#55683f', canopy(34, 120, 7) + hills(518, 18, 12)),
      front: () => ink('#1f3b35', inside(3, x => trunk(x, R(24, 34))) + inside(3, x => vine(x, R(150, 230))) + inside(7, x => fern(x, 524, R(70, 110)))) },
    { name: 'Bamboo grove', sky: ['#1d5452', '#5d9f7c', '#e3e2a4'], orb: ['#f6f1c6', .62, 210, 64], air: 'leaves', ground: ['#8a9450', '#c9cd7c', '#1b2925', '#30443a'], grass: '#3f7a55',
      far: () => ink('#9cc08a', hills(400, 150, 4)) + ink('#86b083', spread(16, x => cane(x, R(7, 10)))), mid: () => ink('#549070', spread(12, x => cane(x, R(11, 15))) + hills(492, 40, 9)), near: () => ink('#347058', canopy(26, 110, 8) + hills(520, 14, 14)),
      front: () => ink('#153b37', inside(11, x => cane(x, R(17, 24)), 120) + inside(5, x => fern(x, 524, R(60, 88)))) },
    { name: 'Mangrove swamp', sky: ['#2b2455', '#86497a', '#f29a78'], orb: ['#ffc486', .5, 330, 118], air: 'flies', ground: ['#7d5b58', '#c48d74', '#13202f', '#214455'], grass: '#2f5f66', water: '#3b6f86',
      far: () => ink('#7d5d8c', hills(440, 70, 9) + spread(7, x => blob(x, 430, R(70, 120), R(40, 60)))), mid: () => ink('#4d5084', spread(6, x => `<g color="#4d5084">${mangrove(x, R(13, 18))}</g>`) + canopy(80, 130, 6)) + ink('#3b6f86', box(-10, 500, TILE + 20, 80)) + ink('#8fb0b8', spread(14, x => box(x, R(506, 522), R(40, 110), 4))), near: () => ink('#2f4b68', canopy(38, 120, 7) + spread(10, x => leaf(x, 528, R(40, 70), -80, .1) + leaf(x + 9, 528, R(30, 60), -98, .1))),
      front: () => ink('#15263e', inside(3, x => `<g color="#15263e">${mangrove(x, R(24, 32))}</g>`) + inside(4, x => vine(x, R(140, 260))) + inside(5, x => [-100, -84, -70].map(a => leaf(x, 526, R(70, 110), a, .07)).join(''))) },
    { name: 'Red canyon', sky: ['#2c5d86', '#8cb9ae', '#f8dd98'], orb: ['#fff2c2', .72, 150, 56], air: 'sand', ground: ['#dc9f58', '#f9d48c', '#3a2221', '#5d3830'], grass: '#8a8a48',
      far: () => ink('#e0a06a', hills(470, 50, 7) + spread(4, x => mesa(x, R(250, 340), R(130, 210)))), mid: () => ink('#c26a42', spread(3, x => mesa(x, R(300, 390), R(150, 230))) + hills(500, 30, 8)), near: () => ink('#97492f', hills(522, 14, 12) + spread(6, x => cactus(x, R(60, 90), 11))),
      front: () => ink('#4f2b2b', inside(3, x => cactus(x, R(170, 240), 27)) + inside(5, x => rock(x, R(34, 70), R(30, 64))) + inside(4, x => fern(x, 526, R(40, 56), 7))) },
    { name: 'Snow peaks', sky: ['#1c2c5c', '#5f83b5', '#e8eef0'], orb: ['#ffffff', .3, 170, 46], air: 'snow', ground: ['#dfe8ef', '#ffffff', '#1b2742', '#33476c'], grass: '#9fb6cc',
      far: () => ink('#a3b8d4', spread(4, x => alp(x, R(190, 280), R(210, 300), '#f4f8fb'))), mid: () => ink('#7391b8', spread(4, x => alp(x, R(330, 400), R(170, 240), '#dbe6ef')) + hills(500, 40, 8)), near: () => spread(13, x => pine(x, R(90, 150), R(56, 80), ['#4d6b93', '#c5d5e4'])) + ink('#c5d5e4', hills(524, 12, 14)),
      front: () => inside(5, x => pine(x, R(230, 330), R(130, 170), ['#20375a', '#e8eff5'])) + ink('#3a527a', inside(4, x => rock(x, R(30, 56), R(24, 46)))) },
    { name: 'Glowing forest', sky: ['#0a0f26', '#1e2352', '#45407e'], orb: ['#f2ead0', .68, 190, 62, 1], air: 'fireflies', ground: ['#4b4269', '#8672a6', '#0f1021', '#23213f'], grass: '#2f6a6a',
      far: () => ink('#31356a', hills(440, 90, 6) + spread(9, x => trunk(x, R(8, 13)))), mid: () => ink('#262a58', spread(6, x => trunk(x, R(16, 24))) + canopy(74, 130, 6) + hills(492, 50, 8)), near: () => ink('#1b3152', canopy(36, 120, 7) + hills(520, 16, 12)),
      front: () => ink('#0e1a30', inside(2, x => trunk(x, R(38, 50)), 280) + inside(5, x => fern(x, 524, R(60, 92)))) + inside(8, (x, i) => { const k = R(1.5, 3.9), hot = i % 2; caps.push([x, 520 - 30 * k, k * 36, hot ? '#f09650' : '#6fd6c4']); return cap(x, 524, k, hot ? '#d9663a' : '#3fa396') }, 190) },
  ];
  const LAYERS = { far: [-60, 660, .16], mid: [-60, 660, .38], near: [-60, 660, .68], front: [-60, 660, 1] };

  /* ---- stage ----
     Every layer is painted once, at one art pixel per canvas pixel, and then only slid about. The browser's graphics
     chip does the sliding, so a long flight costs almost nothing. One small canvas on top holds weather and sparks. */
  root.innerHTML = '<div class="backs"></div><div class="world"></div><canvas class="air"></canvas><div class="trail"></div>';
  const [backs, world, airCv, trail] = root.children, c = airCv.getContext('2d'), I = Math.round;
  let W = 1, H = 1, PX = 3, lw = 1, lh = 1, v = 1, dirty = true, T = 0, fine = 1;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), up = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
  const sheet = (w, h, to) => { const t = document.createElement('canvas'); t.width = w; t.height = h; t.style.width = w * PX + 'px'; t.style.height = h * PX + 'px'; if (to) to.append(t); return t };
  // Snap smooth art to hard pixels: only the land's own inks, a lit rim on top, and a dithered shade that deepens towards the ground
  const harden = (t, inks, shade) => { const x = t.getContext('2d', { willReadFrequently: true }), img = x.getImageData(0, 0, t.width, t.height), d = img.data, w = t.width, h = t.height, memo = new Map();
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) { d[i + 3] = 0; continue } const key = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; let b = memo.get(key); if (!b) { let m = 1e9; for (const k of inks) { const q = (k[0] - d[i]) ** 2 + (k[1] - d[i + 1]) ** 2 + (k[2] - d[i + 2]) ** 2; if (q < m) { m = q; b = k } } memo.set(key, b) } d[i] = b[0]; d[i + 1] = b[1]; d[i + 2] = b[2]; d[i + 3] = 255 }
    for (let y = 0, i = 0; y < h; y++) for (let X = 0; X < w; X++, i += 4) { if (!d[i + 3]) continue; const open = y && !d[i - w * 4 + 3], side = X && !d[i - 1], f = open ? 1.24 : side ? 1.1 : bay(X, y) < shade * (.25 + .75 * y / h) ? .84 : 1; if (f !== 1) for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, d[i + k] * f) }
    x.putImageData(img, 0, 0) };
  const svg = (art, y, h) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${h}" viewBox="0 ${y} ${TILE} ${h}">${art}</svg>`);
  const round = (x, X, Y, q, col, a = 1, holes = false) => { X = I(X); Y = I(Y); q = Math.max(1, I(q)); x.fillStyle = col; x.globalAlpha = a; for (let j = -q; j <= q; j++) { const w = Math.min(q, I(Math.sqrt(q * q - j * j + q * .6))); if (!holes) x.fillRect(X - w, Y + j, w * 2 + 1, 1); else for (let i = -w + ((j + w) & 1); i <= w; i += 2) x.fillRect(X + i, Y + j, 1, 1) } x.globalAlpha = 1 };
  const EDGE = 10; // how far, in art pixels, a land's ground reaches back into the one before it

  // The sky never moves: flat bands joined by a checkered dither, then the sun or moon
  const sky = L => { const t = sheet(lw, lh), x = t.getContext('2d'), a = L.sky.map(hex), h = Math.max(1, I(560 * v)), N = 8, img = x.createImageData(lw, lh); for (let y = 0; y < lh; y++) { const f = Math.min(1, y / h) * N, two = [0, 1].map(o => { const q = Math.min(N, Math.floor(f) + o) / N; return q < .55 ? mix(a[0], a[1], q / .55) : mix(a[1], a[2], (q - .55) / .45) }); for (let X = 0; X < lw; X++) { const k = two[f % 1 > bay(X, y) ? 1 : 0], i = (y * lw + X) * 4; img.data[i] = k[0]; img.data[i + 1] = k[1]; img.data[i + 2] = k[2]; img.data[i + 3] = 255 } } x.putImageData(img, 0, 0);
    const [col, ox, oy, or, moon] = L.orb, X = lw * ox, Y = oy * v; round(x, X, Y, or * 1.36 * v, col, .4, true); round(x, X, Y, or * v, col); if (moon) { round(x, X - 20 * v, Y - 13 * v, 12 * v, '#d5cba2'); round(x, X + 18 * v, Y + 17 * v, 17 * v, '#d5cba2') } return t };
  // Put one land on the page. The first and last also stand in for what lies beyond the trail's ends
  const paint = (L, i) => { if (L.box) L.box.remove(); if (L.lay) L.lay.forEach(e => e.remove()); const w = TILE * api.u, tw = Math.ceil(TILE * v) + 1, copies = Math.ceil(W / w) + 1, box = L.box = document.createElement('div'); box.className = 'back'; box.style.display = 'none'; box.append(sky(L)); L.move = {};
    for (const k of ['far', 'mid', 'near']) { const [pic, h] = L.pics[k], t = sheet(tw, I(h * v)); t.getContext('2d', { willReadFrequently: true }).drawImage(pic, 0, 0, tw, t.height); harden(t, L.inks, .34); const strip = L.move[k] = document.createElement('div'); strip.className = 'strip'; for (let j = 0; j < copies; j++) { const e = sheet(tw, t.height, strip); e.getContext('2d').drawImage(t, 0, 0); e.style.left = I(j * w) + 'px' } box.append(strip) }
    backs.append(box); L.lay = [];
    const [fp, fh] = L.pics.front, f = sheet(tw, I(fh * v)); { const x = f.getContext('2d', { willReadFrequently: true }); x.drawImage(fp, 0, 0, tw, f.height); harden(f, L.inks, .22) }
    const [gp, gh] = L.pics.ground, g = sheet(tw + EDGE, I(gh * v)); { const x = g.getContext('2d', { willReadFrequently: true }); x.drawImage(gp, EDGE, 0, tw, g.height); x.drawImage(gp, 0, 0, TILE * EDGE / tw, gh, 0, 0, EDGE, g.height); harden(g, L.inks, .2); const img = x.getImageData(0, 0, EDGE, g.height); for (let y = 0; y < g.height; y++) for (let X = 0; X < EDGE; X++) if (bay(X, y) > (X + 1) / (EDGE + 1)) img.data[(y * EDGE + X) * 4 + 3] = 0; x.putImageData(img, 0, 0) }
    for (const at of i === 0 ? [-1, 0] : i === LANDS.length - 1 ? [i, i + 1] : [i]) { const x0 = I(at * w), add = (e, left, top, z) => { e.style.left = left + 'px'; e.style.top = top + 'px'; e.style.zIndex = z; world.append(e); L.lay.push(e) };
      const deep = document.createElement('div'); deep.style.cssText = `width:${Math.ceil(w) + 1}px;height:${H}px;background:${L.ground[2]}`; add(deep, x0, I(600 * api.u), 1);
      const a = sheet(f.width, f.height), x = a.getContext('2d'); if (L.glow) for (const [X, Y, q, col] of L.glow) for (const z of [1, .68, .4]) round(x, X * v, (Y + 60) * v, q * z * v, col, .13, z === 1); x.drawImage(f, 0, 0); add(a, x0, I(-60 * api.u), 2);
      const b = sheet(g.width, g.height); b.getContext('2d').drawImage(g, 0, 0); add(b, x0 - EDGE * PX, I(470 * api.u), 3) } dirty = true };
  const build = (L, i) => { if (L.pics) return; L.pics = {}; s = 7 + i * 131; const [path, edge, soil, fleck] = L.ground, fill = (b, col) => b.replace('/>', ` fill="${col}"/>`);
    const ground = fill(box(-20, 510, TILE + 40, 60), path) + fill(box(-20, 510, TILE + 40, 6), edge) + tufts(L.grass) + ink(soil, box(-20, 564, TILE + 40, SOIL)) + ink(fleck, `<path d="M0 564H${TILE}V586Q${TILE * .875} 608 ${TILE * .75} 588T${TILE * .5} 588T${TILE * .25} 588T0 586Z"/>` + spread(16, x => blob(x, R(640, 940), R(10, 28), R(5, 11))));
    const art = { far: L.far(), mid: L.mid(), near: L.near(), front: L.front(), ground }; if (L.name === 'Glowing forest') L.glow = caps; L.inks = [...new Set(Object.values(art).join('').match(/#[0-9a-f]{6}/g))].map(hex); let left = 5;
    for (const k in art) { const [y, h] = k === 'ground' ? [470, 94 + SOIL] : LAYERS[k], img = new Image(); img.onload = () => { L.pics[k] = [img, h]; if (!--left) { L.ready = true; paint(L, i) } }; img.src = svg(art[k], y, h) } };
  const spring = (x, w) => ({ x, v: 0, to: x, w, step(dt) { const f = this.x - this.to, q = (this.v + this.w * f) * dt, e = Math.exp(-this.w * dt); this.v = (this.v - this.w * q) * e; this.x = this.to + (f + q) * e; if (Math.abs(this.x - this.to) < .001 && Math.abs(this.v) < .001) { this.x = this.to; this.v = 0; return false } return true }, cut(v) { this.x = this.to = v; this.v = 0; dirty = true } });

  /* ---- small moving things, drawn on the one live canvas ---- */
  const bits = [], air = Array.from({ length: 34 }, () => ({ x: r(), y: r(), z: .5 + r(), a: r() * 6.3, s: .4 + r() })), stars = Array.from({ length: 50 }, () => [r(), r() * .6, r() * 6.3]), wings = [0, 1].map(i => ({ o: i * 820 + 300, y: 230 + (i * 83) % 190, c: ['#f3e3b4', '#e4703a'][i], a: i * 1.7 }));
  const mod = (a, b) => ((a % b) + b) % b, hold = q => I(q * fine) / fine; // whole screen pixels, or halves on sharper screens
  const edge = () => api.cam.x * PACE * api.u - W * api.focus.x;
  const drawBits = (dt, P) => { for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t >= b.l) { bits.splice(i, 1); continue } b.vy += b.g * dt; b.vx *= 1 - 1.2 * dt; b.x += b.vx * dt; b.y += b.vy * dt; const k = 1 - b.t / b.l, q = Math.max(1, I(b.r * v * (b.puff ? 1 + b.t * 1.6 : 1) * (k < .35 ? .6 : 1))); if (b.puff && k < .5 && (i & 1)) continue; c.fillStyle = b.c; c.fillRect(I(b.x * v) - P, I(b.y * v - api.lift.x / PX), q, q) } };
  const weather = (kind, P, L, k) => { if (k <= 0) return; const night = kind === 'fireflies', many = { motes: 10, leaves: 12, flies: 14, sand: 20, snow: 34, fireflies: 26 }[kind] * k;
    if (night) { c.fillStyle = '#f8ebc8'; for (const [sx, sy, a] of stars) { const b = .45 + .55 * Math.sin(T * 1.3 + a), y = I(sy * 300 * v); if (b < .2 || y < 40 * v) continue; c.globalAlpha = b * .8; c.fillRect(I(sx * lw), y, 1, 1) } c.globalAlpha = 1 }
    air.forEach((q, i) => { if (i >= many) return; const wide = lw * 1.2, drift = kind === 'leaves' ? T * -16 * q.z : kind === 'snow' ? T * -9 * q.z : kind === 'sand' ? T * -150 * q.z : 0, fall = kind === 'leaves' ? T * 22 * q.z : kind === 'snow' ? T * 26 * q.z : 0, sway = Math.sin(T * .6 * q.s + q.a) * (kind === 'sand' ? 4 : 30);
      const x = I(mod(q.x * wide + (drift + sway) * v - P * .55 * q.z, wide) - lw * .1), y = I(mod(q.y * 470 + fall + Math.cos(T * .5 * q.s + q.a) * (fall ? 0 : 22), 500) * v + 20 * v - L);
      if (kind === 'sand') { c.fillStyle = '#fbe3b0'; c.globalAlpha = .55; c.fillRect(x, y, 4 + I(5 * q.z), 1); c.globalAlpha = 1; return } if (kind === 'snow') { const z = q.z > 1 ? 2 : 1; c.fillStyle = '#fff'; c.fillRect(x, y, z, z); return } if (kind === 'leaves') { const o = Math.sin(T * 2.4 * q.s + q.a) > 0; c.fillStyle = i % 3 ? '#d3d67e' : '#8fb35e'; c.fillRect(x, y, o ? 3 : 2, o ? 1 : 2); return }
      const b = Math.sin(T * 1.8 * q.s + q.a); if (b < -.2) return; c.fillStyle = night || kind === 'flies' ? '#eaf58a' : '#fbe7b4'; c.fillRect(x, y, 1, 1); if (night && b > .4) { c.globalAlpha = .35; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); c.globalAlpha = 1 } });
    if (kind === 'motes' || kind === 'leaves') for (const f of wings) { const span = lw + 300 * v, x = I(mod(f.o * v + T * 34 * v - P * .8, span) - 150 * v), y = I((f.y + Math.sin(T * 1.3 + f.a) * 34) * v - L), o = Math.floor(T * 7 + f.a) % 2; c.fillStyle = f.c; if (o) { c.fillRect(x - 3, y - 2, 3, 3); c.fillRect(x + 1, y - 2, 3, 3); c.fillRect(x - 2, y + 1, 2, 2); c.fillRect(x + 1, y + 1, 2, 2) } else { c.fillRect(x - 1, y - 2, 1, 4); c.fillRect(x + 1, y - 2, 1, 4) } c.fillStyle = '#17201b'; c.fillRect(x, y - 2, 1, 5) } };

  // The dissolve from one backdrop to the next. A small copy of the next land fills in over the
  // old one in a checkered stencil, sixteen steps, and then the real layers take over in the same place
  const still = sheet(1, 1), shot = document.createElement('canvas'), masks = {}; still.className = 'still'; backs.append(still); let shown = '', taken = '';
  const stencil = lv => { if (!masks[lv]) { const t = masks[lv] = document.createElement('canvas'); t.width = t.height = 4; const x = t.getContext('2d'); for (let i = 0; i < 16; i++) if (BAYER[i] < lv) x.fillRect(i & 3, i >> 2, 1, 1) } return masks[lv] };
  const dissolve = (L, k, lv, lift) => { const key = [L.name, I(edge()), I(lift), W, H].join(); if (taken !== key) { taken = key; shown = ''; shot.width = lw; shot.height = lh; const x = shot.getContext('2d'), X = edge(); x.drawImage(L.box.firstChild, 0, 0); for (const n of ['far', 'mid', 'near']) { const q = LAYERS[n][2], t = L.move[n].firstChild, w = TILE * v; for (let a = -mod(X * q / PX, w); a < lw; a += w) x.drawImage(t, I(a), I((-60 * api.u - lift * (.25 + .75 * q)) / PX)) } }
    if (shown === key + lv) return; shown = key + lv; if (still.width !== lw || still.height !== lh) { still.width = lw; still.height = lh; still.style.width = lw * PX + 'px'; still.style.height = lh * PX + 'px' } const x = still.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(shot, 0, 0); x.globalCompositeOperation = 'destination-in'; x.fillStyle = x.createPattern(stencil(lv), 'repeat'); x.fillRect(0, 0, lw, lh) };
  const landAt = k => LANDS[Math.max(0, Math.min(LANDS.length - 1, k))], MEET = 9; // points before a border where the next backdrop starts to dissolve in
  let seen = null, fade = 1
  const set = (e, k, val) => { if (e['_' + k] !== val) { e['_' + k] = val; e.style[k] = val } };
  const slide = (L, X, lift) => { for (const k of ['far', 'mid', 'near']) { const q = LAYERS[k][2]; L.move[k].style.transform = `translate3d(${-hold(mod(X * q, TILE * api.u))}px,${hold(-60 * api.u - lift * (.25 + .75 * q))}px,0)` } };
  const draw = dt => {
    const X = edge(), lift = api.lift.x, pos = api.cam.x / LAND, k = Math.floor(pos + .5), near = (pos - k) * LAND > -MEET ? 1 : 0; let A = landAt(k - 1), B = landAt(k); build(A, LANDS.indexOf(A)); build(B, LANDS.indexOf(B)); if (!B.ready) B = A.ready ? A : LANDS[0]; if (!A.ready) A = B; if (seen !== k) { seen = k; fade = near } else if (fade !== near) fade = calm ? near : near ? Math.min(1, fade + dt / .45) : Math.max(0, fade - dt / .45); const blend = A === B ? 1 : fade; api.busy = fade !== near;
    const back = blend < 1 ? A : B; for (const Z of LANDS) if (Z.box) set(Z.box, 'display', Z === back ? 'block' : 'none'); if (back.box) slide(back, X, lift);
    const lv = blend > 0 && blend < 1 ? Math.max(1, Math.min(15, I(blend * 16))) : 0; set(still, 'display', lv ? 'block' : 'none'); if (lv) dissolve(B, k, lv, lift);
    world.style.transform = `translate3d(${-hold(X)}px,${-hold(lift)}px,0)`; trail.style.transform = `translate3d(${-hold(X)}px,${-hold(lift)}px,0)`;
    // The live canvas sits on whole art pixels of the world, and is nudged by the remainder, so sparks stay glued to the ground
    const P = Math.floor(X / PX); airCv.style.transform = `translate3d(${hold(P * PX - X)}px,0,0)`; c.clearRect(0, 0, lw + 1, lh); weather(A.air, P, lift / PX, 1 - blend); weather(B.air, P, lift / PX, blend); drawBits(dt, P);
  };

  const place = o => { const z = o.bug ? api.zoom.x : 1, X = hold((o.at * PACE + (o.dx || 0)) * api.u), Y = hold(-o.up * api.u); o.e.style.transform = o.bug ? `translate3d(${X}px,${Y}px,0) scale(${(z * o.sx).toFixed(3)},${(z * o.sy).toFixed(3)})` : `translate(${X}px,${Y}px)` };
  const api = {
    u: 1, cam: spring(0, 8), focus: spring(.5, 6), lift: spring(0, 9), zoom: spring(1, 6), trail, things: new Set(), hooks: new Set(), PACE, FEET, LANDS,
    // Which land a point on the trail is in
    land: x => Math.max(0, Math.min(LANDS.length - 1, Math.floor(x / LAND))),
    // h is the height left for the trail above the panel. It only changes when the window does
    size(w, h, full) { if (w === W && full === H && api.u === h / 600) return; W = w; H = full; api.u = h / 600; fine = Math.min(2, devicePixelRatio || 1); PX = Math.max(2, I(3 * api.u)); v = api.u / PX; lw = Math.ceil(W / PX); lh = Math.ceil(H / PX); api.cam.w = W < 760 ? 13 : 8; airCv.width = lw + 1; airCv.height = lh; airCv.style.width = (lw + 1) * PX + 'px'; airCv.style.height = lh * PX + 'px'; root.style.setProperty('--u', api.u + 'px'); root.style.setProperty('--px', PX + 'px'); LANDS.forEach((L, i) => { if (L.ready) paint(L, i) }); dirty = true; for (const o of api.things) place(o) },
    put(cls, at, html = '') { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; trail.append(e); const o = { e, at, up: 0, rot: 0, sx: 1, sy: 1, bug: cls === 'bug', move(a, h = 0) { o.at = a; o.up = h; place(o) }, drop() { e.remove(); api.things.delete(o) } }; place(o); api.things.add(o); return o },
    clear() { trail.innerHTML = ''; api.things.clear(); bits.length = 0 },
    // Turn any drawing into a pixel sprite on the scene's grid
    pixelate(art, w, h, t) { const img = new Image(); img.onload = () => { t.width = I(w * v); t.height = I(h * v); t.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, t.width, t.height); harden(t, (art.match(/#[0-9a-f]{6}/g) || ['#0e1a30']).map(hex), .2) }; img.src = 'data:image/svg+xml,' + encodeURIComponent(art.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `)) },
    // Petals, dust and sparks, thrown from a pace on the trail
    burst(at, h, k, cols, o = {}) { if (calm) return; for (let i = 0; i < k; i++) { const a = (o.flat ? Math.PI * (1 + Math.random()) : Math.random() * 6.3), q = (o.v || 260) * (.35 + Math.random()); bits.push({ x: at * PACE + (Math.random() - .5) * (o.wide || 20), y: FEET - h, vx: Math.cos(a) * q, vy: Math.sin(a) * q * (o.flat ? .35 : 1), g: o.g ?? 420, r: (o.r || 8) * (.6 + Math.random() * .8), c: cols[i % cols.length], t: 0, l: (o.life || 1.3) * (.7 + Math.random() * .6), puff: o.puff }) } },
  };
  // The first land is drawn at once. The others follow one by one when the game has finished loading and nothing is moving
  build(LANDS[0], 0); api.rest = () => { const L = LANDS.find(L => !L.pics); if (!L) return; if (api.cam.x === api.cam.to) build(L, LANDS.indexOf(L)); setTimeout(api.rest, 260) };
  let past = 0, odd = false, owed = 0;
  const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.05, (t - past) / 1000 || .016); past = t; if (document.hidden) return;
    for (const f of api.hooks) f(dt, t); for (const o of api.things) if (o.bug) mantisFrame(o, calm ? 0 : t);
    if (calm) for (const k of ['cam', 'focus', 'lift', 'zoom']) if (api[k].x !== api[k].to) api[k].cut(api[k].to);
    const z = api.zoom.step(dt), moving = [api.cam.step(dt), api.focus.step(dt), api.lift.step(dt), z].some(Boolean);
    if (z || dirty) for (const o of api.things) if (o.bug) place(o);
    if (calm && !moving && !dirty) return; if (!calm) T += dt; owed += dt;
    odd = !odd; if (!moving && !dirty && !bits.length && !api.busy && odd) return;
    dirty = false; draw(owed); owed = 0 };
  requestAnimationFrame(loop);
  return api;
};
