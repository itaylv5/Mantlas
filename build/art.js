// Draws card.png (the picture shown when a link is shared) from the game itself, and icon.png (home screens) from the logo, icon.svg.
// Run: node build/art.js   (needs Playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 878 } });
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => !document.getElementById('daily').disabled); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: '#home .card{display:none}#home .txt{gap:36px;width:auto;margin-left:64px;position:fixed;top:112px;padding:0}#home h1{--tp:7px!important}.tagline{font:700 32px/1.375 "Mantlas Pixel";color:#f8ebc8;background:#152c24;padding:18px 24px;width:602px}' });
  await p.evaluate(() => { const t = document.createElement('p'); t.className = 'tagline'; t.textContent = 'Name a place. The rarer it is, the further you leap.'; document.querySelector('#home .txt').append(t) }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(ROOT, 'card.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });
  const q = await b.newPage({ viewport: { width: 192, height: 192 } }); await q.setContent(`<style>body{margin:0}svg{display:block;width:192px}</style>` + fs.readFileSync(path.join(ROOT, 'icon.svg'), 'utf8').replace(/ rx="15"/, '')); await q.screenshot({ path: path.join(ROOT, 'icon.png') });
  await b.close() })();
