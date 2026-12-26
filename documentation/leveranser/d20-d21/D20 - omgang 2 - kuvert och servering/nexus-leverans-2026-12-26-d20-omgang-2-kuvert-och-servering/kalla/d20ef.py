"""D20 omgång 2: del E (kuvert och uppdukning, rakt ovanifrån) och del F (serveringssätt).
Använder besticken, tallriken och glasmåtten från omgång 1 (d20.py), oförändrade."""
import math, os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import d20
from d20 import f, CUT, GL, cut_pts, steel_svg, plate, DEFS, BG, EDGE, PLATE_D, PLATE_Y, EDGE_GAP, GAP, ASSIETT_D

OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/d20/out2'
CLOTH = '#f7f3ec'   # vit duk på bordet
FLOOR = '#cbbfa9'   # golvet runt bordet i helbordsbilderna
GLASS_LINE = '#6c8592'

# ---------------------------------------------------------------- glas ovanifrån
def glass_top_dims(name):
    sp = GL[name]
    if sp['kind'] == 'tumbler':
        return dict(outer=sp['d_top'], rim=sp['d_top'], foot=sp['d_bot'], stem=False)
    bowl_max = 2 * max(r for _, r in sp['bowl'])
    return dict(outer=max(bowl_max, sp['foot']), rim=2 * sp['bowl'][-1][1], bowl=bowl_max, foot=sp['foot'], stem=True)

def glass_top(name, cx, cy, sc):
    d = glass_top_dims(name)
    g = f'<circle cx="{f(cx + 0.4 * sc)}" cy="{f(cy + 0.5 * sc)}" r="{f(d["outer"] / 2 * sc)}" fill="#000" opacity=".07"/>'
    if d['stem']:
        g += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(d["foot"] / 2 * sc)}" fill="#e8eff2" fill-opacity=".5" stroke="{GLASS_LINE}" stroke-width="0.8" stroke-opacity=".55"/>'
        g += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(d["bowl"] / 2 * sc)}" fill="url(#glassTop)" stroke="{GLASS_LINE}" stroke-width="1.1"/>'
        g += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(0.4 * sc)}" fill="#c9d9e0" stroke="{GLASS_LINE}" stroke-width="0.6" stroke-opacity=".6"/>'
    else:
        g += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(d["rim"] / 2 * sc)}" fill="url(#glassTop)" stroke="{GLASS_LINE}" stroke-width="1.1"/>'
        g += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(d["foot"] / 2 * sc)}" fill="none" stroke="{GLASS_LINE}" stroke-width="0.8" stroke-opacity=".55"/>'
    g += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(d["rim"] / 2 * sc)}" fill="none" stroke="{GLASS_LINE}" stroke-width="1.0"/>'
    rr = d['rim'] / 2 * sc * 0.7
    g += f'<path d="M{f(cx - rr * 0.7)},{f(cy - rr * 0.7)} A{f(rr)},{f(rr)} 0 0 1 {f(cx + rr * 0.2)},{f(cy - rr)}" fill="none" stroke="#ffffff" stroke-width="{f(max(1.2, 0.25 * sc))}" stroke-linecap="round" opacity=".9"/>'
    return g

DEFS2 = DEFS.replace('</defs>', '<radialGradient id="glassTop" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f6fafb" stop-opacity=".75"/><stop offset="1" stop-color="#c7d9e1" stop-opacity=".7"/></radialGradient></defs>')

# ---------------------------------------------------------------- servetten (enkelt vikt, på tallriken)
def napkin(cx, cy, sc, w=11, h=17):
    """enkelt vikt servett, ett avlångt paket på tallriken (vikningen är FLAGGAD)"""
    hw, hh = w / 2 * sc, h / 2 * sc
    return (f'<rect x="{f(cx - hw + 0.3 * sc)}" y="{f(cy - hh + 0.4 * sc)}" width="{f(2 * hw)}" height="{f(2 * hh)}" rx="2" fill="#000" opacity=".08"/>'
            f'<rect x="{f(cx - hw)}" y="{f(cy - hh)}" width="{f(2 * hw)}" height="{f(2 * hh)}" rx="2" fill="#ffffff" stroke="#d8d0c2" stroke-width="1"/>'
            f'<line x1="{f(cx - hw)}" y1="{f(cy - hh / 3)}" x2="{f(cx + hw)}" y2="{f(cy - hh / 3)}" stroke="#e4ddd0" stroke-width="1.2"/>'
            f'<line x1="{f(cx - hw)}" y1="{f(cy + hh / 3)}" x2="{f(cx + hw)}" y2="{f(cy + hh / 3)}" stroke="#e4ddd0" stroke-width="1.2"/>'
            f'<line x1="{f(cx + hw - 1.2 * sc)}" y1="{f(cy - hh)}" x2="{f(cx + hw - 1.2 * sc)}" y2="{f(cy + hh)}" stroke="#ebe5da" stroke-width="1"/>')

