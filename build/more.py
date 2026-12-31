"""Builds more-*.js: every other named island, river, lake, mountain, bay, cape and so on, plus towns. Each file loads only when a question asks for it.
Sources: Overture Maps (OpenStreetMap contributors, ODbL), the US Geographic Names Information System (public domain), Natural Earth (public domain).
Run: python build/more.py NATURAL_EARTH_FOLDER WORK_FOLDER   (needs pyarrow fsspec aiohttp requests shapely numpy)
Add one kind at the end, such as island, to rebuild only that file. Needs node for the list of famous names.
WORK_FOLDER keeps the downloads: raw_land.jsonl, raw_water.jsonl, raw_town.jsonl and gnis.json are made on the first run."""
import collections, gzip, io, json, os, re, subprocess, sys, unicodedata, zipfile
from concurrent.futures import ThreadPoolExecutor
NE, WORK, ONLY = sys.argv[1], sys.argv[2], (sys.argv + [''])[3]; HERE = os.path.dirname(os.path.abspath(__file__)); W = lambda f: os.path.join(WORK, f)
S3, REL, GEO = 'https://overturemaps-us-west-2.s3.amazonaws.com', 'release/2026-12-16.0/', 'https://prd-tnm.s3.amazonaws.com/StagedProducts/GeographicNames/'

# ---- downloads
LAND = {'island', 'islet', 'archipelago', 'peak', 'volcano', 'peninsula', 'valley', 'plateau', 'cape', 'hill'}
WATER = {'river', 'lake', 'reservoir', 'lagoon', 'oxbow', 'bay', 'strait', 'cape', 'waterfall', 'pond', 'water', 'sea'}
def scan(part, want, out):
    import fsspec, requests, pyarrow.parquet as pq
    keys = re.findall(r'<Key>([^<]*)', requests.get(f'{S3}/?list-type=2&prefix={REL}{part}/').text); town = 'division' in part
    spell = lambda m: [x for x in dict.fromkeys([m.get('primary')] + [v for l, v in (m.get('common') or []) if l in ('en', 'es', 'fr', 'de', 'it', 'pt')] + [x['value'] for x in (m.get('rules') or []) if x.get('value') and x.get('language') in (None, 'en')]) if x]
    def one(k):
        f = pq.ParquetFile(fsspec.open(f'{S3}/{k}', block_size=2 ** 18, cache_type='readahead').open()); o = []
        for g in range(f.metadata.num_row_groups):
            cl = f.read_row_group(g, columns=['class']).column('class').to_pylist(); ix = [i for i, c in enumerate(cl) if c in want]
            if not ix: continue
            pr = f.read_row_group(g, columns=['names.primary']).column('names').to_pylist(); ix = [i for i in ix if pr[i] and pr[i].get('primary')]
            if not ix: continue
            for i, r in zip(ix, f.read_row_group(g, columns=['names', 'wikidata', 'bbox'] + (['country', 'population'] if town else [])).take(ix).to_pylist()):
                b = r['bbox']; la, lo = round((b['ymin'] + b['ymax']) / 2, 2), round((b['xmin'] + b['xmax']) / 2, 2)
                if want == {'village'} and not r['wikidata']: continue
                o.append([spell(r['names']), cl[i], r['country'], r['population'], la, lo] if town else [spell(r['names']), cl[i], 1 if r['wikidata'] else 0, la, lo, round(max(b['ymax'] - b['ymin'], b['xmax'] - b['xmin']), 3)])
        return o
    with open(W(out), 'w') as h, ThreadPoolExecutor(10) as x: [h.write(json.dumps(r, ensure_ascii=False) + '\n') for o in x.map(one, keys) for r in o]
for part, want, out in (('theme=base/type=land', LAND, 'raw_land.jsonl'), ('theme=base/type=water', WATER, 'raw_water.jsonl'), ('theme=divisions/type=division', {'city', 'town', 'megacity'}, 'raw_town.jsonl'), ('theme=divisions/type=division', {'village'}, 'raw_village.jsonl')):
    if not os.path.exists(W(out)): scan(part, want, out)
