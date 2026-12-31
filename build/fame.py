"""How well known every place is, and how odd each answer is, from several independent sources.

Writes fame.json, which build.js folds into atlas.js.
Usage: python fame.py <names.json from names.js> <factbook.json folder> <airports.csv>

Fame, cross-checked between:
  - wordfreq: how often each name is written in English across books, news, subtitles, Wikipedia and social media
  - GeoNames (geonamescache): into how many languages and spellings people have written a town's name
  - CIA World Factbook: population, area, coastline, border lengths
  - OurAirports: how much air traffic a country draws
  - the hand-made tiers in countries.txt, as one voice among the rest
"""
import csv, json, math, re, sys, unicodedata
from pathlib import Path
from collections import defaultdict
import geonamescache
from wordfreq import zipf_frequency

names_file, fb_dir, air_file = map(Path, sys.argv[1:4])
here = Path(__file__).parent
N = json.loads(names_file.read_text())
norm = lambda s: re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]+', ' ', ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).lower().replace('ø', 'o').replace('ł', 'l').replace('ß', 'ss'))).strip()
num = lambda t: float(re.sub(r'[^\d.]', '', t) or 0)


def rank(d):
    """Turn any measure into 0 (least) to 1 (most), so sources in different units can be averaged."""
    ks = sorted(d, key=d.get)
    return {k: i / max(1, len(ks) - 1) for i, k in enumerate(ks)}


def rho(a, b):
    ks = [k for k in a if k in b]
    ra, rb = rank({k: a[k] for k in ks}), rank({k: b[k] for k in ks})
    n = len(ks)
    return 1 - 6 * sum(((ra[k] - rb[k]) * (n - 1)) ** 2 for k in ks) / (n * (n * n - 1))


# ---- CIA World Factbook, matched to the game's countries by name
C = {c['iso']: c for c in N['countries']}
by_name = {norm(n): iso for iso, c in C.items() for n in c['names']}
by_name.update({norm(k): v for k, v in {'Burma': 'MMR', 'Congo, Democratic Republic of the': 'COD', 'Democratic Republic of the Congo': 'COD', 'Congo, Republic of the': 'COG', 'Republic of the Congo': 'COG', 'Korea, South': 'KOR', 'Korea, North': 'PRK', 'South Korea': 'KOR', 'North Korea': 'PRK', "Cote d'Ivoire": 'CIV', 'Turkey (Turkiye)': 'TUR', 'Turkiye': 'TUR', 'Holy See (Vatican City)': 'VAT', 'Holy See': 'VAT', 'The Bahamas': 'BHS', 'Bahamas, The': 'BHS', 'The Gambia': 'GMB', 'Gambia, The': 'GMB', 'Micronesia, Federated States of': 'FSM', 'UAE': 'ARE', 'US': 'USA', 'UK': 'GBR', 'Czechia': 'CZE', 'Cabo Verde': 'CPV', 'West Bank': 'PSE', 'Netherlands': 'NLD', 'Central African Republic': 'CAF', 'Macedonia': 'MKD'}.items()})
fb = {}
for f in fb_dir.glob('*/*.json'):
    if f.parent.name in ('meta', 'oceans', 'antarctica'):
        continue
    j = json.loads(f.read_text())
    nm = j.get('Government', {}).get('Country name', {})
    keys = [nm.get(k, {}).get('text', '') for k in ('conventional short form', 'conventional long form')]
    iso = next((by_name[norm(k.split(';')[0])] for k in keys if norm(k.split(';')[0]) in by_name), None)
    if iso and iso not in fb:
        fb[iso] = j
coast, land, share = {}, {}, defaultdict(dict)
for iso, j in fb.items():
    g = j.get('Geography', {})
    m = re.search(r'([\d,.]+) km', g.get('Coastline', {}).get('text', ''))
    coast[iso] = num(m[1]) if m else 0
    lb = g.get('Land boundaries', {})
    m = re.search(r'([\d,.]+) km', lb.get('total', {}).get('text', ''))
    land[iso] = num(m[1]) if m else 0
    text = next((v.get('text', '') for k, v in lb.items() if k.startswith('border countr')), '')
    for part in re.split(r';', re.sub(r'\([^)]*\)', '', text)):
        m = re.match(r'\s*(.+?)\s+([\d,.]+)\s*km', part)
        if m and norm(m[1]) in by_name:
            share[iso][by_name[norm(m[1])]] = num(m[2])

