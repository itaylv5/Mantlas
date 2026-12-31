// The jungle, printed like a 1970s poster: few inks, bold outlines, striped earth and a sunburst sky. Art is drawn once from SVG into bitmaps, then one canvas composes every frame:
// sky, parallax trees, three stretches of trail, soil, light and particles.
// The mantis and the signs are page elements that share the same camera.
// Units: the visible scene is 600 units tall and the trail surface is at 530.
window.makeScene = (root, calm) => {
  const PACE = 20, TILE = 1800, FEET = 530, SOIL = 420;
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, R = (a, b) => a + r() * (b - a), n = v => v.toFixed(1);

  /* ---- art ---- */
  // spread() repeats things over the tile's edge so it loops. inside() keeps them clear of the edge, for one-off stretches
  const spread = (k, f, jitter = .5) => { let o = ''; for (let i = 0; i < k; i++) { const x = TILE * (i + .2 + r() * jitter) / k, seed = s; for (const X of [x - TILE, x, x + TILE]) if (X > -400 && X < TILE + 400) { s = seed; o += f(X, i) } } return o };
  const inside = (k, f, pad = 130) => { let o = ''; for (let i = 0; i < k; i++) o += f(pad + (TILE - 2 * pad) * (i + .15 + r() * .7) / k, i); return o };
  const leaf = (x, y, len, a, fill, rib, fat = .26) => `<g ${len < 30 ? 'stroke="none" ' : ''}transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})"><path fill="${fill}" d="M0 0C${n(len * .25)} ${n(-len * fat)} ${n(len * .7)} ${n(-len * fat)} ${n(len)} 0C${n(len * .7)} ${n(len * fat * .8)} ${n(len * .25)} ${n(len * fat * .8)} 0 0Z"/><path d="M0 0Q${n(len * .5)} ${n(-len * .04)} ${n(len * .94)} 0" fill="none" stroke="${rib}" stroke-width="${n(Math.max(1.4, len * .018))}"/></g>`;
  const bush = (x, y, size, k, fill, rib, fat) => { let o = ''; for (let i = 0; i < k; i++) o += leaf(x, y, size * R(.7, 1.05), -168 + 156 * i / (k - 1) + R(-6, 6), fill, rib, fat); return o };
  const palm = (x, y, size, fill, rib) => `<path d="M${n(x)} ${n(y)}Q${n(x + 14)} ${n((y + 520) / 2)} ${n(x - 6)} 530" fill="none" stroke="${rib}" stroke-width="13"/>` + [-172, -142, -106, -72, -38, -8].map(a => { const t = a * Math.PI / 180, ex = x + Math.cos(t) * size, ey = y + Math.sin(t) * size * .55 + size * .5; return `<path fill="${fill}" d="M${n(x)} ${n(y)}Q${n((x + ex) / 2)} ${n(y + Math.sin(t) * size * .95 - size * .1)} ${n(ex)} ${n(ey)}Q${n((x + ex) / 2)} ${n(y + Math.sin(t) * size * .5 + size * .12)} ${n(x)} ${n(y)}Z"/>` }).join('');
  const trunk = (x, w, fill, shade, light) => `<path fill="${fill}" d="M${n(x - w)} -60C${n(x - w * .7)} 260 ${n(x - w * .8)} 430 ${n(x - w * 2.2)} 540H${n(x + w * 2.2)}C${n(x + w * .8)} 430 ${n(x + w * .7)} 260 ${n(x + w)} -60Z"/><path fill="${shade}" d="M${n(x + w * .2)} -60C${n(x + w * .15)} 260 ${n(x + w * .25)} 430 ${n(x + w * .7)} 540H${n(x + w * 2.2)}C${n(x + w * .8)} 430 ${n(x + w * .7)} 260 ${n(x + w)} -60Z"/>` + (light ? `<path fill="none" stroke="${light}" stroke-width="4" stroke-linecap="round" d="M${n(x - w * .62)} 60C${n(x - w * .45)} 260 ${n(x - w * .55)} 400 ${n(x - w)} 490"/><ellipse cx="${n(x - w * .1)}" cy="${n(R(210, 330))}" rx="${n(w * .22)}" ry="${n(w * .34)}" fill="${shade}"/>` : '');
  const canopy = (y, size, fill, k) => `<rect y="-60" width="${TILE}" height="${n(60 + y * .55)}" fill="${fill}"/>` + spread(k, x => { const q = size * R(.7, 1.2); return `<ellipse cx="${n(x)}" cy="${n(y * R(.5, 1) - q * .3)}" rx="${n(q * 1.35)}" ry="${n(q * .72)}" fill="${fill}"/>` }, .6);
  const mound = (y, size, fill, k) => spread(k, x => { const q = size * R(.7, 1.3); return `<ellipse cx="${n(x)}" cy="${n(y + q * .2)}" rx="${n(q * 1.4)}" ry="${n(q * .8)}" fill="${fill}"/>` }, .6) + `<rect y="${y}" width="${TILE}" height="${600 - y}" fill="${fill}"/>`;
  const flower = (x, y, k, c, eye = '#ffd23f') => [-162, -90, -18, 54, 126].map(a => `<ellipse cx="${13 * k}" cy="0" rx="${13 * k}" ry="${8 * k}" fill="${c}" transform="translate(${n(x)} ${n(y)}) rotate(${a})"/>`).join('') + `<circle cx="${n(x)}" cy="${n(y)}" r="${5.5 * k}" fill="${eye}"/>`;
  const vine = (x, len, col, bloom) => { const b = R(-26, 26), X1 = x + b * .3; let o = `<path d="M${n(x)} -60Q${n(x + b)} ${n(len * .6)} ${n(X1)} ${n(len)}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`; for (let i = 1; i < 6; i++) { const t = i / 6; o += leaf(x + 2 * t * (1 - t) * b + t * t * b * .3, len * t * (1.2 - .2 * t), 22, i % 2 ? 30 : 150, col, col, .3) } return o + (bloom ? flower(X1, len + 8, 1, bloom) : '') };
  const mushroom = (x, y, k, c, spot = '#fff1d6') => `<path fill="#fff1d6" d="M${n(x - 5 * k)} ${n(y)}Q${n(x - 2 * k)} ${n(y - 12 * k)} ${n(x - 3 * k)} ${n(y - 20 * k)}H${n(x + 3 * k)}Q${n(x + 2 * k)} ${n(y - 12 * k)} ${n(x + 5 * k)} ${n(y)}Z"/><path fill="${c}" d="M${n(x - 16 * k)} ${n(y - 17 * k)}C${n(x - 14 * k)} ${n(y - 38 * k)} ${n(x + 14 * k)} ${n(y - 38 * k)} ${n(x + 16 * k)} ${n(y - 17 * k)}Q${n(x)} ${n(y - 12 * k)} ${n(x - 16 * k)} ${n(y - 17 * k)}Z"/><g fill="${spot}" opacity=".8"><circle cx="${n(x - 6 * k)}" cy="${n(y - 25 * k)}" r="${n(2 * k)}"/><circle cx="${n(x + 5 * k)}" cy="${n(y - 27 * k)}" r="${n(2.6 * k)}"/><circle cx="${n(x + 10 * k)}" cy="${n(y - 20 * k)}" r="${n(1.6 * k)}"/></g>`;
  const toucan = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-70 22Q0 8 92 18" stroke="#7a3a1f" stroke-width="11" fill="none" stroke-linecap="round"/><path fill="#1d3a44" d="M-30 58L-14 0C-14 -34 26 -44 38 -16C44 8 22 26 -4 22L-20 62Z"/><path fill="#fff6d6" d="M18 -28C36 -30 42 -10 34 2C24 6 12 0 14 -14Z"/><path fill="#f3a712" d="M34 -26C62 -36 84 -22 86 -2C70 -12 52 -8 36 -6Z"/><path fill="#e8443f" d="M36 -6C52 -8 70 -12 86 -2C70 0 50 2 37 0Z"/><circle cx="27" cy="-17" r="6" fill="#39b7d8"/><circle cx="27" cy="-17" r="3" fill="#2b1a12"/><path stroke="#f3a712" stroke-width="3" d="M2 20v8M11 18v8"/></g>`;
  const frog = (x, y) => `<g transform="translate(${x} ${y})"><path fill="#e8503a" d="M-30 0C-40 -10 -26 -30 -4 -30C22 -30 34 -12 28 0Z"/><path fill="#ff7a4d" d="M-14 -4C-14 -20 14 -22 20 -4Z"/><path stroke="#2b67c9" stroke-width="7" stroke-linecap="round" fill="none" d="M-26 -3L-36 0M22 -3L34 0M-14 -2L-10 0"/><circle cx="6" cy="-32" r="8" fill="#e8503a"/><circle cx="22" cy="-28" r="8" fill="#e8503a"/><circle cx="8" cy="-33" r="4.5" fill="#ffe45c"/><circle cx="24" cy="-29" r="4.5" fill="#ffe45c"/><circle cx="9" cy="-33" r="2.2" fill="#2b1a12"/><circle cx="25" cy="-29" r="2.2" fill="#2b1a12"/><path d="M10 -14Q19 -9 27 -16" stroke="#2b1a12" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  const sloth = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-110 -6Q0 10 120 -10" stroke="#7a3a1f" stroke-width="13" fill="none" stroke-linecap="round"/><path stroke="#8a6b4d" stroke-width="13" stroke-linecap="round" fill="none" d="M-34 40L-44 -4M36 40L48 -6"/><ellipse cx="0" cy="46" rx="48" ry="28" fill="#9c7b59"/><circle cx="50" cy="38" r="22" fill="#9c7b59"/><ellipse cx="54" cy="41" rx="16" ry="14" fill="#ecd9b8"/><path stroke="#5d432e" stroke-width="6" stroke-linecap="round" d="M43 37l5 3M66 36l-5 3"/><circle cx="55" cy="44" r="3.4" fill="#3a271a"/><path d="M48 49Q55 55 62 49" stroke="#3a271a" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  const bamboo = (x, w, c, d, l) => { let o = '', y = 540; const lean = R(-14, 14); while (y > -60) { const h = R(58, 82), X = x + lean * (540 - y) / 600; o += `<rect x="${n(X - w / 2)}" y="${n(y - h)}" width="${n(w)}" height="${n(h - 3)}" rx="4" fill="${c}"/><rect x="${n(X + w * .1)}" y="${n(y - h)}" width="${n(w * .4)}" height="${n(h - 3)}" rx="4" fill="${d}"/><rect x="${n(X - w * .32)}" y="${n(y - h + 6)}" width="${n(w * .14)}" height="${n(h - 16)}" rx="2" fill="${l}"/>`; if (r() < .42 && y < 460) { const a = r() < .5 ? 0 : 180; o += leaf(X, y - 2, R(44, 70), a + R(-34, 6) * (a ? -1 : 1), d, c, .13) + leaf(X, y - 2, R(38, 58), a + R(8, 40) * (a ? -1 : 1), c, d, .13) } y -= h } return o };
  const grass = (x, col, k = 1) => [-125, -105, -88, -70, -52].map(a => leaf(x, 512, R(14, 26) * k, a, col, col, .16)).join('');
  const caps = [];
  const art = {
    far: () => canopy(120, 90, '#c3b968', 12) + spread(15, x => trunk(x, 9, '#c3b968', '#b5ab5c')) + mound(440, 80, '#b0ab5e', 13),
    mid: () => spread(9, x => trunk(x, R(15, 22), '#6f8c45', '#627e3e')) + spread(5, x => palm(x, R(230, 300), 130, '#7f9a4a', '#6a8742')) + canopy(100, 95, '#7f9a4a', 11) + spread(8, x => vine(x, R(150, 270), '#6f8c45')) + mound(478, 62, '#6b8a45', 13),
    base: () => canopy(60, 84, '#2f6f5e', 11) + canopy(30, 60, '#1d5149', 13) + mound(512, 20, '#245f52', 22),
    leafy: () => inside(4, x => trunk(x, R(28, 40), '#a4572c', '#7a3a1f', '#d08a4a')) + inside(8, (x, i) => vine(x, R(120, 230), '#3f7f5a', i % 2 ? '#e4572e' : '#f3a712')) + toucan(1010, 196) + inside(8, (x, i) => bush(x, 526, R(90, 145), 7, i % 2 ? '#2f6f5e' : '#4f9160', i % 2 ? '#7fae62' : '#a9c26a', .17), 160) + inside(5, (x, i) => mushroom(x, 512, R(.9, 1.4), i % 2 ? '#e4572e' : '#ffc23c')) + frog(560, 512),
    reeds: () => inside(17, (x, i) => bamboo(x, R(20, 34), i % 3 ? '#a7b23c' : '#cdbb4b', i % 3 ? '#868f2e' : '#a8982f', i % 3 ? '#dcd77c' : '#f2e3a0'), 70) + sloth(900, 176) + inside(6, (x, i) => bush(x, 526, R(70, 115), 7, i % 2 ? '#4f9160' : '#2f6f5e', '#a9c26a', .13), 160) + inside(4, x => flower(x, R(488, 502), .9, '#fff6d6', '#f3a712')) + frog(1330, 512),
    glow: () => inside(3, x => trunk(x, R(44, 58), '#5b3a5c', '#432a48', '#8d5f82'), 220) + inside(7, (x, i) => vine(x, R(110, 220), '#3f8a78', i % 2 ? '#8fd3b6' : '#f0874f')) + inside(7, (x, i) => { const k = R(2.3, 4.4), c = i % 2 ? '#2a9d8f' : '#e4572e'; caps.push([x, 512 - 26 * k, k * 34, i % 2 ? '120,255,240' : '255,130,190']); return mushroom(x, 516, k, c) }, 150) + inside(5, x => bush(x, 526, R(70, 110), 7, '#226558', '#4aa38a', .15), 170),
    ground: () => `<rect x="-20" y="506" width="${TILE + 40}" height="60" fill="#f2c57c"/><rect x="-20" y="506" width="${TILE + 40}" height="7" fill="#fbe3ae"/><rect x="-20" y="556" width="${TILE + 40}" height="8" fill="#dda05a"/>` + spread(26, x => `<ellipse cx="${n(x)}" cy="${n(R(522, 550))}" rx="${n(R(5, 15))}" ry="${n(R(2.5, 5))}" fill="${r() > .5 ? '#fbe3ae' : '#dda05a'}"/>`) + spread(46, x => grass(x, '#4f9160')),
    soil: () => { const bands = ['#7a3a1f', '#e4572e', '#f3a712', '#fbe3ae', '#2a9d8f', '#1d4e5f', '#2b1a12']; let o = `<rect width="${TILE}" height="${SOIL}" fill="${bands[0]}"/>`, y = 34;
      bands.slice(1).forEach((b, i) => { const a = 16 + i * 3; let d = `M-300 ${y}`; for (let k = 0; k < 8; k++) d += `q75 ${k % 2 ? a : -a} 150 0t150 0`.replace(/q75 (-?\d+) 150 0t150 0/, (m, v) => `q75 ${v} 150 0q75 ${-v} 150 0`); o += `<path fill="${b}" stroke="#2b1a12" stroke-width="4" d="${d}V${SOIL + 9}H-300Z"/>`; y += i === 3 ? 62 : 44 });
      return o + spread(7, x => { const Y = R(312, 392); return [0, 1, 2, 3, 4].map(i => `<circle cx="${n(x + Math.cos(i * 1.15) * (26 - i * 4.4))}" cy="${n(Y + Math.sin(i * 1.15) * (26 - i * 4.4))}" r="${n(12 - i * 1.8)}" fill="none" stroke="#7a3a1f" stroke-width="4"/>`).join('') }) },
  };
  // name: [top edge, height, detail]. Distant layers need fewer pixels
  const SPEC = { far: [-60, 660, .6], mid: [-60, 660, .75], base: [-60, 660, 1], leafy: [-60, 660, 1], reeds: [-60, 660, 1], glow: [-60, 660, 1], ground: [470, 96, 1], soil: [0, SOIL, .75] };
  const INKED = { leafy: 3, reeds: 3, glow: 3, ground: 2 };
  const pics = {}, tiles = {};
  for (const k in SPEC) { const img = new Image(), [y, h] = SPEC[k]; img.onload = () => { pics[k] = img; raster(k); dirty = true }; img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${h}" viewBox="0 ${y} ${TILE} ${h}">${INKED[k] ? `<g stroke="#2b1a12" stroke-width="${INKED[k]}" stroke-linejoin="round">${art[k]()}</g>` : art[k]()}</svg>`) }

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
  const SKY = [['#f7b267', '#f9cf8f', '#fbe9bd'], ['#5fb8ab', '#b9dbae', '#fbe9bd'], ['#8c2f45', '#e4572e', '#f7b23b'], ['#14203c', '#1d4e5f', '#2f8f83'], ['#101a33', '#1a4557', '#2f8f83']].map(a => a.map(hex));
  const TINT = [[255, 170, 80, .1], [255, 240, 200, .04], [130, 30, 40, .2], [10, 24, 62, .5], [8, 20, 56, .55]];
  const SUN = ['#fbe3ae', '#f3a712', '#ee6c2b', '#c8372d'], MOON = ['#fff3d6', '#cfe3c0', '#7fc0b0', '#3f8f8f'];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgb = a => `rgb(${a.map(Math.round).join()})`;
  const up = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));

  /* ---- particles ---- */
  const bits = [], motes = Array.from({ length: 30 }, (_, i) => ({ x: r(), y: r(), z: .5 + r(), a: r() * 6.3, s: .4 + r() })), flies = [0, 1, 2, 3].map(i => ({ o: i * 820 + 300, y: 230 + (i * 83) % 190, c: ['#ff8fc4', '#fff6d6', '#7fd4f0', '#ffb84d'][i], a: i * 1.7 }));
  const drawBits = dt => { for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t >= b.l) { bits.splice(i, 1); continue } b.vy += b.g * dt; b.vx *= 1 - 1.2 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; const k = 1 - b.t / b.l, u = api.u; c.save(); c.translate(b.x * u - px(), b.y * u - api.lift.x); c.rotate(b.a); c.globalAlpha = Math.min(1, k * 1.8) * b.o; c.fillStyle = b.c; c.beginPath(); c.ellipse(0, 0, b.r * u * (b.puff ? 1 + b.t * 2 : 1), b.r * u * (b.puff ? 1 + b.t * 2 : .55), 0, 0, 7); c.fill(); c.restore() } c.globalAlpha = 1 };

  const halos = {}, halo = col => { if (halos[col]) return halos[col]; const t = halos[col] = document.createElement('canvas'); t.width = t.height = 128; const x = t.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${col},.42)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return t };
  // The striped ribbon a mantis draws across the sky, and the flashes when it lands
  const ribbons = new Set(), fx = [];
  const drawRibbons = dt => { const u = api.u, L = api.lift.x, X = px(); c.lineJoin = 'round'; c.lineCap = 'butt';
    for (const b of ribbons) { if (b.done) { b.cut += dt * b.pts.length * 1.9; if (b.cut >= b.pts.length) { ribbons.delete(b); continue } } const P = b.pts.slice(Math.floor(b.cut)); if (P.length < 2) continue; const n = b.cols.length, w = b.w * u;
      const line = (off, width, col) => { c.strokeStyle = col; c.lineWidth = width; c.beginPath(); P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], z = P[Math.min(P.length - 1, i + 1)], dx = z.x - a.x, dy = z.y - a.y, m = Math.hypot(dx, dy) || 1, wave = Math.sin(p.x * .02 - T * 5) * 5 * u * (1 - i / P.length), x = p.x * u - X - dy / m * off, y = p.y * u - L + dx / m * off + wave; i ? c.lineTo(x, y) : c.moveTo(x, y) }); c.stroke() };
      line(0, n * w + 7 * u, '#2b1a12'); for (let i = 0; i < n; i++) line((i - (n - 1) / 2) * w, w + .8, b.cols[i]) } };
  const drawFx = dt => { const u = api.u, L = api.lift.x; for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; if (f.t < 0) continue; const k = f.t / f.l; if (k >= 1) { fx.splice(i, 1); continue } const x = f.x * u - px(), y = f.y * u - L, e = 1 - (1 - k) ** 3; c.globalAlpha = Math.min(1, (1 - k) * 2);
    if (f.kind === 'ring') { const q = (f.a + (f.b - f.a) * e) * u; c.strokeStyle = '#2b1a12'; c.lineWidth = (f.w * (1 - k) + 5) * u; c.beginPath(); c.ellipse(x, y, q, q * f.flat, 0, 0, 7); c.stroke(); c.strokeStyle = f.c; c.lineWidth = Math.max(1, f.w * (1 - k)) * u; c.stroke() }
    else { const star = (q, col, turn) => { c.fillStyle = col; c.beginPath(); for (let s = 0; s < 28; s++) { const a = s * Math.PI / 14 + turn, d = q * (s % 2 ? .62 : 1) * (s % 4 ? 1 : 1.12); s ? c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d) : c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d) } c.closePath(); c.fill() }; const q = f.b * u * Math.min(1, e * 1.3), t = f.t * .7; star(q * 1.07, '#2b1a12', t); f.cols.forEach((col, s) => star(q * (1 - s * .22), col, t * (s % 2 ? -1 : 1))) } } c.globalAlpha = 1 };
  const px = () => api.cam.x * PACE * api.u - W * api.focus.x;
  const strip = (k, speed) => { const t = tiles[k]; if (!t) return; const u = api.u, w = TILE * u, [y, h] = SPEC[k], o = px() * speed; for (let x = -(((o % w) + w) % w); x < W; x += w) c.drawImage(t, x, y * u - api.lift.x * (.25 + .75 * speed), w + .6, h * u) };
  const biome = k => k < 0 ? 'leafy' : ['leafy', 'leafy', 'reeds', 'reeds', 'glow', 'glow', 'glow'][k % 7];
  const draw = dt => {
    const u = api.u, L = api.lift.x, m = Math.max(0, api.cam.x) % 1200, p = (m > 600 ? 1200 - m : m) / 600; let i = 0; while (i < 3 && p > KEY[i + 1]) i++; const t = up(p, KEY[i], KEY[i + 1]), sky = SKY[i].map((a, j) => mix(a, SKY[i + 1][j], t)), night = up(p, .64, .86), day = 1 - night;
    let g = c.createLinearGradient(0, 0, 0, 560 * u); g.addColorStop(0, rgb(sky[0])); g.addColorStop(.55, rgb(sky[1])); g.addColorStop(1, rgb(sky[2])); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // Sun, then moon
    const orb = (x, y, cols, a) => { if (a <= 0) return;
      // Rays turn slowly behind the disc, then rings of ink from the outside in
      const far = Math.hypot(W, H); c.globalAlpha = a * .2; c.fillStyle = cols[0]; c.beginPath(); for (let k = 0; k < 16; k++) { const t0 = T * .035 + k * Math.PI / 8; c.moveTo(x, y); c.lineTo(x + Math.cos(t0) * far, y + Math.sin(t0) * far); c.lineTo(x + Math.cos(t0 + .19) * far, y + Math.sin(t0 + .19) * far); c.closePath() } c.fill();
      c.globalAlpha = a; for (let k = 3; k >= 0; k--) { c.fillStyle = cols[k]; c.beginPath(); c.arc(x, y, (46 + k * 24 + Math.sin(T * .9 + k) * 2) * u, 0, 7); c.fill() } c.globalAlpha = 1 };
    orb(W * (.6 + p * .2), u * (290 - 130 * Math.sin(Math.PI * Math.min(1, p / .78)) + 120 * up(p, .5, .8)) - L * .1, SUN, 1 - up(p, .7, .8)); orb(W * .68, u * (300 - 90 * up(p, .72, 1)) - L * .1, MOON, up(p, .74, .88));
    strip('far', .18);
    strip('mid', .42);
    g = c.createLinearGradient(0, 300 * u - L, 0, 540 * u - L); const hz = sky[1].map(Math.round).join(); g.addColorStop(0, `rgba(${hz},0)`); g.addColorStop(1, `rgba(${hz},.3)`); c.fillStyle = g; c.fillRect(0, 300 * u - L, W, 240 * u);
    strip('base', 1);
    const w = TILE * u, first = Math.floor(px() / w), caps1 = []; for (let k = first; k * w - px() < W; k++) { const b = biome(k), t = tiles[b]; if (t) c.drawImage(t, k * w - px(), -60 * u - L, w, 660 * u); if (b === 'glow') caps1.push(k * w - px()) }
    strip('ground', 1); if (tiles.soil) { const o = ((px() % w) + w) % w; for (let x = -o; x < W; x += w) c.drawImage(tiles.soil, x, 564 * u - L, w + .6, SOIL * u) } const end = (564 + SOIL) * u - L; if (end < H) { c.fillStyle = '#2b1a12'; c.fillRect(0, end - 1, W, H - end + 1) }
    const tn = mix(TINT[i], TINT[i + 1], t); if (tn[3] > .01) { c.fillStyle = `rgba(${tn.slice(0, 3).map(Math.round).join()},${tn[3].toFixed(3)})`; c.fillRect(0, 0, W, H) }
    if (caps1.length) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .25 + .75 * night; for (const x0 of caps1) for (const [x, y, q, col] of caps) { const X = x0 + x * u, Y = y * u - L, Q = q * u * (1.15 + .1 * Math.sin(T * 1.6 + x)); if (X < -Q || X > W + Q) continue; c.drawImage(halo(col), X - Q, Y - Q, Q * 2, Q * 2) } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1 }
    // Pollen by day, fireflies by night
    for (const q of motes) { const x = ((q.x * W * 1.2 - px() * .5 * q.z + Math.sin(T * .4 * q.s + q.a) * 40 * u) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * .1, y = (90 + q.y * 400 + Math.cos(T * .5 * q.s + q.a) * 26) * u - L, bl = .5 + .5 * Math.sin(T * 1.8 * q.s + q.a), rr = (night > .5 ? 3.4 : 2.2) * q.z * u; if (night > .1) { c.globalAlpha = night * bl * .28; c.fillStyle = '#e9ff7a'; c.beginPath(); c.arc(x, y, rr * 3.4, 0, 7); c.fill() } c.globalAlpha = night * bl + day * .55; c.fillStyle = night > .5 ? '#f8ffb0' : '#fffbe0'; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill() }
    if (day > .1) for (const f of flies) { const span = W + 300 * u, x = ((f.o * u + T * 34 * u - px() * .8) % span + span) % span - 150 * u, y = (f.y + Math.sin(T * 1.3 + f.a) * 34) * u - L, fl = Math.abs(Math.sin(T * 9 + f.a)); c.globalAlpha = day; c.fillStyle = f.c; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * 8 * u * fl, y - 3 * u, 9 * u * fl + 1, 11 * u, d * .5, 0, 7); c.ellipse(x + d * 6 * u * fl, y + 8 * u, 6 * u * fl + 1, 7 * u, -d * .4, 0, 7); c.fill() } c.fillStyle = '#0c2a1f'; c.fillRect(x - 1.3 * u, y - 9 * u, 2.6 * u, 20 * u) } c.globalAlpha = 1;
    drawFx(dt); drawRibbons(dt); drawBits(dt);
  };

  const place = o => { const z = o.bug ? api.zoom.x : 1; o.e.style.transform = `translate3d(${((o.at * PACE + (o.dx || 0)) * api.u).toFixed(2)}px,${(-o.up * api.u).toFixed(2)}px,0)` + (o.bug ? ` translateY(${(-64 * api.u * z).toFixed(1)}px) rotate(${o.spin.toFixed(1)}deg) translateY(${(64 * api.u * z).toFixed(1)}px) rotate(${o.rot.toFixed(2)}deg) scale(${(z * o.sx).toFixed(4)},${(z * o.sy).toFixed(4)})` : '') };
  const api = {
    u: 1, cam: spring(0, 9), focus: spring(.5, 6), lift: spring(0, 9), zoom: spring(1, 6), trail, things: new Set(), hooks: new Set(), PACE, FEET,
    // h is the height left for the trail above the panel. It only changes when the window does
    size(w, h, full) { if (w === W && full === H && api.u === h / 600) return; W = w; H = full; api.u = h / 600; api.cam.w = W < 760 ? 15 : 9; cv.style.width = W + 'px'; cv.style.height = H + 'px'; root.style.setProperty('--u', api.u + 'px'); fit(); for (const o of api.things) place(o) },
    quality(q) { if (q !== q0) { q0 = q; fit() } },
    put(cls, at, html = '') { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; trail.append(e); const o = { e, at, up: 0, rot: 0, spin: 0, sx: 1, sy: 1, bug: cls === 'bug', move(a, h = 0) { o.at = a; o.up = h; place(o) }, drop() { e.remove(); api.things.delete(o) } }; place(o); api.things.add(o); return o },
    clear() { trail.innerHTML = ''; api.things.clear(); bits.length = fx.length = 0; ribbons.clear() },
    ribbon(cols, w = 11) { const b = { cols, w, pts: [], cut: 0, done: false }; if (!calm) ribbons.add(b); return { add(at, up) { b.pts.push({ x: at, y: FEET - up }) }, end() { b.done = true } } },
    ring(x, up, col, o = {}) { if (!calm) fx.push({ kind: 'ring', x, y: FEET - up, a: o.a || 10, b: o.b || 160, w: o.w || 14, flat: o.flat || 1, c: col, t: -(o.wait || 0), l: o.life || .6 }) },
    star(x, up, cols, size, life = 1.1) { if (!calm) fx.push({ kind: 'star', x, y: FEET - up, cols, b: size, t: 0, l: life }) },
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
    odd = !odd; if (!moving && !dirty && !bits.length && !ribbons.size && !fx.length && odd) return;
    dirty = false; draw(owed); owed = 0;
    trail.style.transform = `translate3d(${(-px()).toFixed(2)}px,${(-api.lift.x).toFixed(2)}px,0)` };
  requestAnimationFrame(loop);
  return api;
};