# ---------------------------------------------------------------- kuvertet
MENUS = {
    'tva':       dict(left=['middagsgaffel'], right=['middagskniv'], dessert=True, glasses=['vattenglas', 'rott-bordeaux']),
    'tre-fisk':  dict(left=['middagsgaffel', 'fiskgaffel'], right=['middagskniv', 'fiskkniv'], dessert=True, glasses=['vattenglas', 'rott-bordeaux', 'vitt-vin']),
    'tre-soppa': dict(left=['middagsgaffel'], right=['middagskniv', 'soppsked'], dessert=True, glasses=['vattenglas', 'rott-bordeaux', 'starkvin']),
    'fyra':      dict(left=['middagsgaffel', 'fiskgaffel'], right=['middagskniv', 'fiskkniv', 'soppsked'], dessert=True, glasses=['vattenglas', 'dessertvin', 'rott-bordeaux', 'vitt-vin', 'starkvin']),
}
# glasen står i ordningen ovan: vattenglaset först (närmast tallriken), sist det glas som används först (ytterst)

def glass_positions(names, layout, knife_x, plate_top):
    """Glasens mitt i cm. Vattenglaset först (närmast tallriken), sist det glas som används först (ytterst)."""
    dims = [glass_top_dims(n)['outer'] for n in names]
    pos = []
    if layout == 'diagonal':  # i en rak linje snett nedåt höger, slutar ovanför de yttre besticken
        rel = [(0.0, 0.0)]
        for i in range(1, len(dims)):
            step = (dims[i - 1] + dims[i]) / 2 + 0.8
            rel.append((rel[-1][0] + step * 0.62, rel[-1][1] - step * 0.78))
        y_start = 25.8 + dims[-1] / 2 - rel[-1][1]
        x_start = knife_x - (7.0 if len(dims) > 3 else 2.0)
        pos = [(x_start + dx, y_start + dy) for dx, dy in rel]
    elif layout == 'rad':  # i en rad parallellt med bordskanten, ovanför tallriken och knivarna
        x = -1.0; y = plate_top + 12.0
        for i, d in enumerate(dims):
            if i: x += (dims[i - 1] + d) / 2 + 0.8
            pos.append((x, y))
    elif layout == 'block':  # tätt grupperade i två rader
        cols = math.ceil(len(names) / 2); cw = max(dims) + 0.6
        for i, d in enumerate(dims):
            r, c = divmod(i, cols)
            pos.append((knife_x - 4.0 + c * cw + r * cw / 2, plate_top + 13.5 - r * cw * 0.86))
    elif layout == 'spritt':  # ogrupperat: utan ordning
        offs = [(0, 0), (11.0, 4.0), (6.5, -5.0), (17.0, -5.5), (-8.5, 3.5)]
        for i in range(len(dims)): pos.append((knife_x - 4.0 + offs[i][0], plate_top + 9.0 + offs[i][1]))
    return pos

def cover_svg(X, Y, sc, menu, ox=0.0, glasses_layout='diagonal', water='vattenglas', edge_gap=EDGE_GAP, plate_y=PLATE_Y,
              gap=GAP, swap_right=False, swap_left=False, wrong_side=False, edge_out=False, soup_left=False, uneven=False, napkin_on=True, bread=True):
    """Ett kuvert med tallrikens mitt vid x = ox (cm). X, Y omvandlar cm till px."""
    m = MENUS[menu]
    left = list(m['left']); right = list(m['right'])
    if swap_right and len(right) > 1: right[0], right[1] = right[1], right[0]
    if swap_left and len(left) > 1: left[0], left[1] = left[1], left[0]
    if soup_left and 'soppsked' in right: right.remove('soppsked'); left.append('soppsked')
    if wrong_side: left, right = right, left
    w = 2.6
    def sx(side, slot): return ox + side * (PLATE_D / 2 + gap + w / 2 + (slot - 1) * (w + gap))
    s = ''
    py = plate_y
    s += plate(X(ox), Y(py), PLATE_D, sc)
    if napkin_on: s += napkin(X(ox), Y(py), sc)
    for i, n in enumerate(left):
        eg = edge_gap + (4.0 if uneven and i == 0 else 0)
        mir = n.endswith('kniv') and not edge_out  # en kniv på vänster sida: eggen mot tallriken
        s += steel_svg(cut_pts(CUT[n]), X(sx(-1, i + 1)), Y(eg), 0, sc, mirror=mir)
    for i, n in enumerate(right):
        eg = edge_gap + (3.0 if uneven and i == 1 else 0)
        mir = edge_out and n.endswith('kniv')
        s += steel_svg(cut_pts(CUT[n]), X(sx(1, i + 1)), Y(eg), 0, sc, mirror=mir)
    if m['dessert']:
        yy = py + PLATE_D / 2 + 2.0
        s += steel_svg(cut_pts(CUT['dessertgaffel']), X(ox - CUT['dessertgaffel']['L'] / 2), Y(yy), 90, sc)
        s += steel_svg(cut_pts(CUT['dessertsked']), X(ox + CUT['dessertsked']['L'] / 2), Y(py + PLATE_D / 2 + 5.4), -90, sc)
    if bread:
        cx, cy = sx(-1, 1) - 3.5, py + PLATE_D / 2 + 2.5 + max(0.0, edge_gap - EDGE_GAP) + (3.0 if wrong_side else 0.0)
        s += plate(X(cx), Y(cy), ASSIETT_D, sc, rim=0.68)
        s += steel_svg(cut_pts(CUT['smorkniv']), X(cx + 3.6), Y(cy - CUT['smorkniv']['L'] / 2), 0, sc)
    names = [water if g == 'vattenglas' else g for g in m['glasses']]
    knife_x = sx(1, 1)
    if False:  # glasen följer knivarna till vänster, spegelvänt
        ps = glass_positions(names, glasses_layout, -knife_x, py + PLATE_D / 2); ps = [(2 * ox - x, y) for x, y in ps]
    else:
        ps = glass_positions(names, glasses_layout, knife_x, py + PLATE_D / 2)
    for (gx, gy), n in zip(ps, names):
        s += glass_top(n, X(gx), Y(gy), sc)
    return s

