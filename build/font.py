"""Mantlas's own pixel lettering, drawn for this game. Writes the fonts and the title into index.html.
Run: python build/font.py   (needs fonttools and brotli)
The em is 8 art pixels, so any font-size that is a multiple of 8px lands exactly on the pixel grid."""
import base64, io, os, re, sys, unicodedata
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); PX = 100

# Rows run top to bottom. A glyph sits on the baseline unless it starts with "-n " (n rows hang below it) or "+n " (raised n rows)
G = {
'a': '.##. ...# .### #..# .###', 'b': '#... #... ###. #..# #..# #..# ###.', 'c': '.### #... #... #... .###', 'd': '...# ...# .### #..# #..# #..# .###',
'e': '.##. #..# #### #... .###', 'f': '.## .#. ### .#. .#. .#. .#.', 'g': '-2 .### #..# #..# #..# .### ...# ###.', 'h': '#... #... ###. #..# #..# #..# #..#',
'i': '# . # # # # #', 'j': '-2 .# .. .# .# .# .# .# .# #.', 'k': '#... #... #..# #.#. ##.. #.#. #..#', 'l': '#. #. #. #. #. #. .#', 'm': '####. #.#.# #.#.# #.#.# #.#.#',
'n': '###. #..# #..# #..# #..#', 'o': '.##. #..# #..# #..# .##.', 'p': '-2 ###. #..# #..# #..# ###. #... #...', 'q': '-2 .### #..# #..# #..# .### ...# ...#', 'r': '#.# ##. #.. #.. #..',
's': '.### #... .##. ...# ###.', 't': '.#. .#. ### .#. .#. .#. ..#', 'u': '#..# #..# #..# #..# .###', 'v': '#...# #...# .#.#. .#.#. ..#..', 'w': '#.#.# #.#.# #.#.# #.#.# .#.#.',
'x': '#..# #..# .##. #..# #..#', 'y': '-2 #..# #..# #..# #..# .### ...# ###.', 'z': '#### ...# .##. #... ####',
'A': '.###. #...# #...# ##### #...# #...# #...#', 'B': '####. #...# #...# ####. #...# #...# ####.', 'C': '.###. #...# #.... #.... #.... #...# .###.', 'D': '####. #...# #...# #...# #...# #...# ####.',
'E': '#### #... #... ###. #... #... ####', 'F': '#### #... #... ###. #... #... #...', 'G': '.###. #...# #.... #.### #...# #...# .###.', 'H': '#...# #...# #...# ##### #...# #...# #...#',
'I': '### .#. .#. .#. .#. .#. ###', 'J': '...# ...# ...# ...# ...# #..# .##.', 'K': '#...# #..#. #.#.. ##... #.#.. #..#. #...#', 'L': '#... #... #... #... #... #... ####', 'M': '#...# ##.## #.#.# #.#.# #...# #...# #...#',
'N': '#...# ##..# ##..# #.#.# #..## #..## #...#', 'O': '.###. #...# #...# #...# #...# #...# .###.', 'P': '####. #...# #...# ####. #.... #.... #....', 'Q': '.###. #...# #...# #...# #.#.# #..#. .##.#',
'R': '####. #...# #...# ####. #.#.. #..#. #...#', 'S': '.#### #.... #.... .###. ....# ....# ####.', 'T': '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..', 'U': '#...# #...# #...# #...# #...# #...# .###.',
'V': '#...# #...# #...# #...# .#.#. .#.#. ..#..', 'W': '#...# #...# #...# #.#.# #.#.# ##.## #...#', 'X': '#...# #...# .#.#. ..#.. .#.#. #...# #...#', 'Y': '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', 'Z': '##### ....# ...#. ..#.. .#... #.... #####',
'0': '.##. #..# #..# #..# #..# #..# .##.', '1': '.#.. ##.. .#.. .#.. .#.. .#.. ###.', '2': '.##. #..# ...# ..#. .#.. #... ####', '3': '###. ...# ...# .##. ...# ...# ###.', '4': '#..# #..# #..# #### ...# ...# ...#',
'5': '#### #... ###. ...# ...# #..# .##.', '6': '.##. #... #... ###. #..# #..# .##.', '7': '#### ...# ...# ..#. ..#. .#.. .#..', '8': '.##. #..# #..# .##. #..# #..# .##.', '9': '.##. #..# #..# .### ...# ...# .##.',
'.': '#', ',': '-1 .# #.', ':': '+1 # . . #', ';': '-1 .# .. .. .# #.', '!': '# # # # # . #', '?': '.##. #..# ...# ..#. .#.. .... .#..', "'": '+5 # #', '"': '+5 #.# #.#', '(': '-1 .# #. #. #. #. #. #. .#', ')': '-1 #. .# .# .# .# .# .# #.',
'[': '-1 ## #. #. #. #. #. #. ##', ']': '-1 ## .# .# .# .# .# .# ##', '-': '+3 ###', '\u2013': '+3 ####', '\u2014': '+3 ######', '_': '-1 ####', '/': '..# ..# .#. .#. .#. #.. #..', '&': '.##.. #..#. #..#. .##.. #..## #..#. .##.#', '+': '+1 ..#.. ..#.. ##### ..#.. ..#..',
'=': '+2 #### .... ####', '%': '#...# ...#. ...#. ..#.. .#... .#... #...#', '#': '+1 .#.#. ##### .#.#. ##### .#.#.', '*': '+4 #.# .#. #.#', '@': '.###. #...# #.### #.#.# #.### #.... .###.', '<': '+1 ..# .#. #.. .#. ..#', '>': '+1 #.. .#. ..# .#. #..',
'\u2026': '#.#.#', '\u00b7': '+3 #', '\u2022': '+2 ## ##', '\u00d7': '+1 #...# .#.#. ..#.. .#.#. #...#', '\u00b0': '+4 .#. #.# .#.', '\u2018': '+5 .# #.', '\u2019': '+5 .# #.', '\u201c': '+5 .#.# #.#.', '\u201d': '+5 .#.# #.#.', '\u02bb': '+5 .# #.', '\u02bc': '+5 .# #.', '`': '+5 #. .#', '\u00b1': '..#.. ##### ..#.. ..... #####', '\u00b2': '+4 ##. .#. .##',
'\u0131': '# # # # #', '\u0111': '..#. .### ..#. .##. #.#. #.#. .##.', '\u0110': '.###. .#..# .#..# ###.# .#..# .#..# .###.', '\u00d0': '.###. .#..# .#..# ###.# .#..# .#..# .###.', '\u0127': '.#... ###.. .###. .#..# .#..# .#..# .#..#', '\u0126': '#...# ##### #...# ##### #...# #...# #...#',
'\u0142': '.#. .#. .## .#. ##. .#. ..#', '\u0141': '.#... .#... .##.. ##... .#... .#... .####', '\u00f8': '-1 ...# .##. #.## #.## ##.# .##. #...', '\u00d8': '.#### #..## #.#.# #.#.# #.#.# ##..# ####.', '\u00df': '.##. #..# #..# #.#. #..# #..# #.#.', '\u00e6': '##.#. ..#.# .#### #.#.. .##.#', '\u00c6': '.#### #.#.. #.#.. ####. #.#.. #.#.. #.###',
'\u0153': '.#.#. #.#.# #.### #.#.. .#.##', '\u0152': '.#### #.#.. #.#.. #.##. #.#.. #.#.. .####', '\u00f0': '#.#. .#.. #.#. .### #..# #..# .##.', '\u00de': '#.... ####. #...# #...# ####. #.... #....', '\u00fe': '-2 #... #... ###. #..# #..# #..# ###. #... #...', '\u014b': '-2 ###. #..# #..# #..# #..# ...# ..#.', '\u014a': '#...# ##..# #.#.# #..## #...# ....# ..##.', '\u0259': '###. ...# #### #..# .##.', '\u018f': '.###. #...# ....# ##### #...# #...# .###.', '\u0138': '#..# #.#. ##.. #.#. #..#', '\u0142': '.#. .#. .## .#. ##. .#. .##',
}
# Thickening fills these in, so their bold forms are drawn by hand
B = {'G': '.####. ##..## ##.... ##.### ##..## ##..## .#####', '\u00f8': '-1 ....## .####. ##.### ##.### ###.## .####. ##....', 'm': '#######. ##.##.## ##.##.## ##.##.## ##.##.##', 'w': '##.##.## ##.##.## ##.##.## ##.##.## .######.', 'M': '##...## ###.### ####### ##.#.## ##...## ##...## ##...##', 'W': '##...## ##...## ##...## ##.#.## ####### ###.### ##...##', 'N': '##..## ###.## ###.## ###### ##.### ##.### ##..##',
'%': '##...## ##..##. ...##.. ..##... .##.... ##..### #...###', '&': '.###... ##.##.. ##.##.. .###... ##.#### ##.##.. .###.##', '@': '.####. ##..## ##.### ##.### ##.### ##.... .####.', '#': '+1 .##.##. ####### .##.##. ####### .##.##.', '\u2026': '##.##.##', '"': '+5 ##.## ##.##', '+': '+1 ..##.. ..##.. ###### ..##.. ..##..', '*': '+4 ##.## .###. ##.##',
'\u201c': '+5 .##.## ##.##.', '\u201d': '+5 .##.## ##.##.', '\u00d8': '.##### ##.### ###### ###### ###### ###.## #####.', 'X': '##..## ##..## .####. ..##.. .####. ##..## ##..##', 'Q': '.####. ##..## ##..## ##..## ##.### ##.##. .###.#'}
# Marks: (rows, sits above?)
M = {'\u0300': '#. .#', '\u0301': '.# #.', '\u0302': '.#. #.#', '\u0303': '.#.# #.#.', '\u0304': '###', '\u0306': '#.# .#.', '\u0307': '#', '\u0308': '#.#', '\u0309': '## .#', '\u030a': '.#. #.# .#.', '\u030b': '.#.# #.#.', '\u030c': '#.# .#.', '\u031b': None}
LOW = {'\u0323': '#', '\u0327': '.# #.', '\u0326': '.# #.', '\u0328': '#. .#', '\u0331': '###', '\u032e': '#.# .#.', '\u0324': '#.#'}

