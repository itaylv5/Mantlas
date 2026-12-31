// The hero, as pixel art. Drawn from code on a 64 x 60 grid, one small frame at a time, then outlined.
// mantis() gives the element to put on the page. mantisFrame() redraws it when its pose changes.
{
  const GW = 64, GH = 60, TOP = 6;
  const draw = (cv, skin, { fly, sad, beat, puff, blink }) => {
    const g = new Array(GW * GH).fill(null), dot = (x, y, c) => { x = Math.round(x); y = Math.round(y) + TOP; if (x >= 0 && y >= 0 && x < GW && y < GH) g[y * GW + x] = c };
    const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c) };
    const line = (pts, w, c) => { for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = pts[k], [d, e] = pts[k + 1], n = Math.max(Math.abs(d - a), Math.abs(e - b), 1); for (let i = 0; i <= n; i++) box(Math.round(a + (d - a) * i / n - (w - 1) / 2), Math.round(b + (e - b) * i / n - (w - 1) / 2), w, w, c) } };
    const poly = (p, c) => { for (let y = -TOP; y < GH - TOP; y++) { const xs = []; p.forEach(([a, b], i) => { const [d, e] = p[(i + 1) % p.length]; if (b > y !== e > y) xs.push(a + (y - b) / (e - b) * (d - a)) }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) dot(x, y, c) } };
    const oval = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / (rx + .35)) ** 2 + (y / (ry + .35)) ** 2 <= 1) dot(cx + x, cy + y, c) };
    const { m, md, ml, w } = skin, ink = '#17201b', amber = '#f0b45e', cream = '#f8ebc8', up = puff ? 1 : 0, low = sad ? 4 : 0;
    // far legs, near legs, boots
    if (fly) { line([[29, 32], [25, 39], [18, 39]], 2, md); line([[33, 31], [32, 38], [26, 41]], 2, md); line([[26, 33], [20, 38], [13, 36]], 2, m); box(10, 35, 4, 3, w); box(16, 39, 4, 3, w); box(23, 41, 4, 3, w) }
    else { line([[28, 32], [23, 25], [17, 47]], 2, md); line([[33, 31], [38, 26], [41, 47]], 2, md); line([[26, 32], [17, 27], [9, 47]], 2, m); line([[31, 32], [33, 25], [30, 47]], 2, m); for (const x of [15, 40, 7, 28]) { box(x, 47, 4, 4, w); box(x + 4, 49, 3, 2, w) } }
    // wings: three beats, up, level, down
    if (fly) { const wing = (tx, ty, fat, c, rim) => { const [ax, ay] = [31, 27], n = 26; for (const [k, col] of [[1, rim], [0, c]]) for (let i = 0; i <= n; i++) { const q = i / n, w = Math.round(fat * Math.sin(Math.PI * Math.min(1, .1 + q ** 1.35 * .82))) - 1 + k; if (w >= 0) oval(ax + (tx - ax) * q, ay + (ty - ay) * q, w, w, col) } line([[ax, ay], [ax + (tx - ax) * .8, ay + (ty - ay) * .8]], 1, rim) }, [a, b] = [[[23, 1], [12, 4]], [[10, 8], [5, 15]], [[6, 21], [8, 28]]][beat];
      wing(a[0], a[1], 5, '#e2cf9c', '#b99f66'); wing(b[0], b[1], 6, cream, '#d8c48c') }
    // abdomen
    poly([[34, 28], [17, 31], [3, 40], [5, 43], [18, 42], [34, 34]], md); poly([[30, 36], [18, 40], [8, 41], [20, 37]], ml);
    if (!fly) { poly([[35, 26], [20, 26], [2, 39], [13, 37], [34, 32]], m); line([[31, 28], [20, 30], [12, 35]], 1, ml) } else line([[32, 30], [18, 34], [8, 40]], 2, m);
    // everything that breathes
    const y = up + (sad ? 2 : 0);
    line([[42, 21 + y], [49, 27 + y]], 3, md); line([[49, 27 + y], [55, 18 + y]], 3, md); line([[55, 18 + y], [53, 27 + y]], 2, md);
    line([[33, 31], [38, 24 + y], [44, 15 + y]], 5, m); line([[36, 29], [41, 22 + y], [45, 16 + y]], 1, ml);
    line([[41, 19 + y], [33, fly ? 17 : 21 + y], [26, fly ? 15 + beat : 23 + y]], 3, w); line([[39, 17 + y], [46, 19 + y]], 4, w);
    line([[40, 24 + y], [46, 31 + y]], 3, m); line([[46, 31 + y], [53, 22 + y]], 4, m); line([[47, 29 + y], [52, 23 + y]], 1, ml); line([[53, 22 + y], [51, 31 + y]], 2, md);
    // head, goggles, face
    const h = y + low; line([[43, 5 + h], [40, 0 + h], [33, -2 + h]], 1, md); line([[48, 5 + h], [52, 0 + h], [59, -1 + h]], 1, md); box(31, -3 + h, 2, 2, amber); box(60, -2 + h, 2, 2, amber);
    poly([[38, 6 + h], [42, 5 + h], [50, 5 + h], [54, 6 + h], [53, 12 + h], [48, 18 + h], [44, 18 + h], [39, 12 + h]], m); poly([[50, 12 + h], [53, 9 + h], [52, 13 + h], [48, 18 + h], [46, 18 + h]], md);
    for (const x of [40, 52]) { oval(x, 9 + h, 5, 5, ink); oval(x, 9 + h, 4, 4, amber); oval(x, 9 + h, 3, 3, blink ? md : fly ? '#a9d8c4' : cream); if (blink) box(x - 2, 9 + h, 5, 1, ink); else { box(x, 9 + h, 2, 3, ink); dot(x - 1, 7 + h, '#fff') } }
    box(45, 8 + h, 2, 2, ink); if (fly) box(45, 14 + h, 3, 3, ink); else if (sad) { box(45, 15 + h, 3, 1, ink); dot(44, 16 + h, ink); dot(48, 16 + h, ink) } else { dot(44, 14 + h, ink); box(45, 15 + h, 3, 1, ink); dot(48, 14 + h, ink) }
    // ink round the whole figure
    const c = cv.getContext('2d'); c.clearRect(0, 0, GW, GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = g[y * GW + x], edge = !v && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < GW && Y < GH && g[Y * GW + X] }); if (v || edge) { c.fillStyle = v || ink; c.fillRect(x, y, 1, 1) } }
  };
  window.mantis = () => `<canvas class="mantis" width="${GW}" height="${GH}"></canvas>`;
  window.mantisFrame = (bug, t) => { if (!bug.skin) return; const k = bug.e.classList, fly = k.contains('fly'), sad = k.contains('sad'), o = { fly, sad, beat: fly ? [0, 1, 2, 1][Math.floor(t / 95) % 4] : 0, puff: !fly && Math.floor(t / 620) % 2 === 1, blink: !fly && t % 3700 > 3560 }, key = JSON.stringify(o) + bug.skin.m; if (key !== bug.drawn) { bug.drawn = key; draw(bug.e.querySelector('canvas'), bug.skin, o) } };
}
