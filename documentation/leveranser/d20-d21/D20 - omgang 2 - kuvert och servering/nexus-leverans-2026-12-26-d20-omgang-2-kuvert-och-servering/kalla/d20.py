"""D20 – Bordet och serveringen. Omgång 1: del A (bestick) och del D (glas).
Allt ritas i centimeter och skalas lika i alla bilder av samma del:
del A 12 px/cm (middagstallriken 27 cm syns i varje bild), del D 12 px/cm (flaskan 30 cm syns i varje bild).
Ingen text i föremålsbilderna. Inga mönster eller märken från verkliga tillverkare."""
import math, os, json, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/d20/out'
PX = 12.0  # px per cm i föremålsbilderna

BG = '#efe9df'        # neutral duk
EDGE = '#d6ccbb'      # bordskanten
STEEL_L, STEEL_D, STEEL_LINE = '#f1f3f5', '#bfc6cd', '#78818a'
PORC, PORC_RIM, PORC_LINE = '#fbf9f4', '#e7e1d5', '#cfc7b8'
GLASS_FILL, GLASS_LINE = '#dbe8ee', '#6c8592'

def f(n): return f'{n:.2f}'.rstrip('0').rstrip('.')

# ---------------------------------------------------------------- bestick (ritas lodrätt: handtaget nedåt, y uppåt, x=0 i mitten)
def smooth(pts):
    """Catmull–Rom genom punkterna, tillbaka som tät punktlista."""
    out = []
    for i in range(len(pts) - 1):
        p0 = pts[max(i - 1, 0)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[min(i + 2, len(pts) - 1)]
        for k in range(8):
            t = k / 8
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(2)))
    out.append(pts[-1])
    return out

def handle_profile(L_handle, w_end, w_neck):
    # (y, halvbredd) från handtagets ände till halsen; änden rundad
    return [(0.0, w_end * 0.55), (0.25, w_end * 0.92), (0.8, w_end), (L_handle * 0.45, w_end * 0.86), (L_handle, w_neck)]

def outline_sym(profile):
    left = [(-r, y) for y, r in profile]
    right = [(r, y) for y, r in reversed(profile)]
    return left, right

