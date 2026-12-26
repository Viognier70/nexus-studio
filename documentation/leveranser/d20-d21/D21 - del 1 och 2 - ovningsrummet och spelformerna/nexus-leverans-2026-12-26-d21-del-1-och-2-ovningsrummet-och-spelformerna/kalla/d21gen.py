"""D21: bilder till spelformerna F5, F8 och F6, ritade med samma kod som D20 (besticken, tallriken, glasen)."""
import sys, json, math
sys.path.insert(0, '/home/claude/d20/gen')
import d20, d20ef
from d20 import f, CUT, cut_pts, steel_svg, plate, PLATE_D, PLATE_Y, EDGE_GAP, GAP, ASSIETT_D, GL
from d20ef import frame, napkin, glass_top, glass_positions, DEFS2, MENUS

SC = 10.0
OK, BAD, GOLD = '#4f6b45', '#a33b28', '#d7a24c'
def sx(side, slot, ox=0.0, w=2.6): return ox + side * (PLATE_D / 2 + GAP + w / 2 + (slot - 1) * (w + GAP))

def slot_outline(X, Y, side, slot, L=22.0):
    x = sx(side, slot)
    return f'<rect x="{f(X(x - 1.6))}" y="{f(Y(EDGE_GAP + L))}" width="{f(3.2 * SC)}" height="{f(L * SC)}" rx="{f(1.4 * SC)}" fill="#fffaf0" fill-opacity=".55" stroke="#a8977f" stroke-width="2" stroke-dasharray="7 6"/>'

def ring(X, Y, x, y0, y1, col, dash=False, w=4.6):
    cy = (y0 + y1) / 2; ry = (y1 - y0) / 2 + 1.4
    da = ' stroke-dasharray="9 7"' if dash else ''
    return f'<ellipse cx="{f(X(x))}" cy="{f(Y(cy))}" rx="{f(w / 2 * SC)}" ry="{f(ry * SC)}" fill="none" stroke="{col}" stroke-width="4"{da}/>'

def mark(X, Y, x, y, col, kind):
    cx, cy = X(x), Y(y); r = 1.7 * SC
    g = f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="{col}" stroke="#fffaf0" stroke-width="3"/>'
    if kind == 'ok': g += f'<path d="M{f(cx - r * .45)},{f(cy)} L{f(cx - r * .1)},{f(cy + r * .38)} L{f(cx + r * .5)},{f(cy - r * .38)}" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'
    else: g += f'<path d="M{f(cx - r * .38)},{f(cy - r * .38)} L{f(cx + r * .38)},{f(cy + r * .38)} M{f(cx + r * .38)},{f(cy - r * .38)} L{f(cx - r * .38)},{f(cy + r * .38)}" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>'
    return g

def base_cover(X, Y, glasses, dessert=True):
    s = plate(X(0), Y(PLATE_Y), PLATE_D, SC) + napkin(X(0), Y(PLATE_Y), SC)
    if dessert:
        yy = PLATE_Y + PLATE_D / 2 + 2.0
        s += steel_svg(cut_pts(CUT['dessertgaffel']), X(-CUT['dessertgaffel']['L'] / 2), Y(yy), 90, SC)
        s += steel_svg(cut_pts(CUT['dessertsked']), X(CUT['dessertsked']['L'] / 2), Y(PLATE_Y + PLATE_D / 2 + 5.4), -90, SC)
    cx, cy = sx(-1, 1) - 3.5, PLATE_Y + PLATE_D / 2 + 2.5
    s += plate(X(cx), Y(cy), ASSIETT_D, SC, rim=0.68)
    s += steel_svg(cut_pts(CUT['smorkniv']), X(cx + 3.6), Y(cy - CUT['smorkniv']['L'] / 2), 0, SC)
    for (gx, gy), n in zip(glass_positions(glasses, 'diagonal', sx(1, 1), PLATE_Y + PLATE_D / 2), glasses):
        s += glass_top(n, X(gx), Y(gy), SC)
    return s

def piece(X, Y, side, slot, name):
    return steel_svg(cut_pts(CUT[name]), X(sx(side, slot)), Y(EDGE_GAP), 0, SC, mirror=(side < 0 and name.endswith('kniv')))