def frame(Wcm, Hcm, sc, y0=-3.0, x0=None, cloth=CLOTH, edge=True):
    x0 = -Wcm / 2 if x0 is None else x0
    W, H = Wcm * sc, Hcm * sc
    X = lambda x: (x - x0) * sc
    Y = lambda y: (Hcm + y0 - y) * sc
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}" height="{f(H)}">{DEFS2}<rect width="{f(W)}" height="{f(H)}" fill="{cloth}"/>'
    if edge: s += f'<rect x="0" y="{f(Y(0))}" width="{f(W)}" height="{f(H - Y(0))}" fill="{EDGE}"/><line x1="0" y1="{f(Y(0))}" x2="{f(W)}" y2="{f(Y(0))}" stroke="#bfb3a0" stroke-width="1.5"/>'
    return s, X, Y

SC_E = 10.0  # px per cm i kuvertbilderna (E1, E2, E4)
def scene_cover(menu, **kw):
    s, X, Y = frame(80, 64, SC_E, x0=-40)
    return s + cover_svg(X, Y, SC_E, menu, **kw) + '</svg>'

SC_E3 = 7.0
def scene_two(center_dist=60, **kw):
    Wcm = 80 + center_dist
    s, X, Y = frame(Wcm, 64, SC_E3, x0=-40)
    s += cover_svg(X, Y, SC_E3, 'tre-fisk', ox=0, **kw)
    s += cover_svg(X, Y, SC_E3, 'tre-fisk', ox=center_dist, **kw)
    return s + '</svg>'

# ---------------------------------------------------------------- hela bord (rakt ovanifrån)
def chair(cx, cy, rot, sc):
    w, d = 44 * sc, 44 * sc
    return (f'<g transform="translate({f(cx)} {f(cy)}) rotate({f(rot)})">'
            f'<rect x="{f(-w / 2 + 3)}" y="{f(-d / 2 + 4)}" width="{f(w)}" height="{f(d)}" rx="{f(4 * sc)}" fill="#000" opacity=".12"/>'
            f'<rect x="{f(-w / 2)}" y="{f(-d / 2)}" width="{f(w)}" height="{f(d)}" rx="{f(4 * sc)}" fill="#8a5a36"/>'
            f'<rect x="{f(-w / 2)}" y="{f(d / 2 - 7 * sc)}" width="{f(w)}" height="{f(7 * sc)}" rx="{f(2 * sc)}" fill="#6e4528"/></g>')

