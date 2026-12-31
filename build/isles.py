"""Builds isles.js: every island on the world map whose name is written in Latin letters. It loads only when a question asks for an island.
Source: Overture Maps, base/land (OpenStreetMap contributors, ODbL). Seas and borders: Natural Earth (public domain).
Run: python build/isles.py NATURAL_EARTH_FOLDER [cache.json]   (needs pyarrow fsspec aiohttp requests shapely numpy)"""
import json, os, re, sys, unicodedata
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
NE, CACHE = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'isles_raw.json'
S3, REL = 'https://overturemaps-us-west-2.s3.amazonaws.com', 'release/2026-12-16.0/theme=base/type=land/'

def scan():
    import fsspec, requests, pyarrow.parquet as pq
    keys = re.findall(r'<Key>([^<]*)', requests.get(f'{S3}/?list-type=2&prefix={REL}').text)
    def one(k):
        f = pq.ParquetFile(fsspec.open(f'{S3}/{k}', block_size=2 ** 18, cache_type='readahead').open()); o = []
        for g in range(f.metadata.num_row_groups):
            t = f.read_row_group(g, columns=['class', 'names.primary', 'names.common', 'wikidata', 'bbox'])
            ix = [i for i, x in enumerate(t.column('class').to_pylist()) if x in ('island', 'islet', 'archipelago')]
            for r in t.take(ix).to_pylist() if ix else []:
                m, b = r['names'] or {}, r['bbox']
                if m.get('primary'): o.append([m['primary'], dict(m.get('common') or []).get('en'), r['class'], r['wikidata'], round((b['ymin'] + b['ymax']) / 2, 3), round((b['xmin'] + b['xmax']) / 2, 3), round(max(b['ymax'] - b['ymin'], b['xmax'] - b['xmin']), 4)])
        return o
    with ThreadPoolExecutor(12) as x: return [r for o in x.map(one, keys) for r in o]
if os.path.exists(CACHE): raw = json.load(open(CACHE))
else: raw = scan(); json.dump(raw, open(CACHE, 'w'))

# Real islands the map data misses or spells only locally
EXTRA = [['Hans Island', 'Tartupaluk', 80.83, -66.46], ['Great Hans Lollik Island', 'Hans Lollik', 18.397, -64.908], ['Procida', None, 40.76, 14.02], ['Stromboli', None, 38.79, 15.21], ['Giglio', 'Isola del Giglio', 42.36, 10.9], ['Comino', 'Kemmuna', 36.01, 14.34],
         ['Suomenlinna', None, 60.15, 24.99], ['Lindisfarne', None, 55.68, -1.8], ['Skellig Michael', 'Great Skellig', 51.77, -10.54], ['Noirmoutier', 'Île de Noirmoutier', 47.0, -2.25], ['Oléron', "Île d'Oléron", 45.93, -1.3], ['Ko Phi Phi', 'Phi Phi Islands', 7.74, 98.77], ['Ko Lanta', None, 7.6, 99.07],
         ['Ko Phangan', 'Ko Pha Ngan', 9.73, 100.02], ['Con Dao', 'Côn Đảo', 8.69, 106.6], ['Salt Spring Island', 'Saltspring Island', 48.82, -123.5], ['South Bass Island', None, 41.65, -82.82], ['Santa Catarina Island', None, -27.6, -48.5]]
for a, b, la, lo in EXTRA: raw += [[n, None, 'island', None, la, lo, .02] for n in (a, b) if n]

