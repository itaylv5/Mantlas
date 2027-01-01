// A player's record must survive every update. Run: node build/record_test.js   (needs Playwright)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), http = require('http'), ROOT = path.join(__dirname, '..');
const TYPE = { js: 'text/javascript', html: 'text/html', svg: 'image/svg+xml', png: 'image/png' }, web = http.createServer((q, r) => { const f = path.join(ROOT, path.basename(q.url.split(/[?#]/)[0]) || 'index.html'); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[f.split('.').pop()] || 'text/plain' }); r.end(d) }) });
let PAGE;
let bad = 0; const is = (what, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', what, ok ? '' : JSON.stringify(got) + ' should be ' + JSON.stringify(want)) };
(async () => {
  await new Promise(r => web.listen(0, r)); PAGE = `http://localhost:${web.address().port}/`;
  const b = await chromium.launch();
  // A device whose clock says `day`, with these things saved
  const device = async (day, saved = {}, hash = '') => { const c = await b.newContext({ viewport: { width: 900, height: 700 }, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => { bad++; console.log('FAIL error on the page:', e.message) }); await p.clock.install({ time: new Date(day + 'T12:00:00') });
    await p.addInitScript(s => { window.MANTLAS_STATS = { url: '', key: '' }; /* never send test scores to the live tally */ window.__copied = ''; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.__copied = t } } }); if (!localStorage.getItem('seeded')) { localStorage.setItem('seeded', 1); for (const k in s) localStorage.setItem('mantlas-' + k, JSON.stringify(s[k])) } }, saved); await p.goto(PAGE + hash); await ready(p); return p };
  const ready = p => p.waitForFunction(() => !document.getElementById('daily').disabled), get = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem('mantlas-' + k)), k);
  const figs = async p => { await p.click('#statBtn'); const f = await p.$$eval('#stats .big', e => e.map(x => x.textContent)); await p.click('#statClose'); return f };
  const play = async p => { for (;;) { await p.waitForSelector('#ask:not([hidden]),#final:not([hidden]),#readyGo:visible'); if (await p.isVisible('#final')) return; if (await p.isVisible('#readyGo')) { await p.click('#readyGo'); continue } await p.fill('#answer', await p.evaluate(() => { const G = MANTLAS.state(), q = G.prompts[G.round], u = new Set(G.ps[0].leaps.map(l => l.n)); return [...MANTLAS.scores(q)].map(x => x[0].name).find(x => (MANTLAS.find(x, q, u).hit || {}).name === x) })); await p.press('#answer', 'Enter'); await p.click('#next') } };
  const leaps = a => a.map(s => ({ q: 'x', n: s ? 'Peru' : undefined, s })), GONE = ['no-1', 'no-2', 'no-3', 'no-4', 'no-5', 'no-6'];

  // 1. The older record, made before it was daily only, with questions that no longer exist
  let p = await device('2026-12-31', { stats2: { n: 9, best: 600, sum: 3000, tiers: [0, 9, 9, 9, 9, 9], streak: 2, last: '2026-12-31', top: 2 }, 'trail-2026-12-30': { prompts: GONE, leaps: leaps([60, 60, 60, 60, 60, 60]) }, 'trail-2026-12-31': { prompts: GONE, leaps: leaps([85, 85, 85, 30, 10, 0]) } });
  is('older daily trails carried over, free play left out', await figs(p), ['360', '328', '2', '2']); is('home screen knows today is done', await p.textContent('#dailyNote'), 'Done today: 295 of 600. See your trail');
  await p.click('#daily'); await p.waitForSelector('#final:not([hidden])'); is('a finished trail opens though its questions are gone', (await p.textContent('#final .sum')).trim(), '295 of 600'); await p.click('#answers summary'); is('and says so', await p.waitForFunction(() => /retired/.test(document.querySelector('#answers .all').textContent), null, { timeout: 3000 }).then(() => true, () => false), true);
  await p.click('#toHome'); await p.click('#statBtn'); await p.click('#takeRec'); const link = await p.evaluate(() => __copied);
  is('link made', /#record-0\.[0-9a-z]{6}$/.test(link), true); await p.context().close();

  // 2. Another device: add it, keep what is there, never twice
  p = await device('2027-01-01', { days: { '2027-01-01': [10, 10, 10, 10, 10, 10] } }, link.slice(link.indexOf('#'))); await p.click('#bringYes'); await p.click('#statClose'); is('record joined on the second device', await figs(p), ['360', '238', '3', '3']);
  await p.evaluate(h => { location.hash = h }, link.slice(link.indexOf('#'))); await p.waitForSelector('#bringBox[open]'); is('the same link again adds nothing', await p.isVisible('#bringYes'), false); await p.click('#bringNo'); await p.reload(); await ready(p); is('still there after a reload', (await figs(p))[3], '3');
  await p.evaluate(() => { location.hash = '#record-0.zzzzzz' }); await p.waitForSelector('#bringBox[open]'); await p.click('#bringNo'); await p.context().close();

  // 3. Playing: free play and past trails stay out, today's trail goes in once
  p = await device('2027-01-02', { days: { '2027-01-01': [10, 10, 10, 10, 10, 10] } }); await p.click('#free'); await p.click('#freeForm .go'); await play(p); await p.click('#toHome'); is('free play stays out', Object.keys(await get(p, 'days')).length, 1);
  await p.click('#past'); await p.click('[data-day="2026-12-31"]'); await play(p); await p.click('#toHome'); is('a past trail stays out', Object.keys(await get(p, 'days')).length, 1);
  await p.click('#daily'); await play(p); is('today goes in', Object.keys(await get(p, 'days')), ['2027-01-01', '2027-01-02']); const first = (await get(p, 'days'))['2027-01-02']; await p.click('#toHome'); is('streak grows', (await figs(p))[2], '2');
  await p.evaluate(() => localStorage.removeItem('mantlas-trail-2027-01-02')); await p.reload(); await ready(p); await p.click('#daily'); await play(p); is('playing again does not change the day', (await get(p, 'days'))['2027-01-02'], first); await p.context().close();

  // 4. An update in the middle of a trail
  p = await device('2027-01-03', { days: {}, 'trail-2027-01-03': { prompts: GONE, texts: ['Old question'], leaps: leaps([100, 85]) } }); await p.click('#daily'); await play(p); const d = (await get(p, 'days'))['2027-01-03']; is('leaps made before an update are kept', [d.length, d[0], d[1]], [6, 100, 85]); await p.context().close();
  // 5. A missed day ends the streak but nothing else
  p = await device('2027-01-09', { days: { '2027-01-03': [60, 60, 60, 60, 60, 60], '2027-01-04': [30, 30, 30, 30, 30, 30] } }); is('after a break', await figs(p), ['360', '270', '0', '2']); await p.context().close();
  await b.close(); console.log(bad ? bad + ' FAILED' : 'all good'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1) });