def scene_table(n):
    sc = 2.2 if n == 8 else 3.4
    if n == 4: tw, td, seats = 160, 100, [(-40, 'S'), (40, 'S'), (-40, 'N'), (40, 'N')]
    else: tw, td, seats = 330, 100, [(-80, 'S'), (0, 'S'), (80, 'S'), (-80, 'N'), (0, 'N'), (80, 'N'), (0, 'W'), (0, 'E')]
    Wcm, Hcm = tw + 140, td + 140
    W, H = Wcm * sc, Hcm * sc
    cx0, cy0 = W / 2, H / 2
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}" height="{f(H)}">{DEFS2}<rect width="{f(W)}" height="{f(H)}" fill="{FLOOR}"/>'
    for pos, side in seats:  # stolarna först, under bordsskivan
        if side == 'S': s += chair(cx0 + pos * sc, cy0 + (td / 2 + 18) * sc, 0, sc)
        if side == 'N': s += chair(cx0 + pos * sc, cy0 - (td / 2 + 18) * sc, 180, sc)
        if side == 'W': s += chair(cx0 - (tw / 2 + 18) * sc, cy0, 90, sc)
        if side == 'E': s += chair(cx0 + (tw / 2 + 18) * sc, cy0, -90, sc)
    s += f'<rect x="{f(cx0 - tw / 2 * sc + 4)}" y="{f(cy0 - td / 2 * sc + 5)}" width="{f(tw * sc)}" height="{f(td * sc)}" fill="#000" opacity=".15"/>'
    s += f'<rect x="{f(cx0 - tw / 2 * sc)}" y="{f(cy0 - td / 2 * sc)}" width="{f(tw * sc)}" height="{f(td * sc)}" fill="{CLOTH}" stroke="#d9d2c4" stroke-width="1.2"/>'
    # mitten: en ljusstake och en liten vas, salt och peppar
    for dx in ([-40, 40] if n == 8 else [0]):
        s += f'<circle cx="{f(cx0 + dx * sc)}" cy="{f(cy0)}" r="{f(5 * sc)}" fill="#d7a24c" stroke="#a87a2c" stroke-width="1"/><circle cx="{f(cx0 + dx * sc)}" cy="{f(cy0)}" r="{f(1.2 * sc)}" fill="#f6f1e6"/>'
    s += f'<circle cx="{f(cx0 + (12 if n == 4 else 0) * sc)}" cy="{f(cy0 + (0 if n == 4 else 0) * sc)}" r="{f(4.5 * sc)}" fill="#e9e4dc" stroke="#c9c1b2" stroke-width="1"/><circle cx="{f(cx0 + (12 if n == 4 else 0) * sc)}" cy="{f(cy0)}" r="{f(2.6 * sc)}" fill="#7f9a5c"/>'
    for pos, side in seats:
        # kuvertet ritas i ett eget koordinatsystem med bordskanten nedåt, och vrids in mot bordet
        if side == 'S': tx, ty, rot = cx0 + pos * sc, cy0 + td / 2 * sc, 0
        if side == 'N': tx, ty, rot = cx0 + pos * sc, cy0 - td / 2 * sc, 180
        if side == 'W': tx, ty, rot = cx0 - tw / 2 * sc, cy0, 90
        if side == 'E': tx, ty, rot = cx0 + tw / 2 * sc, cy0, -90
        X = lambda x: x * sc
        Y = lambda y: -y * sc
        s += f'<g transform="translate({f(tx)} {f(ty)}) rotate({f(rot)})">' + cover_svg(X, Y, sc, 'tre-fisk') + '</g>'
    return s + '</svg>'

# ---------------------------------------------------------------- del F: serveringssätt (rakt ovanifrån)
WAITER = dict(shirt='#f4f1ea', vest='#2b2622', apron='#2b2622', skin='#e3b08a', hair='#4a2f1d')
GUEST = dict(top='#3f6e8c', skin='#c98a5e', hair='#1f1814')
GUEST2 = dict(top='#c96b4a', skin='#f1c7a5', hair='#d9b46a')

def local(x, y, rot, lx, ly, sc):
    """punkt (lx, ly) i cm i personens egna koordinater (framåt = -y) till bildens px"""
    r = math.radians(rot)
    return x + (lx * math.cos(r) - ly * math.sin(r)) * sc, y + (lx * math.sin(r) + ly * math.cos(r)) * sc