def cells(s):
    off = 0
    if re.match(r'[-+]\d ', s): off = int(s[:2]); s = s[3:]
    rows = s.split(); return {(x, off + len(rows) - 1 - y) for y, r in enumerate(rows) for x, c in enumerate(r) if c == '#'}, max(map(len, rows))
def shape(ch, bold):
    if ch in G or (bold and ch in B):
        if bold and ch in B: return cells(B[ch])
        c, w = cells(G[ch]); return (c | {(x + 1, y) for x, y in c}, w + 1) if bold else (c, w)
    d = unicodedata.normalize('NFD', ch)
    if len(d) < 2 or d[0] == ch: return None
    base = '\u0131' if d[0] == 'i' and any(m in M for m in d[1:]) else d[0]; r = shape(base, bold)
    if not r: return None
    c, w = set(r[0]), r[1]; shift = 0
    for m in d[1:]:
        if m == '\u031b': c |= {(w, 5 if base.islower() else 7)}; w += 1; continue
        low = m in LOW; rows = (LOW if low else M).get(m)
        if not rows: return None
        if m == '\u030c' and base in 'dtlL': rows = '# #'; q, mw = cells(rows); q = {(x + w + (base != 'L') * 0, y + 5) for x, y in q}; c |= q; w += 1; continue
        q, mw = cells(rows)
        if bold: q = {(x + (0 if x < mw / 2 else 0), y) for x, y in q}; q |= {(x + 1, y) for x, y in q} if mw < 3 else set(); mw += mw < 3
        x0 = round((w - mw) / 2 + .01)
        if low: top = min(y for _, y in c) - 2 if m not in '\u0327\u0328' else min(y for _, y in c) - 1; h = max(y for _, y in q); q = {(x + x0, y - h + top) for x, y in q}
        else: top = max(y for _, y in c) + 2; q = {(x + x0, y + top) for x, y in q}
        c |= q; l = min(x for x, _ in c)
        if l < 0: c = {(x - l, y) for x, y in c}; w -= l
        w = max(w, max(x for x, _ in c) + 1)
    return c, w
