"""D21 del 3: data till jordgloben.
Landsgränser: Natural Earth 1:110m (allmän egendom). Frankrike: Natural Earth 1:50m.
Franska vindistrikt: PLATSHÅLLARE, ungefärliga, sammansatta av departement (Natural Earth admin-1 1:10m) tills Code levererar EU-data (Candiago m.fl. 2022).
Bourgognes underdistrikt och byar: ungefärliga, ritade efter textbeskrivningar (koordinater för kommunerna), märkta ungefärliga."""
import json, math
from shapely.geometry import shape, mapping, Polygon
from shapely.ops import unary_union

from shapely.geometry.polygon import orient
from shapely.geometry import MultiPolygon
def cw(geom):
    # d3-geo vill ha ytterringar medurs (sett i lon/lat), annars fylls hela klotet utom landet
    if geom.geom_type == 'Polygon': return orient(geom, sign=-1.0)
    if geom.geom_type == 'MultiPolygon': return MultiPolygon([orient(p, sign=-1.0) for p in geom.geoms])
    return geom
def rnd(geom, nd):
    geom = cw(geom)
    def r(c):
        if isinstance(c[0], (int, float)): return [round(c[0], nd), round(c[1], nd)]
        return [r(x) for x in c]
    g = mapping(geom); return {'type': g['type'], 'coordinates': r(g['coordinates'])}

# vinländer (förslag, FLAGGAT): ISO3 -> [svenska, engelska, världsdel]
WINE = {
 'FRA': ['Frankrike', 'France', 'eu'], 'ITA': ['Italien', 'Italy', 'eu'], 'ESP': ['Spanien', 'Spain', 'eu'], 'PRT': ['Portugal', 'Portugal', 'eu'],
 'DEU': ['Tyskland', 'Germany', 'eu'], 'AUT': ['Österrike', 'Austria', 'eu'], 'CHE': ['Schweiz', 'Switzerland', 'eu'], 'HUN': ['Ungern', 'Hungary', 'eu'],
 'GRC': ['Grekland', 'Greece', 'eu'], 'SVN': ['Slovenien', 'Slovenia', 'eu'], 'HRV': ['Kroatien', 'Croatia', 'eu'], 'ROU': ['Rumänien', 'Romania', 'eu'],
 'BGR': ['Bulgarien', 'Bulgaria', 'eu'], 'CZE': ['Tjeckien', 'Czechia', 'eu'], 'SVK': ['Slovakien', 'Slovakia', 'eu'], 'SRB': ['Serbien', 'Serbia', 'eu'],
 'MKD': ['Nordmakedonien', 'North Macedonia', 'eu'], 'MDA': ['Moldavien', 'Moldova', 'eu'], 'UKR': ['Ukraina', 'Ukraine', 'eu'], 'GEO': ['Georgien', 'Georgia', 'eu'],
 'ARM': ['Armenien', 'Armenia', 'as'], 'CYP': ['Cypern', 'Cyprus', 'eu'], 'LUX': ['Luxemburg', 'Luxembourg', 'eu'], 'GBR': ['Storbritannien', 'United Kingdom', 'eu'],
 'SWE': ['Sverige', 'Sweden', 'eu'], 'DNK': ['Danmark', 'Denmark', 'eu'], 'NOR': ['Norge', 'Norway', 'eu'], 'POL': ['Polen', 'Poland', 'eu'],
 'TUR': ['Turkiet', 'Turkey', 'as'], 'LBN': ['Libanon', 'Lebanon', 'as'], 'ISR': ['Israel', 'Israel', 'as'], 'CHN': ['Kina', 'China', 'as'], 'JPN': ['Japan', 'Japan', 'as'], 'IND': ['Indien', 'India', 'as'],
 'USA': ['USA', 'United States', 'am'], 'CAN': ['Kanada', 'Canada', 'am'], 'MEX': ['Mexiko', 'Mexico', 'am'], 'CHL': ['Chile', 'Chile', 'am'], 'ARG': ['Argentina', 'Argentina', 'am'],
 'URY': ['Uruguay', 'Uruguay', 'am'], 'BRA': ['Brasilien', 'Brazil', 'am'], 'PER': ['Peru', 'Peru', 'am'], 'BOL': ['Bolivia', 'Bolivia', 'am'],
 'ZAF': ['Sydafrika', 'South Africa', 'af'], 'MAR': ['Marocko', 'Morocco', 'af'], 'TUN': ['Tunisien', 'Tunisia', 'af'], 'DZA': ['Algeriet', 'Algeria', 'af'],
 'AUS': ['Australien', 'Australia', 'oc'], 'NZL': ['Nya Zeeland', 'New Zealand', 'oc'],
}
# spelarens vinkarta i exemplet (FLAGGAT, påhittat): saker / svag; övriga vinländer: ej prövade
STATUS = {'FRA': 'saker', 'ESP': 'saker', 'ITA': 'svag', 'DEU': 'svag', 'PRT': 'svag', 'NZL': 'saker', 'AUS': 'svag', 'ZAF': 'svag'}

c110 = json.load(open('/tmp/ne/ne_110m_admin_0_countries.geojson'))
world = []
for f in c110['features']:
    p = f['properties']; iso = p['ADM0_A3'] if p['ADM0_A3'] != 'SDS' else 'SSD'
    if p['NAME'] == 'Antarctica': continue
    g = shape(f['geometry']).simplify(0.15, preserve_topology=True)
    w = WINE.get(iso)
    world.append({'id': iso, 'n': [w[0], w[1]] if w else [p['NAME'], p['NAME']], 'w': 1 if w else 0, 'st': STATUS.get(iso, 'ny') if w else '', 'g': rnd(g, 1)})