def person_top(x, y, rot, sc, kind, colors, arms=(None, None)):
    """Ovanifrån. rot = riktningen personen tittar (0 = uppåt i bilden). arms = vinkel för vänster och höger arm
    i grader från rakt fram (positiv = åt personens höger), None = armen längs sidan. Mått i cm."""
    k = sc
    sleeve = colors.get('shirt', colors.get('top'))
    g = f'<g transform="translate({f(x)} {f(y)}) rotate({f(rot)})">'
    g += f'<ellipse cx="{f(0.6 * k)}" cy="{f(1.2 * k)}" rx="{f(25 * k)}" ry="{f(15 * k)}" fill="#000" opacity=".14"/>'
    for side, ang in ((-1, arms[0]), (1, arms[1])):
        sx = side * 19 * k
        if ang is None:
            g += f'<ellipse cx="{f(sx + side * 2 * k)}" cy="{f(-2 * k)}" rx="{f(4.6 * k)}" ry="{f(9 * k)}" fill="{sleeve}"/><circle cx="{f(sx + side * 2 * k)}" cy="{f(-10 * k)}" r="{f(3.8 * k)}" fill="{colors["skin"]}"/>'
        else:
            g += (f'<g transform="translate({f(sx)} 0) rotate({f(ang)})"><rect x="{f(-4.4 * k)}" y="{f(-36 * k)}" width="{f(8.8 * k)}" height="{f(38 * k)}" rx="{f(4.4 * k)}" fill="{sleeve}"/>'
                  f'<circle cx="0" cy="{f(-37 * k)}" r="{f(4 * k)}" fill="{colors["skin"]}"/></g>')
    g += f'<ellipse cx="0" cy="0" rx="{f(22 * k)}" ry="{f(11.5 * k)}" fill="{sleeve}"/>'
    if kind == 'waiter':
        g += f'<ellipse cx="0" cy="{f(0.5 * k)}" rx="{f(16 * k)}" ry="{f(10 * k)}" fill="{colors["vest"]}"/><path d="M{f(-4 * k)},{f(-9.5 * k)} L0,{f(-3 * k)} L{f(4 * k)},{f(-9.5 * k)} Z" fill="{colors["shirt"]}"/>'
    g += f'<ellipse cx="0" cy="{f(-1.5 * k)}" rx="{f(8.6 * k)}" ry="{f(9.6 * k)}" fill="{colors["skin"]}"/><ellipse cx="0" cy="{f(0.4 * k)}" rx="{f(8.2 * k)}" ry="{f(8.4 * k)}" fill="{colors["hair"]}"/>'
    return g + '</g>'

def hand(x, y, rot, sc, side, ang):
    """var handen hamnar för en arm med vinkeln ang"""
    a = math.radians(ang)
    return local(x, y, rot, side * 19 + 37 * math.sin(a), -37 * math.cos(a), sc)

def platter(cx, cy, sc, rot=0, w=42, d=28, food=True, plated=False):
    g = f'<g transform="translate({f(cx)} {f(cy)}) rotate({f(rot)})">'
    g += f'<ellipse cx="{f(1.5)}" cy="{f(2)}" rx="{f(w / 2 * sc)}" ry="{f(d / 2 * sc)}" fill="#000" opacity=".13"/>'
    g += f'<ellipse cx="0" cy="0" rx="{f(w / 2 * sc)}" ry="{f(d / 2 * sc)}" fill="#e9ecef" stroke="#a9b1b8" stroke-width="1.2"/>'
    g += f'<ellipse cx="0" cy="0" rx="{f(w / 2 * sc * 0.82)}" ry="{f(d / 2 * sc * 0.8)}" fill="#f6f7f8"/>'
    if food:
        for i in range(5): g += f'<ellipse cx="{f((-12 + i * 5) * sc)}" cy="{f(-2 * sc)}" rx="{f(3.2 * sc)}" ry="{f(6 * sc)}" fill="#9b5a3a" stroke="#7a4128" stroke-width="0.6"/>'
        for i in range(4): g += f'<circle cx="{f((-8 + i * 5.5) * sc)}" cy="{f(7 * sc)}" r="{f(2.4 * sc)}" fill="#e7cf8a" stroke="#c9ad62" stroke-width="0.6"/>'
        g += f'<circle cx="{f(13 * sc)}" cy="{f(5 * sc)}" r="{f(2.6 * sc)}" fill="#5e8a4a"/><circle cx="{f(-14 * sc)}" cy="{f(6 * sc)}" r="{f(2.3 * sc)}" fill="#5e8a4a"/>'
    g += '</g>'
    return g

def food_on_plate(cx, cy, sc):
    return (f'<ellipse cx="{f(cx - 2 * sc)}" cy="{f(cy - 1.5 * sc)}" rx="{f(3.2 * sc)}" ry="{f(5.5 * sc)}" fill="#9b5a3a" stroke="#7a4128" stroke-width="0.6"/>'
            f'<ellipse cx="{f(cx + 2.4 * sc)}" cy="{f(cy - 1.5 * sc)}" rx="{f(3.2 * sc)}" ry="{f(5.5 * sc)}" fill="#9b5a3a" stroke="#7a4128" stroke-width="0.6"/>'
            f'<circle cx="{f(cx - 2 * sc)}" cy="{f(cy + 5 * sc)}" r="{f(2.3 * sc)}" fill="#e7cf8a"/><circle cx="{f(cx + 3 * sc)}" cy="{f(cy + 5 * sc)}" r="{f(2.3 * sc)}" fill="#e7cf8a"/><circle cx="{f(cx + 6 * sc)}" cy="{f(cy + 1 * sc)}" r="{f(2.2 * sc)}" fill="#5e8a4a"/>')

def serving_tools(x, y, rot, sc):
    """serveringssked och serveringsgaffel, enkla, ovanifrån (cm-mått från del A:s former)"""
    sp = d20.spoon(24, 6.5, 4.4); fk = d20.fork(24, 2.8, 3, 4.0, 6.5)
    return steel_svg(sp, x - 1.2 * sc, y, rot, sc) + steel_svg(fk, x + 1.6 * sc, y, rot, sc)