def trace(c):
    """Outline a set of cells as closed loops, so no seams show between pixels"""
    e = {}
    for x, y in c:
        for (a, b, n) in (((x, y), (x, y + 1), (x - 1, y)), ((x, y + 1), (x + 1, y + 1), (x, y + 1)), ((x + 1, y + 1), (x + 1, y), (x + 1, y)), ((x + 1, y), (x, y), (x, y - 1))):
            if n not in c: e.setdefault(a, []).append(b)
    loops = []
    while e:
        a = next(iter(e)); p = [a]; d = None; at = a
        while True:
            o = e[at]
            if len(o) > 1 and d: o.sort(key=lambda b: (b[0] - at[0]) * d[1] - (b[1] - at[1]) * d[0], reverse=True)
            b = o.pop(0)
            if not o: del e[at]
            nd = (b[0] - at[0], b[1] - at[1])
            if nd == d: p[-1] = b
            else: p.append(b)
            d = nd; at = b
            if at == a: break
        p.pop()
        if len(p) > 2 and (p[0][0] == p[1][0] == p[-1][0] or p[0][1] == p[1][1] == p[-1][1]): p.pop(0)
        loops.append(p)
    return loops

def chars():
    s = set(G) | {' ', '\u00a0', '\u00ad'}
    for f in ('atlas.js', 'prompts.js', 'game.js', 'net.js', 'curve.js', 'index.html'): s |= {c for c in open(os.path.join(ROOT, f), encoding='utf8').read() if ord(c) > 126}
    s |= {chr(i) for i in range(0xc0, 0x250)} | {chr(i) for i in range(0x1e00, 0x1f00)}; return s