US = {'Island': 'island', 'Cape': 'cape', 'Lake': 'lake', 'Reservoir': 'lake', 'Stream': 'river', 'Summit': 'peak', 'Bay': 'bay', 'Falls': 'waterfall', 'Valley': 'canyon', 'Range': 'range', 'Channel': 'strait', 'Plain': 'plateau', 'Basin': 'plateau'}
if not os.path.exists(W('gnis.json')):
    import requests
    rows = lambda u: io.TextIOWrapper((lambda z: z.open([n for n in z.namelist() if n.endswith('.txt')][0]))(zipfile.ZipFile(io.BytesIO(requests.get(GEO + u).content))), encoding='utf-8-sig')
    F, A = {}, collections.defaultdict(list)
    for l in rows('DomesticNames/DomesticNames_National_Text.zip'):
        p = l.split('|')
        if p[2] in US: F[p[0]] = [US[p[2]], p[1], float(p[15] or 0), float(p[16] or 0)]
    for l in rows('Archive/TopicalGazetteers/AllNames.zip'):
        p = l.split('|')
        if p[0] in F and p[2] != 'Y' and p[1] != F[p[0]][1]: A[p[0]].append(p[1])
    json.dump([[f[0], [f[1]] + A.get(k, []), f[2], f[3]] for k, f in F.items() if f[2] or f[3]], open(W('gnis.json'), 'w'))

# ---- one list: kind, names, lat, lon, extra flag, big and known?
KIND = {'island': 'island', 'islet': 'island', 'archipelago': 'island', 'peak': 'peak', 'volcano': 'peak', 'hill': 'peak', 'peninsula': 'peninsula', 'valley': 'canyon', 'plateau': 'plateau', 'cape': 'cape', 'river': 'river', 'lake': 'lake', 'reservoir': 'lake', 'lagoon': 'lake', 'oxbow': 'lake', 'pond': 'lake', 'water': 'lake', 'bay': 'bay', 'strait': 'strait', 'waterfall': 'waterfall'}
LAKEY = re.compile(r"\b(lake|lakes|loch|lochan|lough|llyn|mere|tarn|water|lac|lago|laghetto|laguna|lagoa|lagoon|lagune|see|meer|ozero|jezero|jezioro|sjo|sjon|sjoen|sjoe|vatn|vatnet|vatnid|jarvi|jaure|javri|gol|golu|hu|tso|co|danau|danao|tasik|ho|represa|embalse|reservoir|barrage|nuur|estany|etang|ezers|ezeras|jarv|to|tarn|tjarn|tjern|tjarnen|vann|vannet|vatten)\b|(sjo|sjon|see|meer|jarvi|jaure|javri|vatn|vatnet|vann|vannet|tjarn|tjern|tjernet|tjarnen|lampi|lammi)\b")
FLOW = re.compile(r'\b(river|rio|fork|bayou|kill|brook)\b')
raw = []; noted = collections.defaultdict(set)
for f in ('raw_land.jsonl', 'raw_water.jsonl'):
    for l in open(W(f)):
        n, c, wiki, la, lo, size = json.loads(l)
        if wiki and c in KIND: noted[KIND[c]].update(n)
        if c in KIND: raw.append([KIND[c], n, la, lo, 'v' if c == 'volcano' else '', bool(wiki and size > 1), c in ('pond', 'water') and size < .01, c])
for k, n, la, lo in json.load(open(W('gnis.json'))): raw.append([k, n, la, lo, '', False, False, 'us'])
for f in ('raw_town.jsonl', 'raw_village.jsonl'):
    for l in open(W(f)): n, c, iso2, pop, la, lo = json.loads(l); raw.append(['town', n, la, lo, '', False, False, c])