SC_F = 3.6
def scene_service(style, step):
    """Bord för två (80 × 80 cm) rakt ovanifrån. Gästen som serveras sitter nedtill och tittar uppåt:
    gästens vänstra sida är bildens vänstra sida."""
    sc = SC_F; Wcm, Hcm = 250, 220
    W, H = Wcm * sc, Hcm * sc
    tx, ty = 115 * sc, 95 * sc
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}" height="{f(H)}">{DEFS2}<rect width="{f(W)}" height="{f(H)}" fill="{FLOOR}"/>'
    stx, sty = tx + 100 * sc, ty + 40 * sc   # sidobordet (bara rysk servering)
    if style == 'rysk':
        s += f'<rect x="{f(stx - 30 * sc + 3)}" y="{f(sty - 22 * sc + 4)}" width="{f(60 * sc)}" height="{f(44 * sc)}" fill="#000" opacity=".14"/><rect x="{f(stx - 30 * sc)}" y="{f(sty - 22 * sc)}" width="{f(60 * sc)}" height="{f(44 * sc)}" fill="{CLOTH}" stroke="#d9d2c4" stroke-width="1.2"/>'
    s += chair(tx, ty + 56 * sc, 0, sc) + chair(tx, ty - 56 * sc, 180, sc)
    s += f'<rect x="{f(tx - 40 * sc + 4)}" y="{f(ty - 40 * sc + 5)}" width="{f(80 * sc)}" height="{f(80 * sc)}" fill="#000" opacity=".15"/><rect x="{f(tx - 40 * sc)}" y="{f(ty - 40 * sc)}" width="{f(80 * sc)}" height="{f(80 * sc)}" fill="{CLOTH}" stroke="#d9d2c4" stroke-width="1.2"/>'
    gx, gy = tx, ty + 24 * sc; ox, oy = tx, ty - 24 * sc
    for (px_, py_, rot) in [(gx, gy, 0), (ox, oy, 180)]:
        s += plate(px_, py_, PLATE_D, sc)
        s += f'<g transform="translate({f(px_)} {f(py_)}) rotate({f(rot)})">' + steel_svg(cut_pts(CUT['middagsgaffel']), -17 * sc, 15 * sc, 0, sc) + steel_svg(cut_pts(CUT['middagskniv']), 17 * sc, 15 * sc, 0, sc) + '</g>'
    guest_arms = (None, None); opp_arms = (None, None); food_g = food_o = False
    top = ''
    def waiter(x, y, rot, arms): return person_top(x, y, rot, sc, 'waiter', WAITER, arms)
    if style in ('fransk', 'engelsk'):
        if step == 1:  # servitören kommer med fatet på vänster hand, till gästens vänstra sida
            wx, wy, wr = tx - 80 * sc, ty + 92 * sc, 35
            top += waiter(wx, wy, wr, (-10, None)); hx, hy = hand(wx, wy, wr, sc, -1, -10); top += platter(hx, hy, sc, rot=wr)
        elif step == 2:
            wx, wy, wr = tx - 52 * sc, ty + 50 * sc, 60
            if style == 'fransk':  # fatet hålls lågt vid gästens vänstra sida; gästen lägger upp själv
                top += waiter(wx, wy, wr, (-25, None)); hx, hy = hand(wx, wy, wr, sc, -1, -25)
                top += platter(hx, hy, sc, rot=wr)
                guest_arms = (-35, -50)
                gh = hand(gx, ty + 54 * sc, 0, sc, 1, -50); top += serving_tools(gh[0], gh[1] + 4 * sc, -40, sc)
            else:  # servitören lägger upp med serveringssked och -gaffel i höger hand
                wx, wy, wr = tx - 45 * sc, ty + 40 * sc, 70
                top += waiter(wx, wy, wr, (-30, -10)); hx, hy = hand(wx, wy, wr, sc, -1, -30)
                top += platter(hx, hy, sc, rot=wr)
                rh = hand(wx, wy, wr, sc, 1, -10); top += serving_tools(rh[0], rh[1], -15, sc)
        else:  # gästen har fått maten; servitören går vidare till nästa gäst, också från vänster
            food_g = True
            wx, wy, wr = tx + 78 * sc, ty - 58 * sc, 215
            top += waiter(wx, wy, wr, (-10, None)); hx, hy = hand(wx, wy, wr, sc, -1, -10); top += platter(hx, hy, sc, rot=wr)
    elif style == 'tysk':
        if step == 1:  # servitören ställer fatet på bordet
            wx, wy, wr = tx + 78 * sc, ty, -90
            top += waiter(wx, wy, wr, (8, -8)); hx, hy = local(wx, wy, wr, 0, -40, sc); top += platter(hx, hy, sc, rot=90)
        else:
            top += platter(tx + 20 * sc, ty, sc, rot=90, w=38, d=26)
            if step == 2:  # gästen lägger upp själv
                guest_arms = (None, -20); gh = hand(gx, ty + 54 * sc, 0, sc, 1, -20); top += serving_tools(gh[0], gh[1] + 2 * sc, 0, sc)
            else:  # gästen har lagt upp; nu lägger gästen mittemot upp
                food_g = True; opp_arms = (-20, None); oh = hand(ox, ty - 54 * sc, 180, sc, -1, -20); top += serving_tools(oh[0], oh[1] - 2 * sc, 180, sc)
    elif style == 'rysk':
        if step == 1:  # maten visas för gästen från vänster
            wx, wy, wr = tx - 52 * sc, ty + 50 * sc, 60
            top += waiter(wx, wy, wr, (-25, None)); hx, hy = hand(wx, wy, wr, sc, -1, -25); top += platter(hx, hy, sc, rot=wr)
        elif step == 2:  # servitören lägger upp på tallriken vid sidobordet
            top += platter(stx - 12 * sc, sty, sc, rot=90, w=34, d=24) + plate(stx + 14 * sc, sty, PLATE_D, sc) + food_on_plate(stx + 14 * sc, sty, sc)
            wx, wy, wr = stx, sty + 42 * sc, 0
            top += waiter(wx, wy, wr, (-15, 10)); rh = hand(wx, wy, wr, sc, 1, 10); top += serving_tools(rh[0], rh[1], 0, sc)
        else:  # tallriken ställs in från gästens högra sida
            food_g = True
            top += platter(stx - 12 * sc, sty, sc, rot=90, w=34, d=24)
            wx, wy, wr = tx + 48 * sc, ty + 52 * sc, -55
            top += waiter(wx, wy, wr, (None, -30))
    s += person_top(gx, ty + 54 * sc, 0, sc, 'guest', GUEST, guest_arms)
    s += person_top(ox, ty - 54 * sc, 180, sc, 'guest', GUEST2, opp_arms)
    if food_g: s += food_on_plate(gx, gy, sc)
    if food_o: s += food_on_plate(ox, oy, sc)
    return s + top + '</svg>'

