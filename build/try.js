// Tries answers the way a player would type them. node build/try.js <question id> "Answer|Answer|..." [<id> "..."] …
const fs = require('fs'), vm = require('vm'), path = require('path'), w = {}; w.window = w; const c = vm.createContext(w);
for (const f of ['atlas.js', 'prompts.js', 'more-island.js', 'more-river.js', 'more-lake.js', 'more-peak.js', 'more-town.js', 'more-rest.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), c);
const M = w.MANTLAS, a = process.argv.slice(2);
for (let i = 0; i < a.length; i += 2) { const q = M.byId[a[i]], no = [], yes = []; for (const t of a[i + 1].split('|')) { const r = M.find(t, q, new Set()); r.hit ? yes.push(t + (r.hit.name === t ? '' : ' → ' + r.hit.name) + ' ' + M.score(q, r.hit)) : no.push(t) } console.log(`\n${q.text}\n  REFUSED: ${no.join(' | ') || 'none'}\n  accepted: ${yes.join(' | ')}`) }