def build(bold):
    made = {}; missing = []
    for ch in sorted(chars()):
        if ch in ' \u00a0': made[ch] = (set(), 2 + bold); continue
        if ch == '\u00ad': made[ch] = (set(), -1); continue
        r = shape(ch, bold)
        if r: made[ch] = r
        elif ch.isalpha() and ord(ch) < 0x180: missing.append(ch)
    name = lambda ch: 'u%04X' % ord(ch); order = ['.notdef'] + [name(c) for c in made]; gl = {}; adv = {}
    p = TTGlyphPen(None); gl['.notdef'] = p.glyph(); adv['.notdef'] = (400, 0)
    for ch, (c, w) in made.items():
        p = TTGlyphPen(None)
        for l in trace(c): p.moveTo((l[0][0] * PX, l[0][1] * PX)); [p.lineTo((x * PX, y * PX)) for x, y in l[1:]]; p.closePath()
        gl[name(ch)] = p.glyph(); adv[name(ch)] = ((w + 1) * PX, min((x for x, _ in c), default=0) * PX)
    f = FontBuilder(8 * PX, isTTF=True); f.setupGlyphOrder(order); f.setupCharacterMap({ord(c): name(c) for c in made}); f.setupGlyf(gl); f.setupHorizontalMetrics(adv)
    f.setupHorizontalHeader(ascent=8 * PX, descent=-2 * PX); f.setupNameTable({'familyName': 'Mantlas Pixel', 'styleName': 'Bold' if bold else 'Regular'}); f.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=1100, usWinDescent=300, sCapHeight=700, sxHeight=500, usWeightClass=700 if bold else 400); f.setupPost()
    # Kerning by measurement: if two letters never come within two pixels of each other, close them up by one
    L = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; k = []
    for a in L:
        for b in L + ".,'\u2019-":
            ca, wa = made[a]; cb, _ = made[b]; gap = min((wa + 1 + xb - xa - 1 for xa, ya in ca for xb, yb in cb if abs(ya - yb) <= 1), default=9)
            if gap >= 2: k.append(f'pos {name(a)} {name(b)} -{PX};')
    addOpenTypeFeaturesFromString(f.font, 'languagesystem DFLT dflt; languagesystem latn dflt; feature kern {' + '\n'.join(k) + '} kern;')
    f.font.flavor = 'woff2'; o = io.BytesIO(); f.save(o); print('bold' if bold else 'regular', len(made), 'glyphs', len(o.getvalue()), 'bytes', len(k), 'kerns, missing', ''.join(missing)); return made, o.getvalue()