# ---------------------------------------------------------------- listan över bilder
E_LIST = [
    ('E1-01', 'kuvert-tvaratters', lambda: scene_cover('tva')),
    ('E1-02', 'kuvert-treratters-med-fisk', lambda: scene_cover('tre-fisk')),
    ('E1-03', 'kuvert-treratters-med-soppa', lambda: scene_cover('tre-soppa')),
    ('E1-04', 'kuvert-fyrratters-med-fisk-och-soppa', lambda: scene_cover('fyra')),
    ('E1-05', 'kuvert-fyrratters-finare-vattenglas-pa-fot', lambda: scene_cover('fyra', water='vattenglas-pa-fot')),
    ('E2-01', 'glas-i-rad', lambda: scene_cover('fyra', glasses_layout='rad')),
    ('E2-02', 'glas-i-diagonal', lambda: scene_cover('fyra', glasses_layout='diagonal')),
    ('E2-03', 'glas-i-block', lambda: scene_cover('fyra', glasses_layout='block')),
    ('E2-04', 'glas-ogrupperat', lambda: scene_cover('fyra', glasses_layout='spritt')),
    ('E3-01', 'avstand-korrekt', lambda: scene_two(60)),
    ('E3-02', 'avstand-besticken-for-langt-fran-kanten', lambda: scene_two(60, edge_gap=7.0)),
    ('E3-03', 'avstand-besticken-ojamnt-fran-kanten', lambda: scene_two(60, uneven=True)),
    ('E3-04', 'avstand-kuverten-for-tatt', lambda: scene_two(44)),
    ('E3-05', 'avstand-kuvertet-for-brett', lambda: scene_two(76, gap=4.0)),
    ('E3-06', 'avstand-tallriken-for-langt-in', lambda: scene_two(60, plate_y=9.0 + PLATE_D / 2)),
    ('E4-01', 'ordning-korrekt', lambda: scene_cover('fyra')),
    ('E4-02', 'ordning-fel-knivarna', lambda: scene_cover('fyra', swap_right=True)),
    ('E4-03', 'ordning-fel-gafflarna', lambda: scene_cover('fyra', swap_left=True)),
    ('E4-04', 'ordning-fel-sida', lambda: scene_cover('fyra', wrong_side=True)),
    ('E4-05', 'ordning-kniveggen-utat', lambda: scene_cover('fyra', edge_out=True)),
    ('E4-06', 'ordning-soppskeden-till-vanster', lambda: scene_cover('fyra', soup_left=True)),
    ('E5-01', 'bord-for-fyra', lambda: scene_table(4)),
    ('E5-02', 'bord-for-atta', lambda: scene_table(8)),
]
F_LIST = []
for i, st in enumerate(['fransk', 'engelsk', 'tysk', 'rysk'], 1):
    for k in (1, 2, 3):
        F_LIST.append((f'F{i}-{k}', f'{st}-servering-steg-{k}', (lambda st=st, k=k: scene_service(st, k))))

