// The jungle as a plain old poster: flat silhouettes, a handful of colours, one sun and a lot of quiet. Art is drawn once from SVG into bitmaps, then one canvas composes every frame:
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

  /* ---- stage ---- */
  root.innerHTML = '<canvas></canvas><div class="trail"></div>';
  const cv = root.firstChild, c = cv.getContext('2d', { alpha: false }), trail = root.lastChild;
  let W = 1, H = 1, dpr = 1, q0 = 1, dirty = true, T = 0;
  const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2) * q0; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); for (const k in SPEC) raster(k); dirty = true };
  const raster = k => { if (!pics[k]) return; const [, h, q] = SPEC[k], t = tiles[k] = tiles[k] || document.createElement('canvas'); const z = Math.min(api.u * dpr * q, 8000 / TILE, Math.sqrt(14e6 / (TILE * h))); t.width = Math.ceil(TILE * z); t.height = Math.ceil(h * z); t.getContext('2d').drawImage(pics[k], 0, 0, t.width, t.height) };
  // A critically damped spring: quick, smooth, never overshoots
  const spring = (x, w) => ({ x, v: 0, to: x, w, step(dt) { const f = this.x - this.to, q = (this.v + this.w * f) * dt, e = Math.exp(-this.w * dt); this.v = (this.v - this.w * q) * e; this.x = this.to + (f + q) * e; if (Math.abs(this.x - this.to) < .001 && Math.abs(this.v) < .001) { this.x = this.to; this.v = 0; return false } return true }, cut(v) { this.x = this.to = v; this.v = 0; dirty = true } });

  /* ---- light: dawn, noon, dusk, night, blended by distance ---- */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), KEY = [0, .28, .58, .84, 1];
  const SKY = [['#f3d58c', '#f3d58c', '#f0c27a'], ['#c9d8a8', '#dfe0b0', '#f0dfa4'], ['#8f3f38', '#d9683c', '#efa14f'], ['#16283a', '#1e3c4a', '#2f5a5a'], ['#132334', '#1a3543', '#2b5454']].map(a => a.map(hex));
  const TINT = [[255, 190, 90, .06], [255, 255, 255, 0], [52, 22, 44, .34], [8, 22, 46, .56], [6, 18, 42, .6]];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgb = a => `rgb(${a.map(Math.round).join()})`;
  const up = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));

  /* ---- particles ---- */
  const bits = [], motes = Array.from({ length: 18 }, (_, i) => ({ x: r(), y: r(), z: .5 + r(), a: r() * 6.3, s: .4 + r() })), flies = [0, 1].map(i => ({ o: i * 820 + 300, y: 230 + (i * 83) % 190, c: ['#f3e3b4', '#e4703a'][i], a: i * 1.7 }));
  const drawBits = dt => { for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t >= b.l) { bits.splice(i, 1); continue } b.vy += b.g * dt; b.vx *= 1 - 1.2 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; const k = 1 - b.t / b.l, u = api.u; c.save(); c.translate(b.x * u - px(), b.y * u - api.lift.x); c.rotate(b.a); c.globalAlpha = Math.min(1, k * 1.8) * b.o; c.fillStyle = b.c; c.beginPath(); c.ellipse(0, 0, b.r * u * (b.puff ? 1 + b.t * 2 : 1), b.r * u * (b.puff ? 1 + b.t * 2 : .55), 0, 0, 7); c.fill(); c.restore() } c.globalAlpha = 1 };

  const halos = {}, halo = col => { if (halos[col]) return halos[col]; const t = halos[col] = document.createElement('canvas'); t.width = t.height = 128; const x = t.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${col},.42)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return t };
  const px = () => api.cam.x * PACE * api.u - W * api.focus.x;
  const strip = (k, speed) => { const t = tiles[k]; if (!t) return; const u = api.u, w = TILE * u, [y, h] = SPEC[k], o = px() * speed; for (let x = -(((o % w) + w) % w); x < W; x += w) c.drawImage(t, x, y * u - api.lift.x * (.25 + .75 * speed), w + .6, h * u) };
  const biome = k => k < 0 ? 'leafy' : ['leafy', 'leafy', 'reeds', 'reeds', 'glow', 'glow', 'glow'][k % 7];
  const draw = dt => {
    const u = api.u, L = api.lift.x, m = Math.max(0, api.cam.x) % 1200, p = .5 + .5 * (m > 600 ? 1200 - m : m) / 600; let i = 0; while (i < 3 && p > KEY[i + 1]) i++; const t = up(p, KEY[i], KEY[i + 1]), sky = SKY[i].map((a, j) => mix(a, SKY[i + 1][j], t)), night = up(p, .64, .86), day = 1 - night;
    let g = c.createLinearGradient(0, 0, 0, 560 * u); g.addColorStop(0, rgb(sky[0])); g.addColorStop(.55, rgb(sky[1])); g.addColorStop(1, rgb(sky[2])); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // Sun, then moon
    const orb = (x, y, col, a) => { if (a <= 0) return; c.fillStyle = col; c.globalAlpha = a * .22; c.beginPath(); c.arc(x, y, 128 * u, 0, 7); c.fill(); c.globalAlpha = a; c.beginPath(); c.arc(x, y, 92 * u, 0, 7); c.fill(); c.globalAlpha = 1 };
    orb(W * (.6 + p * .18), u * (300 - 130 * Math.sin(Math.PI * Math.min(1, p / .78)) + 130 * up(p, .5, .8)) - L * .1, '#f6c066', 1 - up(p, .7, .8)); orb(W * .68, u * (300 - 90 * up(p, .72, 1)) - L * .1, '#f0e2b6', up(p, .74, .88));
    strip('far', .18);
    strip('mid', .42);
    g = c.createLinearGradient(0, 300 * u - L, 0, 540 * u - L); const hz = sky[1].map(Math.round).join(); g.addColorStop(0, `rgba(${hz},0)`); g.addColorStop(1, `rgba(${hz},.22)`); c.fillStyle = g; c.fillRect(0, 300 * u - L, W, 240 * u);
    strip('base', 1);
    const w = TILE * u, first = Math.floor(px() / w), caps1 = []; for (let k = first; k * w - px() < W; k++) { const b = biome(k), t = tiles[b]; if (t) c.drawImage(t, k * w - px(), -60 * u - L, w, 660 * u); if (b === 'glow') caps1.push(k * w - px()) }
    strip('ground', 1); if (tiles.soil) { const o = ((px() % w) + w) % w; for (let x = -o; x < W; x += w) c.drawImage(tiles.soil, x, 564 * u - L, w + .6, SOIL * u) } const end = (564 + SOIL) * u - L; if (end < H) { c.fillStyle = EARTH; c.fillRect(0, end - 1, W, H - end + 1) }
    const tn = mix(TINT[i], TINT[i + 1], t); if (tn[3] > .01) { c.fillStyle = `rgba(${tn.slice(0, 3).map(Math.round).join()},${tn[3].toFixed(3)})`; c.fillRect(0, 0, W, H) }
    if (caps1.length) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .25 + .75 * night; for (const x0 of caps1) for (const [x, y, q, col] of caps) { const X = x0 + x * u, Y = y * u - L, Q = q * u * (1.15 + .1 * Math.sin(T * 1.6 + x)); if (X < -Q || X > W + Q) continue; c.drawImage(halo(col), X - Q, Y - Q, Q * 2, Q * 2) } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1 }
    // Pollen by day, fireflies by night
    for (const q of motes) { const x = ((q.x * W * 1.2 - px() * .5 * q.z + Math.sin(T * .4 * q.s + q.a) * 40 * u) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * .1, y = (90 + q.y * 400 + Math.cos(T * .5 * q.s + q.a) * 26) * u - L, bl = .5 + .5 * Math.sin(T * 1.8 * q.s + q.a), rr = (night > .5 ? 3.4 : 2.2) * q.z * u; if (night > .1) { c.globalAlpha = night * bl * .28; c.fillStyle = '#e9ff7a'; c.beginPath(); c.arc(x, y, rr * 3.4, 0, 7); c.fill() } c.globalAlpha = night * bl + day * .55; c.fillStyle = night > .5 ? '#f8ffb0' : '#fffbe0'; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill() }
    if (day > .1) for (const f of flies) { const span = W + 300 * u, x = ((f.o * u + T * 34 * u - px() * .8) % span + span) % span - 150 * u, y = (f.y + Math.sin(T * 1.3 + f.a) * 34) * u - L, fl = Math.abs(Math.sin(T * 9 + f.a)); c.globalAlpha = day; c.fillStyle = f.c; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * 8 * u * fl, y - 3 * u, 9 * u * fl + 1, 11 * u, d * .5, 0, 7); c.ellipse(x + d * 6 * u * fl, y + 8 * u, 6 * u * fl + 1, 7 * u, -d * .4, 0, 7); c.fill() } c.fillStyle = '#0c2a1f'; c.fillRect(x - 1.3 * u, y - 9 * u, 2.6 * u, 20 * u) } c.globalAlpha = 1;
    drawBits(dt);
  };

  const place = o => { const z = o.bug ? api.zoom.x : 1; o.e.style.transform = `translate3d(${((o.at * PACE + (o.dx || 0)) * api.u).toFixed(2)}px,${(-o.up * api.u).toFixed(2)}px,0)` + (o.bug ? ` rotate(${o.rot.toFixed(2)}deg) scale(${(z * o.sx).toFixed(4)},${(z * o.sy).toFixed(4)})` : '') };
  const api = {
    u: 1, cam: spring(0, 9), focus: spring(.5, 6), lift: spring(0, 9), zoom: spring(1, 6), trail, things: new Set(), hooks: new Set(), PACE, FEET,
    // h is the height left for the trail above the panel. It only changes when the window does
    size(w, h, full) { if (w === W && full === H && api.u === h / 600) return; W = w; H = full; api.u = h / 600; api.cam.w = W < 760 ? 15 : 9; cv.style.width = W + 'px'; cv.style.height = H + 'px'; root.style.setProperty('--u', api.u + 'px'); fit(); for (const o of api.things) place(o) },
    quality(q) { if (q !== q0) { q0 = q; fit() } },
    put(cls, at, html = '') { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; trail.append(e); const o = { e, at, up: 0, rot: 0, sx: 1, sy: 1, bug: cls === 'bug', move(a, h = 0) { o.at = a; o.up = h; place(o) }, drop() { e.remove(); api.things.delete(o) } }; place(o); api.things.add(o); return o },
    clear() { trail.innerHTML = ''; api.things.clear(); bits.length = 0 },
    // Petals, dust and sparks, thrown from a pace on the trail
    burst(at, h, k, cols, o = {}) { if (calm) return; for (let i = 0; i < k; i++) { const a = (o.flat ? Math.PI * (1 + Math.random()) : Math.random() * 6.3), v = (o.v || 260) * (.35 + Math.random()); bits.push({ x: at * PACE + (Math.random() - .5) * (o.wide || 20), y: FEET - h, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (o.flat ? .35 : 1), g: o.g ?? 420, r: (o.r || 8) * (.6 + Math.random() * .8), c: cols[i % cols.length], a, w: (Math.random() - .5) * 14, t: 0, l: (o.life || 1.3) * (.7 + Math.random() * .6), o: o.o || 1, puff: o.puff }) } },
  };
  let last = 0, slow = 0, seen = 0, odd = false, owed = 0;
  const loop = t => { requestAnimationFrame(loop); const ms = t - last, dt = Math.min(.05, ms / 1000 || .016); last = t; if (document.hidden) return;
    for (const f of api.hooks) f(dt, t);
    if (calm) for (const k of ['cam', 'focus', 'lift', 'zoom']) if (api[k].x !== api[k].to) api[k].cut(api[k].to);
    const z = api.zoom.step(dt), moving = [api.cam.step(dt), api.focus.step(dt), api.lift.step(dt), z].some(Boolean);
    if (z || dirty) for (const o of api.things) if (o.bug) place(o);
    if (calm && !moving && !dirty) return; if (!calm) T += dt; owed += dt;
    if (moving) { if (ms < 200) { seen++; slow += ms } } else if (seen > 60) { const avg = slow / seen; seen = slow = 0; if (avg > 23 && q0 > .5) api.quality(q0 - .2) }
    odd = !odd; if (!moving && !dirty && !bits.length && odd) return;
    dirty = false; draw(owed); owed = 0;
    trail.style.transform = `translate3d(${(-px()).toFixed(2)}px,${(-api.lift.x).toFixed(2)}px,0)` };
  requestAnimationFrame(loop);
  return api;
};