def cover(slots, extra='', glasses=('vattenglas', 'rott-bordeaux', 'vitt-vin')):
    """slots: {(side, slot): name or None}. None ritas som en streckad plats."""
    s, X, Y = frame(80, 64, SC, x0=-40)
    s += base_cover(X, Y, list(glasses))
    for (side, slot), n in slots.items():
        s += piece(X, Y, side, slot, n) if n else slot_outline(X, Y, side, slot)
    return s + extra(X, Y) if callable(extra) else s + extra

def done(s): return s + '</svg>'

R = {}
# ---- F5 Lägg på plats: fyrrätters (soppa, fisk, varmrätt, dessert), fem bestick att lägga ut
G4 = ('vattenglas', 'dessertvin', 'rott-bordeaux', 'vitt-vin', 'starkvin')
full = {(-1, 1): 'middagsgaffel', (-1, 2): 'fiskgaffel', (1, 1): 'middagskniv', (1, 2): 'fiskkniv', (1, 3): 'soppsked'}
TIP = {'middagsgaffel': 20, 'fiskgaffel': 19, 'middagskniv': 23, 'fiskkniv': 21, 'soppsked': 18.5}
R['f5_tom'] = done(cover({k: None for k in full}, '', G4))
R['f5_spel'] = done(cover({(-1, 1): 'middagsgaffel', (-1, 2): None, (1, 1): 'middagskniv', (1, 2): None, (1, 3): None}, '', G4))
def okmarks(X, Y): return ''.join(mark(X, Y, sx(sd, sl), EDGE_GAP + TIP[n] + 2.2, OK, 'ok') for (sd, sl), n in full.items())
R['f5_ratt'] = done(cover(full, okmarks, G4))
wrong = dict(full); wrong[(1, 1)] = 'fiskkniv'; wrong[(1, 2)] = 'middagskniv'
R['f5_fel'] = done(cover(wrong, lambda X, Y: ring(X, Y, sx(1, 1), EDGE_GAP, EDGE_GAP + 21, BAD) + ring(X, Y, sx(1, 2), EDGE_GAP, EDGE_GAP + 23, BAD)
                         + mark(X, Y, sx(-1, 1), EDGE_GAP + 22.2, OK, 'ok') + mark(X, Y, sx(-1, 2), EDGE_GAP + 21.2, OK, 'ok') + mark(X, Y, sx(1, 3), EDGE_GAP + 20.7, OK, 'ok'), G4))
def tray(names):
    w = 4.6 * 5 + 1.5; s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(w * SC)} {f(26 * SC)}" width="{f(w * SC)}" height="{f(26 * SC)}">{DEFS2}'
    for i, n in enumerate(names):
        if n: s += steel_svg(cut_pts(CUT[n]), (3.0 + i * 4.6) * SC, 24.5 * SC, 0, SC)
    return s + '</svg>'
R['f5_bricka_tom'] = tray(['fiskkniv', 'soppsked', 'middagsgaffel', 'middagskniv', 'fiskgaffel'])
R['f5_bricka_spel'] = tray(['fiskkniv', 'soppsked', None, None, 'fiskgaffel'])

# ---- F8 Vad är fel? Fyrrätterskuvert med två fel: knivarna har bytt plats, och soppskeden ligger till vänster
f8 = {(-1, 1): 'middagsgaffel', (-1, 2): 'fiskgaffel', (-1, 3): 'soppsked', (1, 1): 'fiskkniv', (1, 2): 'middagskniv'}
def e_knives(X, Y, col, dash=False): return ring(X, Y, (sx(1, 1) + sx(1, 2)) / 2, EDGE_GAP, EDGE_GAP + 23, col, dash, w=8.6)
def e_spoon(X, Y, col, dash=False): return ring(X, Y, sx(-1, 3), EDGE_GAP, EDGE_GAP + 18.5, col, dash)
R['f8_tom'] = done(cover(f8, '', G4))
R['f8_spel'] = done(cover(f8, lambda X, Y: e_spoon(X, Y, GOLD) + mark(X, Y, sx(-1, 3), EDGE_GAP + 21.5, GOLD, 'ok'), G4))
R['f8_ratt'] = done(cover(f8, lambda X, Y: e_spoon(X, Y, OK) + e_knives(X, Y, OK) + mark(X, Y, sx(-1, 3), EDGE_GAP + 21.5, OK, 'ok') + mark(X, Y, (sx(1, 1) + sx(1, 2)) / 2, EDGE_GAP + 25.5, OK, 'ok'), G4))
R['f8_fel'] = done(cover(f8, lambda X, Y: e_spoon(X, Y, OK) + mark(X, Y, sx(-1, 3), EDGE_GAP + 21.5, OK, 'ok') + e_knives(X, Y, '#8a7663', True)
                         + mark(X, Y, 3.5, PLATE_Y + PLATE_D / 2 + 5.4, BAD, 'x'), G4))