def main():
    for sub in ['del-E-kuvert/svg', 'del-F-servering/svg']: os.makedirs(os.path.join(OUT, sub), exist_ok=True)
    for code, name, fn in E_LIST: open(os.path.join(OUT, 'del-E-kuvert/svg', f'{code}-{name}.svg'), 'w').write(fn())
    for code, name, fn in F_LIST: open(os.path.join(OUT, 'del-F-servering/svg', f'{code}-{name}.svg'), 'w').write(fn())
    # D12: vattenglaset på fot från sidan, som tillägg till del D
    os.makedirs(os.path.join(OUT, 'del-D-glas/svg'), exist_ok=True)
    open(os.path.join(OUT, 'del-D-glas/svg', 'D12-vattenglas-pa-fot.svg'), 'w').write(d20.scene_D('vattenglas-pa-fot'))
    print(len(E_LIST), 'E,', len(F_LIST), 'F')

if __name__ == '__main__':
    main()

# ---------------------------------------------------------------- kontrollbilderna
from d20 import header, FONT
import re as _re
def embed(svg, x, y, w, h):
    inner = _re.sub(r'^<svg [^>]*?viewBox="([^"]+)"[^>]*>', lambda m: f'<svg x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" viewBox="{m.group(1)}">', svg, count=1)
    return inner

def grid(items, x0, y0, W, cols, cell_h, label_h=16, pad=8):
    cw = (W - pad * (cols - 1)) / cols
    s = ''
    for i, (lab, svg) in enumerate(items):
        r, c = divmod(i, cols)
        x = x0 + c * (cw + pad); y = y0 + r * (cell_h + label_h + pad)
        s += f'<rect x="{f(x)}" y="{f(y)}" width="{f(cw)}" height="{f(cell_h)}" fill="#e4dccd"/>'
        s += embed(svg, x, y, cw, cell_h)
        s += f'<text x="{f(x + 2)}" y="{f(y + cell_h + label_h - 4)}" {FONT} font-size="11" font-weight="700" fill="#5a4535">{lab}</text>'
    return s

def control_E(W, H, port):
    hh = 92 if port else 70
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="{BG}"/>'
    s += header(W, 'D20 · DEL E · KUVERT OCH UPPDUKNING', 'Rakt ovanifrån. Skala: middagstallriken 27 cm.' if port else 'Rakt ovanifrån. Skala: middagstallriken 27 cm. Numren hör till LEVERANSNOT.', hh)
    if port: s += f'<text x="20" y="{hh * 0.92:.0f}" {FONT} font-size="12" fill="#e2cfae">Numren hör till LEVERANSNOT.</text>'
    items = [(c, fn()) for c, n, fn in E_LIST]
    if port: s += grid(items, 14, hh + 10, W - 28, 3, 70, 14, 5)
    else: s += grid(items, 20, hh + 14, W - 40, 6, 116, 16, 8)
    return s + '</svg>'

def control_F(W, H, port):
    hh = 92 if port else 70
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="{BG}"/>'
    s += header(W, 'D20 · DEL F · SERVERINGSSÄTT', 'Ovanifrån, tre steg per sätt. Gästen nedtill.' if port else 'Ovanifrån, tre steg per sätt. Gästen som serveras sitter nedtill. Alla beskrivningar är FLAGGADE.', hh)
    if port: s += f'<text x="20" y="{hh * 0.92:.0f}" {FONT} font-size="12" fill="#e2cfae">Alla beskrivningar är FLAGGADE.</text>'
    names = ['Fransk', 'Engelsk', 'Tysk', 'Rysk']
    items = [(f'{c} · {names[int(c[1]) - 1]} {c[-1]}', fn()) for c, n, fn in F_LIST]
    if port: s += grid(items, 14, hh + 12, W - 28, 3, 106, 14, 6)
    else: s += grid(items, 20, hh + 24, W - 40, 6, 210, 18, 26)
    return s + '</svg>'

def write_controls():
    d = os.path.join(OUT, 'kontrollbilder'); os.makedirs(d, exist_ok=True)
    for tag, fn in [('del-E-kuvert', control_E), ('del-F-servering', control_F)]:
        open(os.path.join(d, f'{tag}-1200x650.svg'), 'w').write(fn(1200, 650, False))
        open(os.path.join(d, f'{tag}-390x844.svg'), 'w').write(fn(390, 844, True))

if __name__ == '__main__':
    write_controls()
