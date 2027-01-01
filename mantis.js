// The hero, as a small old-game sprite. Drawn from code on a 46 x 42 grid in a handful of flat colours, then outlined.
// mantis() gives the element to put on the page. mantisFrame() redraws it when its pose changes.
{
  const GW = 46, GH = 42, TOP = 3, INK = '#14201b', CREAM = '#f8ebc8', AMBER = '#f0b45e';
  // Wing tips through one beat: near wing, far wing
  const BEAT = [[[11, 1], [19, -2]], [[6, 5], [13, 1]], [[3, 11], [8, 7]], [[3, 17], [6, 14]], [[6, 22], [8, 20]], [[4, 14], [8, 11]]];
  const paint = (cv, skin, { fly, sad, beat, puff, blink, sway }) => {
    const g = new Array(GW * GH).fill(null), dot = (x, y, c) => { x = Math.round(x); y = Math.round(y) + TOP; if (x >= 0 && y >= 0 && x < GW && y < GH) g[y * GW + x] = c };
    const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c) };
    const line = (pts, w, c) => { for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = pts[k], [d, e] = pts[k + 1], n = Math.max(Math.abs(d - a), Math.abs(e - b), 1); for (let i = 0; i <= n; i++) box(Math.round(a + (d - a) * i / n - (w - 1) / 2), Math.round(b + (e - b) * i / n - (w - 1) / 2), w, w, c) } };
    const poly = (p, c) => { for (let y = -TOP; y < GH - TOP; y++) { const xs = []; p.forEach(([a, b], i) => { const [d, e] = p[(i + 1) % p.length]; if (b > y !== e > y) xs.push(a + (y - b) / (e - b) * (d - a)) }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) dot(x, y, c) } };
    const oval = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / (rx + .35)) ** 2 + (y / (ry + .35)) ** 2 <= 1) dot(cx + x, cy + y, c) };
    const { m, md, ml, w } = skin, h = (puff ? 1 : 0) + (sad ? 3 : 0), y = puff ? 1 : 0;
    // legs and boots
    if (fly) { line([[20, 24], [15, 29], [10, 28]], 2, md); line([[23, 24], [20, 30], [16, 31]], 2, m); box(7, 27, 3, 2, w); box(13, 31, 3, 2, w) }
    else { line([[19, 24], [16, 29], [14, 35]], 1, md); line([[25, 24], [28, 29], [29, 35]], 1, md); line([[18, 24], [12, 28], [8, 35]], 2, m); line([[23, 24], [23, 35]], 2, m); for (const x of [13, 28]) box(x, 35, 4, 2, w); for (const x of [7, 22]) box(x, 35, 4, 2, w) }
    // wings
    if (fly) { const wing = ([tx, ty], fat, c, rim) => { const n = 20; for (const [k, col] of [[1, rim], [0, c]]) for (let i = 0; i <= n; i++) { const q = i / n, z = Math.round(fat * Math.sin(Math.PI * Math.min(1, .1 + q ** 1.35 * .82))) - 1 + k; if (z >= 0) oval(23 + (tx - 23) * q, 20 + (ty - 20) * q, z, z, col) } }; wing(BEAT[beat][1], 4, '#dcc890', '#a8925c'); wing(BEAT[beat][0], 4, CREAM, '#c9b27a') }
    // long body: flat green, one dark belly, one bright stripe
    poly([[25, 20], [13, 22], [1, 29], [3, 32], [13, 30], [25, 26]], md); poly([[26, 19], [14, 20], [0, 28], [10, 27], [25, 24]], m); line([[22, 21], [14, 23], [7, 26]], 1, ml);
    // chest and the folded arm
    line([[24, 22], [28, 16 + y], [31, 12 + y]], 4, m); line([[31, 15 + y], [35, 19 + y], [39, 13 + y]], 2, md); line([[28, 17 + y], [33, 22 + y]], 2, m); line([[33, 22 + y], [38, 16 + y]], 3, m); line([[38, 15 + y], [36, 21 + y]], 2, md); dot(35, 19 + y, ml); dot(36, 18 + y, ml);
    // scarf, with a tail that flutters
    const f = [0, 1, 0, -1][sway]; box(27, 12 + y, 6, 3, w); line(fly ? [[27, 12 + y], [22, 11 + f], [16, 11 - f]] : [[28, 13 + y], [23, 14 + y], [19, 17 + y + (sway > 1 ? 1 : 0)]], 3, w);
    // head, goggles, face
    line([[31, 3 + h], [30, 0 + h], [25, -1 + h + (sway === 2 ? 1 : 0)]], 1, m); line([[35, 3 + h], [36, 0 + h], [42, -1 + h + (sway === 1 ? 1 : 0)]], 1, m); box(24, -2 + h + (sway === 2 ? 1 : 0), 2, 2, AMBER); box(42, -2 + h + (sway === 1 ? 1 : 0), 2, 2, AMBER);
    poly([[28, 3 + h], [38, 3 + h], [39, 7 + h], [35, 13 + h], [31, 13 + h], [27, 7 + h]], m); poly([[36, 8 + h], [39, 7 + h], [35, 13 + h], [33, 13 + h]], md);
    for (const x of [28, 38]) { oval(x, 6 + h, 4, 4, INK); oval(x, 6 + h, 3, 3, AMBER); oval(x, 6 + h, 2, 2, blink ? md : fly ? '#b5e0cd' : CREAM); if (blink) box(x - 1, 6 + h, 3, 1, INK); else box(x, 6 + h, 2, 2, INK) }
    box(32, 5 + h, 2, 1, INK); if (fly) box(32, 10 + h, 2, 2, INK); else if (sad) { box(32, 10 + h, 2, 1, INK); dot(31, 11 + h, INK); dot(34, 11 + h, INK) } else { dot(31, 9 + h, INK); box(32, 10 + h, 2, 1, INK); dot(34, 9 + h, INK) }
    // one dark line round the whole figure
    const c = cv.getContext('2d'); c.clearRect(0, 0, GW, GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = g[y * GW + x], edge = !v && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < GW && Y < GH && g[Y * GW + X] }); if (v || edge) { c.fillStyle = v || INK; c.fillRect(x, y, 1, 1) } }
  };
  window.mantis = () => `<canvas class="mantis" width="${GW}" height="${GH}"></canvas>`;
  // Each pose is drawn once per colour, then reused, so a beating wing costs nothing
  const ready = new Map();
  window.mantisFrame = (bug, t) => { if (!bug.skin) return; const k = bug.e.classList, fly = k.contains('fly'), sad = k.contains('sad'), o = { fly, sad, beat: fly ? Math.floor(t / 55) % 6 : 0, puff: !fly && Math.floor(t / 560) % 2 === 1, blink: !fly && t % 3700 > 3570, sway: Math.floor(t / (fly ? 110 : 280)) % 4 }, key = [fly, sad, o.beat, o.puff, o.blink, o.sway, bug.skin.m, bug.skin.w].join(); if (key === bug.drawn) return; bug.drawn = key;
    let f = ready.get(key); if (!f) { f = document.createElement('canvas'); f.width = GW; f.height = GH; paint(f, bug.skin, o); ready.set(key, f) } const c = bug.e.querySelector('canvas').getContext('2d'); c.clearRect(0, 0, GW, GH); c.drawImage(f, 0, 0) };
}