# ---- country fame
AMBIGUOUS = {'TUR', 'TCD', 'JOR', 'GEO', 'GIN', 'NER', 'COG', 'DMA', 'USA', 'IRL', 'GRD', 'MLI', 'PSE', 'BEN', 'OMN', 'CAF', 'MHL', 'SLB', 'DOM', 'STP'}  # also a bird, a name, a state, a river...
words = {i: max(zipf_frequency(n, 'en') for n in c['names'] if len(n) > 3) for i, c in C.items() if i not in AMBIGUOUS}
air = defaultdict(float)
for r in csv.DictReader(air_file.open(encoding='utf8')):
    if r['scheduled_service'] == 'yes':
        air[r['iso_country']] += {'large_airport': 10, 'medium_airport': 2}.get(r['type'], .3)
air = {i: air.get(c['a2'], 0) for i, c in C.items()}
src = {'words': words, 'tiers': {i: -c['tier'] for i, c in C.items()}, 'wealth': {i: c['gdp'] for i, c in C.items()}, 'people': {i: c['pop'] for i, c in C.items()}, 'size': {i: c['area'] for i, c in C.items()}, 'flights': air}
weight = {'words': .40, 'tiers': .38, 'wealth': .07, 'people': .05, 'size': .03, 'flights': .07}
R = {k: rank(v) for k, v in src.items()}
mix = {i: sum(weight[k] * R[k][i] for k in src if i in R[k]) / sum(weight[k] for k in src if i in R[k]) for i in C}
final = rank(mix)
country = {i: round(8 + 90 * (1 - v) ** .92, 1) for i, v in final.items()}
print('countries matched in the Factbook:', len(fb), 'of', len(C))
ks = list(src)
print('how far the sources agree (1 = same order):', ', '.join(f'{a}/{b} {rho(src[a], src[b]):.2f}' for n, a in enumerate(ks) for b in ks[n + 1:]))
print('blend against each:', ', '.join(f'{k} {rho(mix, src[k]):.2f}' for k in ks))
moved = sorted(C, key=lambda i: country[i] - C[i]['tier'])
print('better known than my first guess:', ', '.join(f"{C[i]['names'][0]} {C[i]['tier']}→{country[i]:.0f}" for i in moved[:10]))
print('less known:', ', '.join(f"{C[i]['names'][0]} {C[i]['tier']}→{country[i]:.0f}" for i in moved[-10:]))

# ---- how odd: measured first, then the hand-written judgements on top
odd = defaultdict(dict)
for iso in C:
    if iso in fb and coast.get(iso) and land.get(iso):  # a sliver of coast is easy to forget
        r = coast[iso] / (coast[iso] + land[iso])
        if r < .12:
            odd['coastal'][iso] = round(.95 * (1 - r / .12) ** .8, 2)
for iso, bs in share.items():  # a short or far-off border likewise
    for other, km in bs.items():
        if land.get(iso) and km / land[iso] < .045:
            odd['b-' + iso][other] = round(.85 * (1 - km / land[iso] / .045) ** .9, 2)
for a, b in (('BRA', 'FRA'), ('SUR', 'FRA'), ('FRA', 'BRA'), ('FRA', 'SUR'), ('FRA', 'NLD'), ('NLD', 'FRA'), ('CAN', 'DNK'), ('DNK', 'CAN'), ('MAR', 'ESP'), ('ESP', 'MAR')):
    odd['b-' + a][b] = .92
for line in (here / 'odd.txt').read_text().splitlines():
    if line and line[0] != '#':
        fact, *groups = [x.strip() for x in line.split('|')]
        for g in groups:
            lv, *isos = g.split()
            for i in isos:
                assert i in C, (fact, i)
                odd[fact][i] = float(lv)
odd['coastal'].update({'BEL': .3, 'MCO': 0, 'GMB': .15, 'LTU': .3})  # known for more than their length
odd = {k: {i: round(v * 100) for i, v in d.items() if v >= .1} for k, d in odd.items()}
print('Iraq has a coastline:', odd['coastal']['IRQ'], '| DR Congo', odd['coastal']['COD'], '| Bosnia', odd['coastal']['BIH'], '| Syria', odd['coastal'].get('SYR', 0), '| Spain', odd['coastal'].get('ESP', 0))
print('borders Russia:', {k: v for k, v in odd['b-RUS'].items()}, '| facts with oddness:', len(odd))

# ---- towns: into how many languages has the name been written?
gc = geonamescache.GeonamesCache(min_city_population=1000)
alt = {}
for v in gc.get_cities().values():
    n = len([a for a in v.get('alternatenames', []) if a])
    if n > 3:
        k = v['countrycode'] + '|' + norm(v['name'])
        alt[k] = max(alt.get(k, 0), n)
zipf = {n: z for n in N['names'] if len(n) > 2 and (z := round(zipf_frequency(n, 'en'), 2)) >= 1.3}
print('towns with name counts:', len(alt), '| names with a word frequency:', len(zipf), 'of', len(N['names']))
json.dump({'country': country, 'odd': odd, 'alt': alt, 'zipf': zipf}, (here / 'fame.json').open('w'), separators=(',', ':'), sort_keys=True)