# Dubai's man-made "World" has sandbanks called Texas, Spain and Moscow
raw = [r for r in raw if not (r[0] == 'island' and 25.19 < r[2] < 25.26 and 55.12 < r[3] < 55.21)]
# Real places the sources miss, know only as a town, or spell only locally
EXTRA = {'island': [['Hans Island', 'Tartupaluk', 80.83, -66.46], ['Great Hans Lollik Island', 'Hans Lollik', 18.397, -64.908], ['South Padre Island', 'North Padre Island', 26.3, -97.2], ['Padre Island', None, 26.8, -97.35], ['Procida', None, 40.76, 14.02], ['Stromboli', None, 38.79, 15.21], ['Giglio', 'Isola del Giglio', 42.36, 10.9], ['Comino', 'Kemmuna', 36.01, 14.34],
    ['Suomenlinna', None, 60.15, 24.99], ['Lindisfarne', None, 55.68, -1.8], ['Skellig Michael', 'Great Skellig', 51.77, -10.54], ['Noirmoutier', 'Île de Noirmoutier', 47.0, -2.25], ['Oléron', "Île d'Oléron", 45.93, -1.3], ['Ko Phi Phi', 'Phi Phi Islands', 7.74, 98.77], ['Ko Lanta', None, 7.6, 99.07],
    ['Ko Phangan', 'Ko Pha Ngan', 9.73, 100.02], ['Con Dao', 'Côn Đảo', 8.69, 106.6], ['Salt Spring Island', 'Saltspring Island', 48.82, -123.5], ['South Bass Island', None, 41.65, -82.82], ['Santa Catarina Island', None, -27.6, -48.5]],
    'lake': [['Lake Lugano', 'Lago di Lugano', 46.0, 9.0], ['Lake Retba', 'Lac Rose', 14.84, -17.23]], 'peak': [['Huayna Picchu', 'Wayna Picchu', -13.156, -72.546], ['Huangshan', 'Yellow Mountain', 30.13, 118.17]], 'town': [['Terlingua', None, 29.32, -103.61]]}
for k, l in EXTRA.items(): raw += [[k, [n], la, lo, '', False, False, 'hand'] for a, b, la, lo in l for n in (a, b) if n]

