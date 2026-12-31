// Draws icon.svg, icon.png (home screens) and card.png (the picture shown when a link is shared) from the game itself.
// Run: node build/art.js   (needs Playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 878 } });
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => !document.getElementById('daily').disabled); await p.waitForTimeout(1500);
  const svg = await p.evaluate(() => {
    const e = document.createElement('div'); e.innerHTML = mantis(); mantisFrame({ e, skin: { m: '#9fb84a', md: '#64802f', ml: '#d9df94', w: '#c65a33' } }, 0);
    // Just the head, on a low sun
    const N = 32, X0 = 30, Y0 = 2, d = e.firstChild.getContext('2d').getImageData(X0, Y0, N, N).data, rows = {}, put = (c, x, y, w) => (rows[c] = rows[c] || []).push(`M${x} ${y}h${w}v1h-${w}z`);
    const at = (x, y) => { const v = y - 5, i = (v * N + x) * 4; if (v >= 0 && d[i + 3] && v < 23 && !(v > 19 && (x < 13 || x > 19))) return '#' + [0, 1, 2].map(k => d[i + k].toString(16).padStart(2, '0')).join(''); const r = Math.hypot(x - 15.5, y - 17); return r < 14.6 ? '#f0b45e' : '#b8463a' };
    for (let y = 0; y < N; y++) for (let x = 0, s = 0; x < N; x++) if (x === N - 1 || at(x + 1, y) !== at(x, y)) { put(at(x, y), s, y, x - s + 1); s = x + 1 }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges">${Object.entries(rows).map(([c, a]) => `<path fill="${c}" d="${a.join('')}"/>`).join('')}</svg>` });
  fs.writeFileSync(path.join(ROOT, 'icon.svg'), svg);
  await p.addStyleTag({ content: '#home .card{display:none}#home .txt{gap:36px;width:auto;margin-left:64px;position:fixed;top:112px;padding:0}#home h1{--tp:7px!important}.tagline{font:700 32px/1.375 "Mantlas Pixel";color:#f8ebc8;background:#152c24;padding:18px 24px;width:602px}' });
  await p.evaluate(() => { const t = document.createElement('p'); t.className = 'tagline'; t.textContent = 'Name a place. The rarer it is, the further you leap.'; document.querySelector('#home .txt').append(t) }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(ROOT, 'card.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });
  const q = await b.newPage({ viewport: { width: 192, height: 192 } }); await q.setContent(`<style>body{margin:0}svg{display:block;width:192px}</style>` + svg); await q.screenshot({ path: path.join(ROOT, 'icon.png') });
  await b.close() })();