import numpy as np
from shapely import STRtree, points
from shapely.geometry import shape
feat = lambda f: json.load(open(os.path.join(NE, f + '.geojson')))['features']
low = lambda p, k: p.get(k) or p.get(k.lower()) or p.get(k.upper())
FIX = {'KOS': 'XKX', 'SDS': 'SSD', 'PSX': 'PSE', 'SAH': 'ESH', 'ALD': 'ALA', 'CYN': 'CYP'}
lands = [(FIX.get(low(f['properties'], 'ADM0_A3'), low(f['properties'], 'ADM0_A3')), shape(f['geometry'])) for f in feat('ne_50m_admin_0_countries')]
parts = [(c, g) for c, m in lands for g in getattr(m, 'geoms', [m])]
seas = [(str(low(f['properties'], 'name') or ''), shape(f['geometry'])) for f in feat('ne_10m_geography_marine_polys') if f['geometry']]
seaparts = [(n, g) for n, m in seas for g in getattr(m, 'geoms', [m])]
P = points([(r[5], r[4]) for r in raw])
def near(items, reach):
    t = STRtree([g for _, g in items]); (a, b), d = t.query_nearest(P, max_distance=reach, return_distance=True); o = {}
    for i, j, x in zip(a, b, d):
        if i not in o: o[i] = (items[j][0], x)
    return o
country, sea = near(parts, 12), near(seaparts, .25)

MED = re.compile(r'Mediterranean|Aegean|Adriatic|Ionian|Tyrrhenian|Ligurian|Balearic|Alboran|Sea of Crete|Gulf of (Gab|Sidra|Taranto|Lion|Hammamet)|Golfe du Lion|Strait of (Gibraltar|Sicily)|Dardanelles|Marmara', re.I)
CAR = re.compile(r'Caribbean|Honduras|Darien|Mona Passage|Windward|Mosquitos|Venezuela', re.I)
ATL = re.compile(r'Atlantic|Sargasso|Gulf of Mexico|Greenland|Norwegian|North Sea|Baltic|Labrador|Hudson|Baffin|Biscay|Guinea|Caribbean|Celtic|Irish|English Channel|Black Sea|Azov|Kattegat|Skagerrak|Scotia|Weddell|Fundy|Lawrence|Chesapeake|Bothnia|Finland|Riga', re.I)
def flags(i, la, lo, iso):
    s = sea.get(i, ('', 9))[0]; f = ''
    if s:
        if MED.search(s): f += 'm'
        if (CAR.search(s) or (9.5 < la < 27.5 and -88 < lo < -59)) and not (la > 24 and lo < -79.9) and not (la < 13.5 and lo < -83.8) and iso not in ('BRA', 'GUY', 'SUR'): f += 'c'
        west = lo < (-77.5 if la < 9 else -85.3 if la < 13.5 else -90 if la < 17 else -98 if la < 23 else -107 if la < 33 else -117) if la > -18 else lo < -69.5
        east = lo > (117 if la > 0 else 119 if la > -9 else 142.3)
        if (west or east) and not ATL.search(s) and la > -60 and la < 66: f += 'p'
        if -60 < la < 25 and (39 if la > 11 else 24) < lo < (99 if la > -6 else 115 if la > -9.5 else 129) and not (la > 23.9 and lo < 56.5) and not (la > 1.5 and lo > 98.6) and not (la > 12.5 and lo < 43.4): f += 'i'
    if la > 66.56: f += 'n'
    if 27 < la and -32 < lo < 60 and iso not in ('GRL', 'CAN'): f += 'e'
    if 24 < lo and la < 82 and not (iso == 'RUS' and lo < 60): f += 'a'
    return f