norm = lambda s: re.sub(r'[^a-z0-9]+', ' ', re.sub(r"['’‘`ʻʼ]", '', ''.join(c for c in unicodedata.normalize('NFD', s).lower().translate(str.maketrans({'ø': 'o', 'ł': 'l', 'ı': 'i', 'đ': 'd', 'ð': 'd', 'þ': 'th', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe'})) if not unicodedata.combining(c)))).strip()
import numpy as np
from shapely import STRtree, points
from shapely.geometry import shape
# Many islands are known by the town on them. A town called "X Island" counts if the map has an island right there
isl = [(r[2], r[3]) for r in raw if r[0] == 'island']; grid = collections.defaultdict(list); [grid[int(a * 10), int(b * 10)].append((a, b)) for a, b in isl]
ISLEY = re.compile(r'(\b(island|islands|isle|key|cay)$)|(^(isla|isle|ile|ilha|key|isola|pulau|ko) )')
near_isle = lambda la, lo: any(abs(a - la) < .06 and abs(b - lo) < .08 for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b in grid.get((int(la * 10) + i, int(lo * 10) + j), []))
add = [['island', [n], r[2], r[3], '', False, False, 'town'] for r in raw if r[0] == 'town' for n in r[1] if ISLEY.search(norm(n)) and near_isle(r[2], r[3])]; raw += add; print('islands known by their town', len(add), [a[1][0] for a in add[:12]])

if ONLY: raw = [r for r in raw if r[0] == ONLY]
feat = lambda f: json.load(open(os.path.join(NE, f + '.geojson')))['features']; low = lambda p, k: p.get(k) or p.get(k.lower()) or p.get(k.upper())
FIX = {'KOS': 'XKX', 'SDS': 'SSD', 'PSX': 'PSE', 'SAH': 'ESH', 'ALD': 'ALA', 'CYN': 'CYP'}
lands = [(FIX.get(low(f['properties'], 'ADM0_A3'), low(f['properties'], 'ADM0_A3')), g) for f in feat('ne_50m_admin_0_countries') for m in [shape(f['geometry'])] for g in getattr(m, 'geoms', [m])]
seas = [(str(low(f['properties'], 'name') or ''), g) for f in feat('ne_10m_geography_marine_polys') if f['geometry'] for m in [shape(f['geometry'])] for g in getattr(m, 'geoms', [m])]
def near(items, idx, reach):
    t, o = STRtree([g for _, g in items]), {}
    for s in range(0, len(idx), 200000):
        part = idx[s:s + 200000]; (a, b), d = t.query_nearest(points([(raw[i][3], raw[i][2]) for i in part]), max_distance=reach, return_distance=True)
        for i, j in zip(a, b): o.setdefault(part[i], items[j][0])
    return o
country = near(lands, list(range(len(raw))), 12); sea = near(seas, [i for i, r in enumerate(raw) if r[0] == 'island'], .25)

MED = re.compile(r'Mediterranean|Aegean|Adriatic|Ionian|Tyrrhenian|Ligurian|Balearic|Alboran|Sea of Crete|Gulf of (Gab|Sidra|Taranto|Lion|Hammamet)|Golfe du Lion|Strait of (Gibraltar|Sicily)|Dardanelles|Marmara', re.I)
CAR = re.compile(r'Caribbean|Honduras|Darien|Mona Passage|Windward|Mosquitos|Venezuela', re.I)
ATL = re.compile(r'Atlantic|Sargasso|Gulf of Mexico|Greenland|Norwegian|North Sea|Baltic|Labrador|Hudson|Baffin|Biscay|Guinea|Caribbean|Celtic|Irish|English Channel|Black Sea|Azov|Kattegat|Skagerrak|Scotia|Weddell|Fundy|Lawrence|Chesapeake|Bothnia|Finland|Riga', re.I)
def flags(i, la, lo, iso):
    s, f = sea.get(i, ''), raw[i][4]
    if s:
        if MED.search(s): f += 'm'
        if (CAR.search(s) or (9.5 < la < 27.5 and -88 < lo < -59)) and not (la > 24 and lo < -79.9) and not (la < 13.5 and lo < -83.8) and iso not in ('BRA', 'GUY', 'SUR'): f += 'c'
        west = lo < (-77.5 if la < 9 else -85.3 if la < 13.5 else -90 if la < 17 else -98 if la < 23 else -107 if la < 33 else -117) if la > -18 else lo < -69.5
        if (west or lo > (117 if la > 0 else 119 if la > -9 else 142.3)) and not ATL.search(s) and -60 < la < 66: f += 'p'
        if -60 < la < 25 and (39 if la > 11 else 24) < lo < (99 if la > -6 else 115 if la > -9.5 else 129) and not (la > 23.9 and lo < 56.5) and not (la > 1.5 and lo > 98.6) and not (la > 12.5 and lo < 43.4): f += 'i'
    if raw[i][0] == 'island' and la > 66.56: f += 'n'
    if raw[i][0] == 'town': f += ('t' if abs(la) < 23.44 else '') + ('s' if la < 0 else '')
    # Only for countries on two continents, or with land far away
    if iso in ('RUS', 'TUR', 'KAZ', 'EGY', 'ESP', 'PRT', 'FRA', 'NLD', 'NOR', 'DNK', 'GBR', 'GEO', 'AZE', 'IDN', 'YEM', 'GRC', 'CYP', 'USA'):
        eu = 27 < la and -32 < lo < 60 and not (iso == 'TUR' and not (lo < 29.1 and la > 40)) and not (iso == 'KAZ' and lo > 51); f += 'e' if eu else ''
        if lo > 24 and not (iso == 'RUS' and lo < 60) and not (iso == 'TUR' and eu) and not (iso == 'EGY' and lo < 32.5): f += 'a'
        if iso in ('FRA', 'NLD', 'GBR', 'NOR', 'USA') and not eu: f += 'f'
    return f

GEN = re.compile(r"\b(the|of|de|du|des|del|della|di|do|da|la|le|les|el|los|las|il|lo|islands?|isles?|islas?|iles?|ilots?|islets?|islotes?|ilhas?|ilheus?|ilhota|isola|isole|isolotto|insel|inseln|pulau|pulo|gili|nusa|kepulauan|ostrov|ostrova|otok|otocic|nisi|nisida|nisis|cays?|keys?|cayos?|rocks?|skerry|skerries|eilean|ynys|inis|group|archipelago|archipel|archipielago"
    r"|river|rio|riviere|fiume|fluss|reka|nehri|sungai|sungei|song|wadi|oued|fork|brook|creek|lakes?|loch|lochan|lough|llyn|lac|lago|laguna|lagoa|ozero|jezero|jezioro|reservoir|embalse|represa|barrage|pond|tarn|danau|nuur|mount|mountains?|mt|mtn|peak|hill|monte|mont|montagne|cerro|pico|pic|piz|puig|gora|gunung|bukit|jebel|jabal|djebel|dagi|tepe|koh|kuh|volcan|volcano|vulkan|summit|knob|butte|bay|bays|gulf|golfo|golfe|baie|bahia|baia|cove|harbor|harbour|teluk|strait|straits|channel|passage|sound|selat|estrecho|cape|cap|cabo|capo|kap|point|punta|pointe|ponta|head|falls?|waterfalls?|cascade|cascada|cascata|salto|cachoeira|air|terjun|foss|canyon|gorge|valley|vallee|valle|val|tal|plateau|plain|basin|peninsula|range)\b")
bare = lambda n: ' '.join(GEN.sub(' ', norm(n)).split())
LATIN = re.compile("^[\u0020-\u024f\u1e00-\u1eff\u02bb\u02bc\u2018\u2019]+$"); JUNK = re.compile(r"\b(tank|tanque|water treatment|sewage|unnamed|private|swimming|pool|farm dam|no name|historical)\b", re.I)
names = {k: collections.defaultdict(set) for k in ('island', 'river', 'lake', 'peak', 'town', 'bay', 'strait', 'cape', 'waterfall', 'canyon', 'plateau', 'peninsula', 'range')}; where = {k: collections.defaultdict(set) for k in names}; big = {k: set() for k in names}
for i, (k, ns, la, lo, _, famous, small, src) in enumerate(raw):
    iso = country.get(i, ''); key = iso + '.' + flags(i, la, lo, iso); seen = set()
    for n in ns:
        for n in re.split(r'\s*[/;,]\s*|\s+-\s+', n or ''):
            n = re.sub(r'\s*\(.*?\)|[|\\`~^$:#]', '', n).strip(); n = re.sub(r'^(Town|City|Village) of ', '', n); q = norm(n)
            if not n or n in seen: continue
            seen.add(n); core = bare(n) or q
            if not LATIN.match(n) or re.search(r'\d', n) or len(n) > 40 or len(core.replace(' ', '')) < 2 or not n[0].isalpha() or JUNK.search(n): continue
            if small and not LAKEY.search(q): continue
            if k == 'lake' and src in ('us', 'pond', 'water') and src != 'us' and not LAKEY.search(q): continue
            if k == 'river' and src == 'us' and not FLOW.search(q): continue
            names[k][key].add(n); where[k][core].add((round(la), round(lo)))
            if famous: big[k].add(core)

KNOWN = {3: "Staten Island|Ellis Island|Nantucket|Martha's Vineyard|Key West|Galveston Island|Penang Island|Murano|Boracay|Fire Island|Faroe Islands|Falkland Islands|Galápagos Islands|South Padre Island",
         2: 'Padre Island|North Padre Island|Key Largo|Mackinac Island|Rikers Island|Hilton Head Island|Whidbey Island|Bainbridge Island|San Juan Island|Molokai|Lanai|Niihau|Kodiak Island|Sanibel Island|Hong Kong Island|Lantau Island|Sentosa|Langkawi Island|Ko Samui|Ko Phi Phi|Ko Tao|Ko Phangan|Gili Trawangan|Burano|Stromboli|Ischia|Lampedusa|Lindisfarne|Skellig Michael|Lundy|Scilly Isles|Anticosti|Christmas Island|Norfolk Island|Diego Garcia|Wake Island|Midway Islands|Fernando de Noronha|Grand Cayman|Cozumel|La Palma|Formentera|Hvar|Heligoland|Sylt|Djerba|Siargao|Nusa Penida|Rarotonga|Mont Saint-Michel|Malé|Miyajima|Phillip Island|Rottnest Island|Bikini Atoll|Hayling Island|Canvey Island|Achill Island|Nassau|Marco Island'}
FAMED = {bare(n): lv for lv, l in KNOWN.items() for n in l.split('|')}
# How easy a guess the name is. "Goat Island" and "Long Lake" are everywhere; "Hans Lollik" is not
def share(k, n):
    b = bare(n) or norm(n)
    if k == 'island' and b in FAMED: return str(FAMED[b]) + 'k'
    c = len(where[k][b]); return '3' if c >= 12 else '2' if c >= 4 or b in big[k] else '1'
# Names are filed under the first letter the game searches by, using the game's own list of words to skip
SKIP = re.compile(re.search(r'const GENERIC=/(.*)/g;', open(os.path.join(HERE, '..', 'prompts.js'), encoding='utf8').read())[1]); first = lambda n: (' '.join(SKIP.sub(' ', norm(n)).split()) or norm(n))[0]
# "Alaska Island" is a speck on an old list, and anyone could guess it from the state. An island that borrows a famous name counts only if an encyclopedia knows it, like Washington Island
STARS = set(json.loads(subprocess.run(['node', '-e', "const fs=require('fs'),vm=require('vm'),w={};w.window=w;const c=vm.createContext(w);for(const f of['atlas.js','prompts.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);console.log(JSON.stringify(w.MANTLAS.stars('island')))"], cwd=os.path.join(HERE, '..'), capture_output=True, text=True, check=True).stdout))
skip = lambda n: ' '.join(SKIP.sub(' ', norm(n)).split()) or norm(n)
KEEP = {'Roanoke Island', 'Portsmouth Island', 'Stockton Island', "Saint John's Island", 'Saint Johns Island', 'Ness Islands'}; fame = {skip(n) for n in noted['island']}; cut = sorted({n for a in names['island'].values() for n in a if skip(n) in STARS and skip(n) not in fame and bare(n) not in FAMED and n not in KEEP})
for a in names['island'].values(): a.difference_update(cut)
print('borrowed names left out:', len(cut), cut[:150])
SETS = {'island': ['island'], 'river': ['river'], 'lake': ['lake'], 'peak': ['peak'], 'town': ['town'], 'rest': ['bay', 'strait', 'cape', 'waterfall', 'canyon', 'plateau', 'peninsula', 'range']}
for file, ks in SETS.items():
    if ONLY and ONLY not in ks: continue
    by = collections.defaultdict(list); rows = []; at = ''
    for k in ks:
        for key in sorted(names[k]):
            for n in sorted(names[k][key]): by[first(n), f'{k}.{key}.{share(k, n)}'].append(n)
    for (a, head), l in sorted(by.items()):
        if a != at: rows.append('#' + a); at = a
        rows.append(head + ':' + '|'.join(l))
    js = '// Generated by build/more.py. Named places from OpenStreetMap contributors via Overture Maps and the US Board on Geographic Names. This file is under the ODbL.\n// By first letter. Each line: kind . country . flags . how easy a guess (1 hard, 3 easy, k well known) : names\nMANTLAS.gotMore(' + json.dumps(file) + ',`\n' + '\n'.join(rows) + '\n`);\n'
    open(os.path.join(HERE, '..', f'more-{file}.js'), 'w', encoding='utf8').write(js)
    print(file, {k: len({n for a in names[k].values() for n in a}) for k in ks}, round(len(js.encode()) / 1e6, 2), 'MB,', round(len(gzip.compress(js.encode())) / 1e6, 2), 'MB sent')
