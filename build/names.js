// Lists every country and place name in the game for fame.py to look up. Usage: node names.js <countries.json> <Natural Earth folder> <out.json>
const fs = require('fs'), path = require('path'), [,, WC, NE, OUT] = process.argv;
global.window = {}; require('../atlas.js'); const A = window.ATLAS;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const wc = Object.fromEntries(JSON.parse(fs.readFileSync(WC)).map(c => [c.cca3 === 'UNK' ? 'XKX' : c.cca3, c])), gdp = {};
for (const f of JSON.parse(fs.readFileSync(path.join(NE, 'ne_50m_admin_0_countries.geojson'))).features) gdp[{ SDS: 'SSD', KOS: 'XKX', PSX: 'PSE' }[f.properties.ADM0_A3] || f.properties.ADM0_A3] = f.properties.GDP_MD || 0;
// Hand tiers come straight from countries.txt, so running this twice changes nothing
const tier = {}; for (const l of fs.readFileSync(path.join(__dirname, 'countries.txt'), 'utf8').split('\n')) { const [t, ...cs] = l.split(' '); cs.forEach((c, i) => { if (c && !tier[c]) tier[c] = [0, 15, 36, 55, 74, 91][t] - 7 + Math.round(14 * i / cs.length); }); }
const names = new Set(), add = s => s.split('/').forEach(n => { const k = norm(n); if (k) names.add(k); });
for (const c in A.towns) for (const l of A.towns[c].trim().split('\n')) add(l.split('~')[0]);
for (const k in A.nature) for (const r of A.nature[k]) add(r[0]);
for (const r of A.regions.concat(A.adm)) add(r[0]);
for (const l of A.lists) for (const r of l.items) add(r[0]);
fs.writeFileSync(OUT, JSON.stringify({ countries: A.countries.map(r => ({ iso: r[2], a2: wc[r[2]].cca2, names: r[0].split('/'), tier: tier[r[2]], area: r[7], pop: r[8], gdp: gdp[r[2]] || 0 })), names: [...names] }));
console.log(names.size, 'names');