def fork(L, head_w, n_tines, tine_len, head_len, handle_frac=0.58, w_end=1.1, notch=False):
    hl = L * handle_frac
    prof = handle_profile(hl, w_end / 2 * 2, 0.32)
    neck_top = L - head_len
    prof = prof + [(hl + (neck_top - hl) * 0.55, 0.30), (neck_top, head_w / 2 * 0.55), (neck_top + head_len * 0.35, head_w / 2), (L - tine_len, head_w / 2)]
    body = smooth(prof)
    left = [(-r, y) for y, r in body]
    right = [(r, y) for y, r in reversed(body)]
    hw = head_w / 2; slot = 0.16 if not notch else 0.2
    tw = (head_w - (n_tines - 1) * slot) / n_tines
    ys = L - tine_len
    top = []
    for i in range(n_tines):
        x0 = -hw + i * (tw + slot); x1 = x0 + tw
        if i > 0: top += [(x0, ys + (0.35 if notch and i == n_tines // 2 else 0)), ]
        top += [(x0, L - tw * 0.5)] + [(x0 + tw / 2 - tw / 2 * math.cos(a), L - tw * 0.5 + tw * 0.5 * math.sin(a)) for a in [i2 * math.pi / 6 for i2 in range(1, 6)]] + [(x1, L - tw * 0.5)]
        if i < n_tines - 1: top += [(x1, ys + (0.35 if notch and i == n_tines // 2 - 1 else 0))]
    if notch:  # fiskgaffelns hack i den vänstra ytterpinnen
        hw2 = head_w / 2; yn = L - tine_len * 0.75
        k = max(i for i, p in enumerate(left) if p[1] <= yn) if any(p[1] <= yn for p in left) else len(left) - 1
        top = [(-hw2, yn - 0.25), (-hw2 + 0.42, yn), (-hw2, yn + 0.25)] + top
    pts = left + top + right
    return pts

def knife(L, blade_len, blade_w, w_end=1.15, tip='round', serrated=False, fish=False, butter=False):
    hl = L - blade_len
    prof = smooth(handle_profile(hl, w_end, 0.42))
    # handtaget
    left = [(-r, y) for y, r in prof]
    right = [(r, y) for y, r in reversed(prof)]
    # bladet: ryggen till höger (x = +), eggen till vänster mot tallriken
    b0 = hl + 0.5
    spine_x = 0.28
    blade_right = [(0.42, hl), (spine_x, b0)]
    if fish:
        # bred, asymmetrisk fiskkniv: ryggen sveper ut med en liten skåra nära spetsen
        spine = [(0.5, b0 + 1.2), (0.95, b0 + blade_len * 0.55), (0.9, L - 2.0), (0.55, L - 1.5), (0.75, L - 0.9), (0.3, L - 0.05)]
        edge = [(-0.2, L), (-1.05, L - 1.6), (-1.45, L - blade_len * 0.45), (-1.2, b0 + 1.2), (-0.55, b0 + 0.3)]
    elif butter:
        spine = [(0.35, b0 + 0.8), (0.55, L - 2.0), (0.4, L - 0.4), (0.0, L)]
        edge = [(-0.6, L - 0.5), (-1.25, L - 2.2), (-1.2, b0 + 1.6), (-0.55, b0 + 0.3)]
    else:
        spine = [(spine_x, b0 + 1.0), (spine_x + 0.05, L - 2.5)]
        if tip == 'round':
            spine += [(0.2, L - 0.6), (-0.15, L)]
            edge_pts = [(-0.55, L - 0.6), (-blade_w + 0.28, L - 2.2), (-blade_w + 0.28, b0 + 2.2), (-0.65, b0 + 0.35)]
        else:  # spetsig (kniv med tandad egg)
            spine += [(spine_x, L - 1.2), (0.05, L)]
            edge_pts = [(-0.55, L - 1.8), (-blade_w + 0.28, L - 4.0), (-blade_w + 0.28, b0 + 2.0), (-0.65, b0 + 0.35)]
        edge = edge_pts
        if serrated:
            ser = []
            a, b = edge_pts[1], edge_pts[2]
            n = 34
            for i in range(n + 1):
                t = i / n
                x = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t
                ser.append((x - (0.12 if i % 2 else 0), y))
            edge = [edge_pts[0]] + ser + [edge_pts[3]]
    blade = blade_right + spine + edge + [(-0.42, hl)]
    pts = left[:-1] + [(-0.42, hl)] + blade[::-1][1:-1][::-1] if False else None
    # bygg hela konturen: vänster handtagssida upp, bladet runt, höger handtagssida ner
    contour = left + [(-0.42, hl)] + list(reversed(edge)) + list(reversed(spine)) + [(spine_x, b0), (0.42, hl)] + right
    return contour

def spoon(L, bowl_len, bowl_w, handle_frac=0.6, w_end=1.15, round_bowl=False):
    hl = L - bowl_len
    prof = smooth(handle_profile(hl - 0.3, w_end, 0.3) + [(hl, 0.28)])
    left = [(-r, y) for y, r in prof]
    right = [(r, y) for y, r in reversed(prof)]
    cy = hl + bowl_len / 2; ry = bowl_len / 2; rx = bowl_w / 2
    bowl = []
    for i in range(41):
        a = -math.pi / 2 - i * (2 * math.pi) / 40  # börjar nedtill vid halsen, går upp längs vänster sida
        x = rx * math.cos(a); y = cy + ry * math.sin(a)
        if not round_bowl and y < cy:  # päronform: smalare mot halsen
            x *= 0.72 + 0.28 * (y - (cy - ry)) / ry
        bowl.append((x, y))
    # hoppa över de bågpunkter som ligger innanför halsen
    bowl = [p for p in bowl if not (abs(p[0]) < 0.3 and p[1] < hl + 0.4)]
    return left + bowl + right

def steel_svg(pts, tx, ty, rot=0, scale=PX, dark_handle=False, mirror=False):
    """pts i cm (y uppåt). tx, ty i px för fästpunkten (handtagets ände). rot i grader (0 = lodrät, huvudet uppåt)."""
    d = 'M' + ' L'.join(f'{f(x * scale)},{f(-y * scale)}' for x, y in pts) + ' Z'
    g = f'<g transform="translate({f(tx)} {f(ty)}) rotate({f(rot)}){" scale(-1 1)" if mirror else ""}">'
    g += f'<path d="{d}" fill="#000" opacity=".13" transform="translate({f(0.22 * scale)} {f(0.28 * scale)})"/>'
    g += f'<path d="{d}" fill="url(#steel)" stroke="{STEEL_LINE}" stroke-width="1" stroke-linejoin="round"/>'
    # ljusreflex längs mitten
    ys = [p[1] for p in pts]
    g += f'<line x1="{f(-0.05 * scale)}" y1="{f(-(min(ys) + 1.2) * scale)}" x2="{f(-0.05 * scale)}" y2="{f(-(max(ys) * 0.55) * scale)}" stroke="#ffffff" stroke-width="{f(0.12 * scale)}" stroke-linecap="round" opacity=".7"/>'
    g += '</g>'
    return g

DEFS = f'''<defs><linearGradient id="steel" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="{STEEL_D}"/><stop offset=".45" stop-color="{STEEL_L}"/><stop offset="1" stop-color="#aeb6be"/></linearGradient>
<linearGradient id="glass" x1="0" x2="1"><stop offset="0" stop-color="#cfdfe6" stop-opacity=".75"/><stop offset=".35" stop-color="#f4f9fb" stop-opacity=".55"/><stop offset="1" stop-color="#bcd0d9" stop-opacity=".75"/></linearGradient>
<linearGradient id="bottle" x1="0" x2="1"><stop offset="0" stop-color="#2c4334"/><stop offset=".4" stop-color="#4f6e57"/><stop offset="1" stop-color="#243a2c"/></linearGradient></defs>'''

def plate(cx, cy, d_cm, scale=PX, rim=0.72):
    r = d_cm / 2 * scale
    return (f'<circle cx="{f(cx + 0.25 * scale)}" cy="{f(cy + 0.35 * scale)}" r="{f(r)}" fill="#000" opacity=".1"/>'
            f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="{PORC}" stroke="{PORC_LINE}" stroke-width="1.2"/>'
            f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r * rim)}" fill="none" stroke="{PORC_RIM}" stroke-width="{f(0.25 * scale)}"/>'
            f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r * rim - 0.15 * scale)}" fill="#f7f4ed"/>')

# ---------------------------------------------------------------- del A: besticken
# mått (cm): längd enligt briefen; där briefen inte anger längd är det vanligaste valt och FLAGGAT
CUT = {
    'fiskgaffel':     dict(kind='fork', L=19, head_w=2.8, n=4, tine=2.4, head=4.6, notch=True),
    'fiskkniv':       dict(kind='knife', L=21, blade=9.5, bw=2.3, fish=True),
    'middagsgaffel':  dict(kind='fork', L=20, head_w=2.5, n=4, tine=3.4, head=5.6),
    'middagskniv':    dict(kind='knife', L=23, blade=10.5, bw=1.9),
    'dessertgaffel':  dict(kind='fork', L=17, head_w=2.1, n=4, tine=2.9, head=4.8),
    'dessertsked':    dict(kind='spoon', L=17.5, bowl=5.4, bw=3.4),
    'tandad-kniv':    dict(kind='knife', L=23, blade=11, bw=1.9, tip='point', serrated=True),
    'smorkniv':       dict(kind='knife', L=16, blade=6.5, bw=2.2, butter=True, w_end=1.05),
    'soppsked':       dict(kind='spoon', L=18.5, bowl=5.4, bw=4.8, round=True),
    'kaffesked':      dict(kind='spoon', L=11.5, bowl=3.6, bw=2.4, w_end=0.85),
}
def cut_pts(spec):
    k = spec['kind']
    if k == 'fork': return fork(spec['L'], spec['head_w'], spec['n'], spec['tine'], spec['head'], notch=spec.get('notch', False), w_end=spec.get('w_end', 1.1))
    if k == 'knife': return knife(spec['L'], spec['blade'], spec['bw'], w_end=spec.get('w_end', 1.15), tip=spec.get('tip', 'round'), serrated=spec.get('serrated', False), fish=spec.get('fish', False), butter=spec.get('butter', False))
    return spoon(spec['L'], spec['bowl'], spec['bw'], round_bowl=spec.get('round', False), w_end=spec.get('w_end', 1.15))
def cut_width(spec):
    xs = [p[0] for p in cut_pts(spec)]; return max(xs) - min(xs)

# kuvertets mått (cm), bordskanten vid y = 0
EDGE_GAP = 1.5       # besticken 1,5 cm från bordskanten (FLAGGAD)
PLATE_D = 27; PLATE_Y = 2.0 + PLATE_D / 2  # tallriken 2 cm från kanten (FLAGGAD)
GAP = 1.0            # 1 cm mellan besticken och mellan bestick och tallrik (FLAGGAD)
ASSIETT_D = 16; FAT_D = 14

def slot_x(side, slot):
    """mitten-x för bestick i plats 1 (innerst), 2, 3 på vänster (-1) eller höger (+1) sida"""
    w = 2.6  # plats per bestick (cm)
    return side * (PLATE_D / 2 + GAP + w / 2 + (slot - 1) * (w + GAP))

# var varje bestick ligger vid ett fyrrätterskuvert (soppa, fisk, huvudrätt, dessert): utifrån och in
POS = {
    'middagsgaffel': ('vertical', slot_x(-1, 1)), 'fiskgaffel': ('vertical', slot_x(-1, 2)),
    'middagskniv': ('vertical', slot_x(1, 1)), 'tandad-kniv': ('vertical', slot_x(1, 1)),
    'fiskkniv': ('vertical', slot_x(1, 2)), 'soppsked': ('vertical', slot_x(1, 3)),
    'dessertgaffel': ('dessert_fork', 0), 'dessertsked': ('dessert_spoon', 0),
    'smorkniv': ('assiett', 0), 'kaffesked': ('fat', 0),
}
CANVAS_A = dict(x0=-38, x1=38, y0=-3, y1=40)  # cm

def scene_A(items, scale=PX, canvas=CANVAS_A, edge=True):
    x0, x1, y0, y1 = canvas['x0'], canvas['x1'], canvas['y0'], canvas['y1']
    W, H = (x1 - x0) * scale, (y1 - y0) * scale
    X = lambda x: (x - x0) * scale
    Y = lambda y: (y1 - y) * scale
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}" height="{f(H)}">{DEFS}'
    s += f'<rect width="{f(W)}" height="{f(H)}" fill="{BG}"/>'
    if edge: s += f'<rect x="0" y="{f(Y(0))}" width="{f(W)}" height="{f(H - Y(0))}" fill="{EDGE}"/><line x1="0" y1="{f(Y(0))}" x2="{f(W)}" y2="{f(Y(0))}" stroke="#bfb3a0" stroke-width="1.5"/>'
    s += plate(X(0), Y(PLATE_Y), PLATE_D, scale)
    for name in items:
        spec = CUT[name]; pos = POS[name]; pts = cut_pts(spec)
        if pos[0] == 'vertical':
            s += steel_svg(pts, X(pos[1]), Y(EDGE_GAP), 0, scale)
        elif pos[0] == 'dessert_fork':  # ovanför tallriken, handtaget åt vänster, pinnarna åt höger
            yy = PLATE_Y + PLATE_D / 2 + 2.0
            s += steel_svg(pts, X(-spec['L'] / 2), Y(yy), 90, scale)
        elif pos[0] == 'dessert_spoon':  # ovanför dessertgaffeln, handtaget åt höger, skålen åt vänster
            yy = PLATE_Y + PLATE_D / 2 + 5.4
            s += steel_svg(pts, X(spec['L'] / 2), Y(yy), -90, scale)
        elif pos[0] == 'assiett':  # på brödtallriken uppe till vänster, lodrät, eggen mot tallrikens mitt
            cx, cy = slot_x(-1, 1) - 3.5, PLATE_Y + PLATE_D / 2 + 2.5
            s += plate(X(cx), Y(cy), ASSIETT_D, scale, rim=0.68)
            s += steel_svg(pts, X(cx + 3.6), Y(cy - spec['L'] / 2), 0, scale)
        elif pos[0] == 'fat':  # på ett kaffefat uppe till höger
            cx, cy = slot_x(1, 2), PLATE_Y + PLATE_D / 2 + 3.0
            s += plate(X(cx), Y(cy), FAT_D, scale, rim=0.5)
            s += steel_svg(pts, X(cx + 3.9), Y(cy - spec['L'] / 2 + 0.5), -12, scale)
    s += '</svg>'
    return s

# ---------------------------------------------------------------- del D: glasen (från sidan)
# profil: lista av (y, radie) från foten och uppåt, cm. Fot, stam, kupa. Mått: FLAGGADE där inte briefen anger dem.
def stemmed(H, foot_d, stem_top, bowl):
    """bowl: lista av (y, r) från kupans botten till kanten"""
    p = [(0, foot_d / 2), (0.18, foot_d / 2), (0.45, foot_d / 2 * 0.35), (0.9, 0.42), (stem_top - 0.4, 0.34), (stem_top, 0.5)]
    return p, smooth(bowl)

GL = {
    'vattenglas':        dict(kind='tumbler', H=10.0, d_bot=6.8, d_top=8.0),
    'vitt-vin':          dict(kind='stem', H=20.0, foot=7.5, stem=8.5, bowl=[(8.5, 0.5), (9.6, 2.6), (11.5, 3.75), (13.5, 3.9), (16.5, 3.6), (20.0, 3.1)]),
    'rott-bordeaux':     dict(kind='stem', H=23.0, foot=8.0, stem=9.0, bowl=[(9.0, 0.5), (10.2, 3.0), (12.5, 4.45), (15.0, 4.6), (19.0, 4.2), (23.0, 3.5)]),
    'rott-bourgogne':    dict(kind='stem', H=21.0, foot=8.5, stem=7.5, bowl=[(7.5, 0.5), (8.6, 3.6), (10.8, 5.6), (12.8, 5.75), (16.5, 5.0), (21.0, 3.75)]),
    'mousserande-flojt': dict(kind='stem', H=23.0, foot=7.0, stem=10.0, bowl=[(10.0, 0.4), (11.2, 1.9), (13.5, 2.75), (17.0, 2.8), (21.0, 2.6), (23.0, 2.5)]),
    'mousserande-kupa':  dict(kind='stem', H=15.0, foot=8.0, stem=11.0, bowl=[(11.0, 0.45), (11.6, 2.8), (12.6, 4.4), (13.8, 5.25), (15.0, 5.5)]),
    'dessertvin':        dict(kind='stem', H=15.0, foot=6.5, stem=7.0, bowl=[(7.0, 0.45), (7.9, 2.0), (9.6, 2.95), (11.0, 3.0), (13.2, 2.65), (15.0, 2.4)]),
    'starkvin':          dict(kind='stem', H=13.0, foot=6.0, stem=6.0, bowl=[(6.0, 0.42), (6.8, 1.7), (8.2, 2.5), (9.6, 2.45), (11.5, 2.0), (13.0, 1.8)]),
    'snapsglas':         dict(kind='stem', H=10.0, foot=4.5, stem=4.5, bowl=[(4.5, 0.35), (5.2, 0.7), (7.0, 1.35), (8.6, 1.8), (10.0, 2.0)]),
    'cognacskupa':       dict(kind='stem', H=13.0, foot=7.0, stem=3.2, bowl=[(3.2, 0.5), (3.9, 3.0), (5.6, 4.9), (7.4, 5.25), (9.6, 4.6), (11.6, 3.4), (13.0, 2.75)]),
    'olglas':            dict(kind='tumbler', H=18.0, d_bot=6.0, d_top=7.6),
    'vattenglas-pa-fot': dict(kind='stem', H=17.0, foot=7.5, stem=7.0, bowl=[(7.0, 0.5), (8.0, 2.9), (10.0, 4.05), (12.0, 4.2), (14.5, 4.05), (17.0, 3.8)]),
}
GL_ORDER = ['vattenglas', 'vitt-vin', 'rott-bordeaux', 'rott-bourgogne', 'mousserande-flojt', 'mousserande-kupa', 'dessertvin', 'starkvin', 'snapsglas', 'cognacskupa', 'olglas']

def glass_svg(spec, cx, base_y, scale):
    """cx, base_y i px. Glaset står på bordet med foten vid base_y."""
    Xp = lambda x: cx + x * scale
    Yp = lambda y: base_y - y * scale
    g = ''
    if spec['kind'] == 'tumbler':
        H, rb, rt = spec['H'], spec['d_bot'] / 2, spec['d_top'] / 2
        g += f'<ellipse cx="{f(cx)}" cy="{f(base_y + 0.15 * scale)}" rx="{f((rb + 0.6) * scale)}" ry="{f(0.45 * scale)}" fill="#000" opacity=".1"/>'
        d = f'M{f(Xp(-rb))},{f(Yp(0))} L{f(Xp(-rt))},{f(Yp(H))} L{f(Xp(rt))},{f(Yp(H))} L{f(Xp(rb))},{f(Yp(0))} Z'
        g += f'<path d="{d}" fill="url(#glass)" stroke="{GLASS_LINE}" stroke-width="1.3" stroke-linejoin="round"/>'
        g += f'<rect x="{f(Xp(-rb + 0.15))}" y="{f(Yp(0.9))}" width="{f((2 * rb - 0.3) * scale)}" height="{f(0.9 * scale)}" fill="#c9dbe3" opacity=".7"/>'
        g += f'<ellipse cx="{f(cx)}" cy="{f(Yp(H))}" rx="{f(rt * scale)}" ry="{f(0.35 * scale)}" fill="none" stroke="{GLASS_LINE}" stroke-width="1"/>'
        g += f'<line x1="{f(Xp(-rt * 0.62))}" y1="{f(Yp(H - 1.0))}" x2="{f(Xp(-rb * 0.62))}" y2="{f(Yp(1.6))}" stroke="#ffffff" stroke-width="{f(0.22 * scale)}" stroke-linecap="round" opacity=".85"/>'
        return g
    stem, bowl = stemmed(spec['H'], spec['foot'], spec['stem'], spec['bowl'])
    prof = stem + bowl
    rf = spec['foot'] / 2
    g += f'<ellipse cx="{f(cx)}" cy="{f(base_y + 0.15 * scale)}" rx="{f((rf + 0.6) * scale)}" ry="{f(0.45 * scale)}" fill="#000" opacity=".1"/>'
    left = [(Xp(-r), Yp(y)) for y, r in prof]
    right = [(Xp(r), Yp(y)) for y, r in reversed(prof)]
    d = 'M' + ' L'.join(f'{f(x)},{f(y)}' for x, y in left + right) + ' Z'
    g += f'<path d="{d}" fill="url(#glass)" stroke="{GLASS_LINE}" stroke-width="1.3" stroke-linejoin="round"/>'
    rim_r = bowl[-1][1]
    g += f'<ellipse cx="{f(cx)}" cy="{f(Yp(spec["H"]))}" rx="{f(rim_r * scale)}" ry="{f(min(0.4, rim_r * 0.1) * scale)}" fill="none" stroke="{GLASS_LINE}" stroke-width="1"/>'
    g += f'<ellipse cx="{f(cx)}" cy="{f(Yp(0.1))}" rx="{f(rf * scale)}" ry="{f(0.28 * scale)}" fill="none" stroke="{GLASS_LINE}" stroke-width="0.9" opacity=".8"/>'
    # ljusreflex på kupan
    hl = [(Xp(-r * 0.6), Yp(y)) for y, r in bowl[len(bowl) // 5: -len(bowl) // 6]]
    if len(hl) > 2: g += '<path d="M' + ' L'.join(f'{f(x)},{f(y)}' for x, y in hl) + f'" fill="none" stroke="#ffffff" stroke-width="{f(0.22 * scale)}" stroke-linecap="round" opacity=".85"/>'
    return g

def bottle_svg(cx, base_y, scale):
    # handritad profil utan utjämning, så att axeln inte buktar ut
    sh = [(18.6 + 5.4 * t, 3.75 - 2.3 * (0.5 - 0.5 * math.cos(math.pi * t))) for t in [i / 12 for i in range(13)]]
    prof = [(0, 3.6), (0.25, 3.75)] + sh + [(28.5, 1.42), (28.6, 1.62), (30.0, 1.58)]
    left = [(cx - r * scale, base_y - y * scale) for y, r in prof]
    right = [(cx + r * scale, base_y - y * scale) for y, r in reversed(prof)]
    d = 'M' + ' L'.join(f'{f(x)},{f(y)}' for x, y in left + right) + ' Z'
    g = f'<ellipse cx="{f(cx)}" cy="{f(base_y + 0.15 * scale)}" rx="{f(4.3 * scale)}" ry="{f(0.45 * scale)}" fill="#000" opacity=".12"/>'
    g += f'<path d="{d}" fill="url(#bottle)" stroke="#1e2f24" stroke-width="1.2"/>'
    g += f'<line x1="{f(cx - 2.3 * scale)}" y1="{f(base_y - 17 * scale)}" x2="{f(cx - 2.3 * scale)}" y2="{f(base_y - 2 * scale)}" stroke="#ffffff" stroke-width="{f(0.3 * scale)}" opacity=".3" stroke-linecap="round"/>'
    return g

CANVAS_D = dict(w=32, h=36, base=3)  # cm; bordsytan 3 cm upp

def scene_D(name, scale=PX):
    W, H = CANVAS_D['w'] * scale, CANVAS_D['h'] * scale
    base = H - CANVAS_D['base'] * scale
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}" height="{f(H)}">{DEFS}'
    s += f'<rect width="{f(W)}" height="{f(H)}" fill="{BG}"/><rect y="{f(base)}" width="{f(W)}" height="{f(H - base)}" fill="{EDGE}"/>'
    s += glass_svg(GL[name], 11 * scale, base, scale)
    s += bottle_svg(25 * scale, base, scale)
    return s + '</svg>'

# ---------------------------------------------------------------- skriv ut
A_ORDER = ['fiskgaffel', 'fiskkniv', 'middagsgaffel', 'middagskniv', 'dessertgaffel', 'dessertsked', 'tandad-kniv', 'smorkniv', 'soppsked', 'kaffesked']

def main():
    for sub in ['del-A-bestick/svg', 'del-D-glas/svg']: os.makedirs(os.path.join(OUT, sub), exist_ok=True)
    manifest = []
    for i, n in enumerate(A_ORDER, 1):
        fn = f'A{i:02d}-{n}.svg'
        open(os.path.join(OUT, 'del-A-bestick/svg', fn), 'w').write(scene_A([n]))
        manifest.append(('del-A-bestick', fn))
    for i, n in enumerate(GL_ORDER, 1):
        fn = f'D{i:02d}-{n}.svg'
        open(os.path.join(OUT, 'del-D-glas/svg', fn), 'w').write(scene_D(n))
        manifest.append(('del-D-glas', fn))
    json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'))
    print(len(manifest), 'bilder')

if __name__ == '__main__':
    main()

# ---------------------------------------------------------------- kontrollbilder (för Anders, med nummer; inte för spelet)
FONT = "font-family=\"Figtree, Arial\""
def header(W, title, sub, h):
    return (f'<rect width="{W}" height="{h}" fill="#2c1e15"/><rect y="{h - 4}" width="{W}" height="4" fill="#d7a24c"/>'
            f'<text x="20" y="{h * 0.36:.0f}" {FONT} font-size="12" font-weight="800" letter-spacing="1.6" fill="#d7a24c">{title}</text>'
            f'<text x="20" y="{h * 0.72:.0f}" {FONT} font-size="{14 if W > 600 else 12}" fill="#e2cfae">{sub}</text>')

def control_A(W, H, port):
    hh = 92 if port else 70
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{DEFS}<rect width="{W}" height="{H}" fill="{BG}"/>'
    sub = ['Skala: middagstallriken 27 cm. Samma skala i alla rutor.', 'Numren hör till LEVERANSNOT.'] if port else ['Skala: middagstallriken 27 cm. Samma skala i alla rutor. Numren hör till LEVERANSNOT.']
    s += header(W, 'D20 · DEL A · BESTICK', sub[0], hh)
    if port: s += f'<text x="20" y="{hh * 0.92:.0f}" {FONT} font-size="12" fill="#e2cfae">{sub[1]}</text>'
    widths = [cut_width(CUT[n]) for n in A_ORDER]
    if not port:
        gap = 2.2
        total = PLATE_D + gap * 2 + sum(widths) + gap * (len(widths) - 1)
        sc = min((W - 40) / total, (H - hh - 70) / PLATE_D)
        x = 20 + (W - 40 - total * sc) / 2
        base = H - 46
        s += plate(x + PLATE_D / 2 * sc, base - PLATE_D / 2 * sc, PLATE_D, sc)
        x += (PLATE_D + gap * 2) * sc
        for i, (n, w) in enumerate(zip(A_ORDER, widths), 1):
            cx = x + w / 2 * sc
            s += steel_svg(cut_pts(CUT[n]), cx, base, 0, sc)
            s += f'<text x="{cx:.1f}" y="{base + 26}" {FONT} font-size="13" font-weight="700" fill="#5a4535" text-anchor="middle">A{i}</text>'
            x += (w + gap) * sc
    else:
        gap = 2.4
        rowsets = [A_ORDER[:5], A_ORDER[5:]]
        roww = max(sum(cut_width(CUT[n]) for n in r) + gap * (len(r) - 1) for r in rowsets)
        sc = min((W - 40) / roww, (H - hh - 40 - 2 * 32) / (PLATE_D + 23 + 23 + 6))
        y = hh + 18
        s += plate(W / 2, y + PLATE_D / 2 * sc, PLATE_D, sc)
        y += PLATE_D * sc + 16
        k = 1
        for r in rowsets:
            ws = [cut_width(CUT[n]) for n in r]; tw = sum(ws) + gap * (len(r) - 1)
            x = (W - tw * sc) / 2; base = y + 23 * sc
            for n, w in zip(r, ws):
                cx = x + w / 2 * sc
                s += steel_svg(cut_pts(CUT[n]), cx, base, 0, sc)
                s += f'<text x="{cx:.1f}" y="{base + 18}" {FONT} font-size="12" font-weight="700" fill="#5a4535" text-anchor="middle">A{k}</text>'
                x += (w + gap) * sc; k += 1
            y = base + 32
    return s + '</svg>'

def glass_w(name):
    sp = GL[name]
    if sp['kind'] == 'tumbler': return max(sp['d_bot'], sp['d_top'])
    return max(sp['foot'], 2 * max(r for _, r in sp['bowl']))

def control_D(W, H, port):
    hh = 92 if port else 70
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{DEFS}<rect width="{W}" height="{H}" fill="{BG}"/>'
    s += header(W, 'D20 · DEL D · GLAS', 'Från sidan. Skala: flaskan 30 cm. Samma skala i alla rutor.', hh)
    if port: s += f'<text x="20" y="{hh * 0.92:.0f}" {FONT} font-size="12" fill="#e2cfae">Numren hör till LEVERANSNOT.</text>'
    items = ['flaska'] + GL_ORDER
    wid = lambda n: 7.5 if n == 'flaska' else glass_w(n)
    def draw(n, cx, base, sc, label):
        nonlocal s
        s += bottle_svg(cx, base, sc) if n == 'flaska' else glass_svg(GL[n], cx, base, sc)
        s += f'<text x="{cx:.1f}" y="{base + 20}" {FONT} font-size="12" font-weight="700" fill="#5a4535" text-anchor="middle">{label}</text>'
    if not port:
        gap = 2.4
        total = sum(wid(n) for n in items) + gap * (len(items) - 1)
        sc = min((W - 40) / total, (H - hh - 60) / 31)
        x = (W - total * sc) / 2; base = H - 40
        s += f'<rect y="{base}" width="{W}" height="{H - base}" fill="{EDGE}"/>'
        for i, n in enumerate(items):
            draw(n, x + wid(n) / 2 * sc, base, sc, '30 cm' if n == 'flaska' else f'D{i}')
            x += (wid(n) + gap) * sc
    else:
        cols = 4; gap = 2.0
        rows = [items[i:i + cols] for i in range(0, len(items), cols)]
        colw = max(wid(n) for n in items)
        sc = min((W - 40) / (cols * colw + (cols - 1) * gap), (H - hh - 30 - len(rows) * 30) / (len(rows) * 31))
        y = hh + 12
        for r in rows:
            base = y + 31 * sc
            s += f'<rect y="{base:.1f}" width="{W}" height="6" fill="{EDGE}"/>'
            for j, n in enumerate(r):
                cx = 20 + (colw / 2 + j * (colw + gap)) * sc + ((W - 40) - (cols * colw + (cols - 1) * gap) * sc) / 2
                draw(n, cx, base, sc, '30 cm' if n == 'flaska' else f'D{items.index(n)}')
            y = base + 30
    return s + '</svg>'

def write_controls():
    os.makedirs(os.path.join(OUT, 'kontrollbilder'), exist_ok=True)
    for tag, fn in [('del-A-bestick', control_A), ('del-D-glas', control_D)]:
        open(os.path.join(OUT, 'kontrollbilder', f'{tag}-1200x650.svg'), 'w').write(fn(1200, 650, False))
        open(os.path.join(OUT, 'kontrollbilder', f'{tag}-390x844.svg'), 'w').write(fn(390, 844, True))

if __name__ == '__main__' and len(sys.argv) > 2 and sys.argv[2] == 'controls':
    write_controls()