# ---- F6 Det blinda glaset: vitt vin från sidan, ljust strågult
def wine_glass(fill):
    sp = GL['vitt-vin']; scale = 12.0
    W, H = 16 * scale, 24 * scale; base = H - 1.5 * scale; cx = W / 2
    stem, bowl = d20.stemmed(sp['H'], sp['foot'], sp['stem'], sp['bowl'])
    lvl = 12.6
    pts = [(y, r) for y, r in bowl if y <= lvl]
    # vätskans yta
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}" height="{f(H)}">{d20.DEFS}'
    if fill:
        left = [(cx - r * scale * .94, base - y * scale) for y, r in pts]; right = [(cx + r * scale * .94, base - y * scale) for y, r in reversed(pts)]
        s += '<path d="M' + ' L'.join(f'{f(x)},{f(y)}' for x, y in left + right) + f' Z" fill="{fill}" opacity=".9"/>'
        rr = pts[-1][1] * scale * .94
        s += f'<ellipse cx="{f(cx)}" cy="{f(base - lvl * scale)}" rx="{f(rr)}" ry="{f(0.45 * scale)}" fill="{fill}" stroke="#d9c98a" stroke-width="1"/>'
    s += d20.glass_svg(sp, cx, base, scale)
    return s + '</svg>'
R['f6_glas'] = wine_glass('#efe3a0')
R['f6_glas_tomt'] = wine_glass(None)
open('/home/claude/d21/proto/d21/bilder.js', 'w').write('/* D21: bilder ritade med D20:s kod (besticken, tallriken och glasen). */\nwindow.D21_IMG = ' + json.dumps(R) + ';\n')
print({k: len(v) for k, v in R.items()})

# ---- F4 Kartan (enklare variant): Sveriges län från Natural Earth (fri att använda), förenklade
from shapely.geometry import shape
from shapely.ops import transform as _tf
ne = json.load(open('/tmp/ne/ne_10m_admin_1_states_provinces.geojson'))
se = [f for f in ne['features'] if f['properties'].get('iso_a2') == 'SE']
K = math.cos(math.radians(62))
geoms = {f['properties']['name_sv']: shape(f['geometry']).simplify(0.025, preserve_topology=True) for f in se}
minx = min(g.bounds[0] for g in geoms.values()); maxx = max(g.bounds[2] for g in geoms.values())
miny = min(g.bounds[1] for g in geoms.values()); maxy = max(g.bounds[3] for g in geoms.values())
S = 300 / ((maxy - miny))  # 300 px hög
W = (maxx - minx) * K * S
def P(x, y): return ((x - minx) * K * S + 6, (maxy - y) * S + 6)
def path(g):
    polys = [g] if g.geom_type == 'Polygon' else list(g.geoms)
    out = ''
    for p in polys:
        if p.area < 0.002: continue
        pts = [P(x, y) for x, y in p.exterior.coords]
        out += 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + 'Z'
    return out
R['f4_sverige'] = {'w': round(W + 12), 'h': 312, 'lan': {n: path(g) for n, g in geoms.items()},
                   'c': {n: [round(v, 1) for v in P(g.representative_point().x, g.representative_point().y)] for n, g in geoms.items()}}
open('/home/claude/d21/proto/d21/bilder.js', 'w').write('/* D21: bilder ritade med D20:s kod (besticken, tallriken och glasen). Sveriges län: Natural Earth, förenklade. */\nwindow.D21_IMG = ' + json.dumps(R) + ';\n')
print(R['f4_sverige']['w'], len(json.dumps(R['f4_sverige'])))