GEN = re.compile(r"\b(the|islands?|isles?|islas?|iles?|ilots?|islets?|islotes?|ilhas?|ilheus?|ilhota|isola|isole|isolotto|insel|inseln|pulau|pulo|gili|nusa|kepulauan|ostrov|ostrova|otok|otocic|nisi|nisida|nisis|cay|cays|key|keys|cayo|cayos|rock|rocks|skerry|skerries|eilean|ynys|inis|pulau-pulau|group|archipelago|archipel|archipielago|of|de|du|des|la|le|les|el|los|las)\b")
norm = lambda s: re.sub(r'[^a-z0-9]+', ' ', re.sub(r"['’‘`ʻ]", '', ''.join(c for c in unicodedata.normalize('NFD', s).lower().translate(str.maketrans({'ø': 'o', 'ł': 'l', 'ı': 'i', 'đ': 'd', 'ð': 'd', 'þ': 'th', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe'})) if not unicodedata.combining(c)))).strip()
LATIN = re.compile("^[\u0020-\u024f\u1e00-\u1eff\u02bb\u02bc\u2018\u2019]+$"); names = defaultdict(set); where = defaultdict(set); dropped = 0
for i, r in enumerate(raw):
    iso = country.get(i, ('', 9))[0]; key = iso + '.' + flags(i, r[4], r[5], iso); seen = []
    for n in (r[1], r[0]):
        for n in re.split(r'\s*[/;]\s*|\s+-\s+', n or ''):
            n = re.sub(r'\s*\(.*?\)|[|\\`~^]', '', n).strip(); k = norm(n); core = GEN.sub(' ', k).split()
            if not n or n in seen: continue
            if not LATIN.match(n) or re.search(r'\d', n) or len(n) > 42 or len(''.join(core)) < 2 or not n[0].isalpha(): dropped += 1; continue
            seen.append(n); names[key].add(n); where[' '.join(core)].add((round(r[4], 1), round(r[5], 1)))
# How many islands share the name. "Goat Island" is an easy guess; "Hans Lollik" is not
KNOWN = {3: 'Staten Island|Ellis Island|Nantucket|Martha\'s Vineyard|Key West|Galveston Island|Penang Island|Murano|Boracay|Fire Island|Faroe Islands|Falkland Islands|Galápagos Islands|Galapagos Islands',
         2: 'Key Largo|Mackinac Island|Rikers Island|Hilton Head Island|Whidbey Island|Bainbridge Island|San Juan Island|Molokai|Lanai|Niihau|Kodiak Island|Sanibel Island|Padre Island|Hong Kong Island|Lantau Island|Sentosa|Langkawi Island|Langkawi|Ko Samui|Ko Phi Phi|Ko Tao|Ko Phangan|Gili Trawangan|Burano|Stromboli|Ischia|Lampedusa|Lindisfarne|Skellig Michael|Lundy|Scilly Isles|Isles of Scilly|Anticosti|Christmas Island|Norfolk Island|Diego Garcia|Wake Island|Midway Islands|Fernando de Noronha|Grand Cayman|Cozumel|La Palma|Formentera|Hvar|Heligoland|Sylt|Djerba|Siargao|Nusa Penida|Rarotonga|Mont Saint-Michel|Malé|Miyajima|Phillip Island|Rottnest Island|Bikini Atoll|Hayling Island|Canvey Island|Achill Island|Nassau'}
bare = lambda n: ' '.join(GEN.sub(' ', norm(n)).split()); FAMED = {bare(n): lv for lv, l in KNOWN.items() for n in l.split('|')}
def share(n):
    if bare(n) in FAMED: return FAMED[bare(n)]
    c = len(where[' '.join(GEN.sub(' ', norm(n)).split())])
    return 3 if c >= 12 else 2 if c >= 4 else 1
rows = []
for key in sorted(names):
    for lv in (1, 2, 3):
        a = sorted(n for n in names[key] if share(n) == lv)
        if a: rows.append(f'{key}.{lv}:' + '|'.join(a))
js = '// Generated by build/isles.py. Named islands of the world, from OpenStreetMap contributors via Overture Maps. This file is under the ODbL.\n// Each line: country . seas and continents . how many islands share the name (1 few, 3 many) : names\nwindow.ISLES_MORE=`' + '\n'.join(rows).replace('$', '') + '`;\nif(window.MANTLAS&&MANTLAS.isles)MANTLAS.isles();\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'isles.js'), 'w', encoding='utf8').write(js)
import gzip; print('kept', len({n for a in names.values() for n in a}), 'names in', len(rows), 'lines, skipped', dropped, '|', round(len(js.encode()) / 1e6, 2), 'MB,', round(len(gzip.compress(js.encode())) / 1e6, 2), 'MB sent')
for q in ('Hans Lollik Island', 'Hans Island', 'Goat Island', 'Santa Catalina Island', 'Capri', 'Hvar', 'Zanzibar', 'Phuket', 'Bornholm', 'Koh Tao', 'Dolan Rock', 'Isabela', 'Gorgona', 'Heligoland', 'Robben Island', 'Mustique'): print(q, [k + '.' + str(share(q)) for k in names if q in names[k]][:9])