def scale2(c):
    """Double the resolution and take one small pixel off each outer corner of the thick strokes"""
    o = set()
    for x, y in c:
        for i in (0, 1):
            for j in (0, 1):
                a, b = 2 * i - 1, 2 * j - 1
                if not ((x + a, y) not in c and (x, y + b) not in c and (x - a, y) in c and (x, y - b) in c): o.add((2 * x + i, 2 * y + j))
    return o
def title(made):
    # The title spells out its own t and l, wide enough to read at a glance
    made = {**made, 't': cells('.##.. .##.. ##### .##.. .##.. .##.. ..###'), 'l': cells('##. ##. ##. ##. ##. ##. .##')}; c = set(); x = 0
    for ch in 'Mantlas': g, w = made[ch]; c |= {(a + x, b) for a, b in g}; x += w + 1
    c = scale2(c); grow = lambda s: {(x + i, y + j) for x, y in s for i in (-1, 0, 1) for j in (-1, 0, 1)}
    drop = {(x + i, y - i) for x, y in c for i in (0, 1, 2)}; back = grow(drop); low = {p for p in c if p[1] < 4}
    x0 = min(x for x, _ in back); y1 = max(y for _, y in back) + 1; W = max(x for x, _ in back) + 1 - x0; H = y1 - min(y for _, y in back)
    path = lambda s: ''.join('M' + 'L'.join(f'{x - x0} {y1 - y}' for x, y in l) + 'Z' for l in trace(s)); print('title', W, 'x', H)
    return f'<svg viewBox="0 0 {W} {H}" style="--w:{W}" shape-rendering="crispEdges" aria-hidden="true"><path fill="#17201b" d="{path(back)}"/><path fill="#d9603a" d="{path(drop)}"/><path fill="#f8ebc8" d="{path(c)}"/><path fill="#f0b45e" d="{path(low)}"/></svg>'

if __name__ == '__main__':
    reg, a = build(False); bold, b = build(True)
    face = lambda w, d: '@font-face{font-family:"Mantlas Pixel";font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}' % (w, base64.b64encode(d).decode())
    css = '/*font*/' + face('400', a) + '\n' + face('700', b) + '/*endfont*/'; t = '<!--title-->' + title(bold) + '<!--endtitle-->'
    if len(sys.argv) > 1: open(sys.argv[1], 'w').write('<!doctype html><meta charset=utf-8><style>' + css + '</style>' + t); sys.exit()
    p = os.path.join(ROOT, 'index.html'); h = open(p, encoding='utf8').read()
    for pat, new in ((r'/\*font\*/.*?/\*endfont\*/', css), (r'<!--title-->.*?<!--endtitle-->', t)): assert re.search(pat, h, re.S), pat; h = re.sub(pat, lambda _: new, h, count=1, flags=re.S)
    open(p, 'w', encoding='utf8').write(h)
