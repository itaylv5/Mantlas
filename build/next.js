// Prints the coming daily trails with their answers and points, to read through before anyone plays them.
// node build/next.js [days, default 4] [names per tier, default 30] [first day, default today in UTC]
// The dealing code is taken straight from game.js, so this always shows exactly what players will get.
const fs = require('fs'), vm = require('vm'), path = require('path'), w = {}; w.window = w; const c = vm.createContext(w), f = n => fs.readFileSync(path.join(__dirname, '..', n), 'utf8');
for (const n of ['atlas.js', 'prompts.js']) vm.runInContext(f(n), c);
const g = f('game.js'), from = g.indexOf('const rng='), to = g.indexOf('const niceDay='); if (from < 0 || to < 0) throw 'the dealing code moved in game.js';
const deal = vm.runInContext(`(()=>{const M=window.MANTLAS,LEAPS=6;${g.slice(from, to)};return deal})()`, c), M = w.MANTLAS, [, , days = 4, lim = 30, start] = process.argv, t0 = start ? Date.parse(start) : Date.now();
for (let d = 0; d < days; d++) { const k = new Date(t0 + d * 864e5).toISOString().slice(0, 10); console.log('\n=== ' + k);
  for (const q of deal(k)) { const by = { 10: [], 30: [], 60: [], 85: [], 100: [] }, seen = new Set(); for (const [p, v] of [...M.scores(q)].sort((a, b) => a[0].o - b[0].o)) if (!seen.has(p.raw)) { seen.add(p.raw); by[v].push(p.name) }
    console.log(`\n${q.text} [${q.id}, ${seen.size}]`); for (const v in by) console.log(`  ${v}: ${by[v].slice(0, lim).join(', ')}${by[v].length > lim ? ` +${by[v].length - lim}` : ''}`); if (q.also && q.also.size) console.log('  accepted for 30, not listed: ' + [...q.also].map(i => M.byId['w-any'].pool.find(p => p.iso === i)?.name).join(', ')) } }