found = {x['id'] for x in world}
print('vinländer utan polygon i 1:110m:', [k for k in WINE if k not in found])

c50 = json.load(open('/tmp/ne/ne_50m_admin_0_countries.geojson'))
fr = [f for f in c50['features'] if f['properties']['ADM0_A3'] == 'FRA'][0]
frg = shape(fr['geometry'])
frg = max(frg.geoms, key=lambda g: g.area) if frg.geom_type == 'MultiPolygon' else frg  # fastlandet (Korsika ligger utanför vyn)
france = rnd(frg.simplify(0.01), 3)

a1 = json.load(open('/tmp/ne/ne_10m_admin_1_states_provinces.geojson'))
dep = {f['properties']['name']: shape(f['geometry']) for f in a1['features'] if f['properties'].get('iso_a2') == 'FR'}
DIST = {
 'bourgogne': (['Bourgogne', 'Burgundy'], ['Yonne', "Côte-d'Or", 'Saône-et-Loire']),
 'bordeaux': (['Bordeaux', 'Bordeaux'], ['Gironde']),
 'champagne': (['Champagne', 'Champagne'], ['Marne', 'Aube']),
 'alsace': (['Alsace', 'Alsace'], ['Bas-Rhin', 'Haute-Rhin']),
 'loire': (['Loire', 'Loire'], ['Loire-Atlantique', 'Maine-et-Loire', 'Indre-et-Loire', 'Loir-et-Cher']),
 'rhone': (['Rhône', 'Rhône'], ['Drôme', 'Vaucluse', 'Ardèche']),
 'languedoc': (['Languedoc-Roussillon', 'Languedoc-Roussillon'], ['Hérault', 'Aude', 'Pyrénées-Orientales']),
 'provence': (['Provence', 'Provence'], ['Var', 'Bouches-du-Rhône']),
}
districts = {}
for k, (n, deps) in DIST.items():
    miss = [d for d in deps if d not in dep]
    assert not miss, miss
    u = unary_union([dep[d] for d in deps]).buffer(0.01).buffer(-0.01).simplify(0.02)
    if u.geom_type == 'MultiPolygon': u = max(u.geoms, key=lambda g: g.area)
    districts[k] = {'n': n, 'g': rnd(u, 3), 'c': [round(u.representative_point().x, 2), round(u.representative_point().y, 2)]}

def strip(pts_w, pts_e):
    return Polygon(pts_w + list(reversed(pts_e)))
# Bourgognes underdistrikt: ungefärliga band efter kommunernas läge (lon, lat)
SUB = {
 'chablis': (['Chablis', 'Chablis'], Polygon([(3.70 + 0.13 * math.cos(a), 47.81 + 0.07 * math.sin(a)) for a in [i * math.pi / 12 for i in range(24)]])),
 'nuits': (['Côte de Nuits', 'Côte de Nuits'], strip([(4.965, 47.285), (4.935, 47.20), (4.895, 47.085)], [(5.015, 47.28), (4.985, 47.20), (4.935, 47.083)])),
 'beaune': (['Côte de Beaune', 'Côte de Beaune'], strip([(4.875, 47.075), (4.80, 47.0), (4.66, 46.915)], [(4.915, 47.07), (4.845, 46.995), (4.71, 46.905)])),
 'chalon': (['Côte Chalonnaise', 'Côte Chalonnaise'], strip([(4.69, 46.885), (4.66, 46.79), (4.67, 46.70)], [(4.75, 46.885), (4.72, 46.79), (4.73, 46.70)])),
 'macon': (['Mâconnais', 'Mâconnais'], Polygon([(4.70 + 0.09 * math.cos(a), 46.40 + 0.16 * math.sin(a)) for a in [i * math.pi / 12 for i in range(24)]])),
}
subs = {k: {'n': n, 'g': rnd(g, 4), 'c': [round(g.representative_point().x, 3), round(g.representative_point().y, 3)]} for k, (n, g) in SUB.items()}
# byarna i Côte de Nuits: latitudband av remsan (ungefärliga)
nuits = SUB['nuits'][1]
VIL = [('marsannay', 'Marsannay', 47.255, 47.29), ('fixin', 'Fixin', 47.236, 47.255), ('gevrey', 'Gevrey-Chambertin', 47.205, 47.236), ('morey', 'Morey-Saint-Denis', 47.19, 47.205),
       ('chambolle', 'Chambolle-Musigny', 47.178, 47.19), ('vougeot', 'Vougeot', 47.168, 47.178), ('vosne', 'Vosne-Romanée', 47.148, 47.168), ('nuits', 'Nuits-Saint-Georges', 47.11, 47.148), ('corgoloin', 'Comblanchien och Corgoloin', 47.08, 47.11)]
villages = {}
for k, n, a, b in VIL:
    g = nuits.intersection(Polygon([(4.8, a), (5.1, a), (5.1, b), (4.8, b)]))
    villages[k] = {'n': [n, n], 'g': rnd(g, 4), 'c': [round(g.representative_point().x, 4), round(g.representative_point().y, 4)]}
out = {'world': world, 'france': france, 'districts': districts, 'subs': subs, 'villages': villages}
open('/home/claude/d21/proto/d21/globdata.js', 'w').write('/* D21 del 3: jordglobens data. Landsgränser: Natural Earth (allmän egendom). Franska distrikt, underdistrikt och byar: UNGEFÄRLIGA platshållare, se LEVERANSNOT. */\nwindow.D21_GLOB = ' + json.dumps(out, separators=(',', ':')) + ';\n')
import os; print(os.path.getsize('/home/claude/d21/proto/d21/globdata.js'))
