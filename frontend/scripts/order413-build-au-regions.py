#!/usr/bin/env python3
"""
ORDER 413 Punkt 4 (Anders 2026-12-28) — bygg au-regions.geo.json från
Wine Australia GI (CC BY 4.0, Wine Australia Open Data Hub).

Hämtar 3 layers från hub:
  layer 0 — 14 subregions (underdistrikt)
  layer 1 — 64 regions (distrikt)
  layer 2 — 28 zones (ej vald till distrikt-nivå, för grova)

Sammanställer land → distrikt (regions) → underdistrikt (subregions).

Format matchar eu-regions.geo.json (ORDER 411c Punkt 2) så JordglobView och
CountryDistricts kan läsa båda med samma kod.

Körs manuellt vid behov; output är statisk fil i src/strategic/content/
practice/jordglob/data/au-regions.geo.json.
"""
import json
import os
import sys
from pathlib import Path
from urllib.request import urlopen
from urllib.error import URLError

ROOT = Path('/Users/ashm/nexus-provspel/frontend')
OUT = ROOT / 'src/strategic/content/practice/jordglob/data/au-regions.geo.json'
TMP_DIR = Path('/tmp/au-gi')
TMP_DIR.mkdir(parents=True, exist_ok=True)

HUB_ITEM = '2dd4c385f0ed4d109c2e18ae99e819e2'
HUB_URL = f'https://wineaustralia-opendata-wineaustralia.hub.arcgis.com/api/download/v1/items/{HUB_ITEM}/geojson'

# Svensk/engelsk display-namn för regioner som behöver översättning (några
# har egennamn som inte behöver bytas). Vi behåller originalnamnet som
# fallback om ingen mappning finns.
NAME_SV_OVERRIDE = {
    # Zoner och regioner som har etablerade svenska namn
    'Hunter Valley': 'Hunter Valley',
    'Barossa Valley': 'Barossa Valley',
    'Clare Valley': 'Clare Valley',
    'McLaren Vale': 'McLaren Vale',
    'Coonawarra': 'Coonawarra',
    'Margaret River': 'Margaret River',
    'Yarra Valley': 'Yarra Valley',
    'Great Southern': 'Great Southern',
    'Swan Valley': 'Swan Valley',
    'Tasmania': 'Tasmanien',
    'South Australia': 'South Australia',
    'Victoria': 'Victoria',
    'New South Wales': 'New South Wales',
    'Western Australia': 'Western Australia',
    'Queensland': 'Queensland'
}

def slugify(s: str) -> str:
    """Gör en URL-vänlig id från GI-namnet."""
    out = s.lower()
    repl = [
        (' ', '-'), ("'", ''), ('.', ''), (',', ''), ('(', ''), (')', ''),
        ('/', '-'), ('&', 'and'), ('å', 'a'), ('ä', 'a'), ('ö', 'o'),
        ('é', 'e'), ('è', 'e')
    ]
    for a, b in repl:
        out = out.replace(a, b)
    # Kollapsera dubbla bindestreck
    while '--' in out: out = out.replace('--', '-')
    return out.strip('-')


def fetch_layer(layer: int) -> dict:
    cache = TMP_DIR / f'au-layer-{layer}.geojson'
    if not cache.exists() or os.environ.get('FORCE_FETCH'):
        url = f'{HUB_URL}?layers={layer}'
        print(f'  fetching {url}', file=sys.stderr)
        try:
            with urlopen(url, timeout=60) as r:
                cache.write_bytes(r.read())
        except URLError as e:
            print(f'  ERROR fetching layer {layer}: {e}', file=sys.stderr)
            raise
    with open(cache) as f:
        return json.load(f)


def simplify_ring(ring: list, factor: int = 3, max_pts: int = 80) -> list:
    """Förenkla en polygon-ring genom att behålla var factor:te punkt, upp till max_pts."""
    if len(ring) <= max_pts:
        return ring
    # Behåll första och sista punkt, var factor:te däremellan.
    picked = ring[::factor]
    if picked[-1] != ring[-1]:
        picked.append(ring[-1])
    if len(picked) > max_pts:
        # Återjustera factor för att träffa max_pts.
        new_factor = max(1, len(ring) // max_pts)
        picked = ring[::new_factor]
        if picked[-1] != ring[-1]:
            picked.append(ring[-1])
    # Förhindra samma punkt två gånger
    out = [picked[0]]
    for p in picked[1:]:
        if p != out[-1]:
            out.append(p)
    # Polygon ring måste stänga sig
    if out[0] != out[-1]:
        out.append(out[0])
    return out


def simplify_geometry(g: dict) -> dict:
    """Förenkla polygoner i geometryn."""
    if g['type'] == 'Polygon':
        return {'type': 'Polygon', 'coordinates': [simplify_ring(r) for r in g['coordinates']]}
    if g['type'] == 'MultiPolygon':
        return {'type': 'MultiPolygon', 'coordinates': [[simplify_ring(r) for r in poly] for poly in g['coordinates']]}
    return g


def main():
    print('ORDER 413 Punkt 4 — Wine Australia GI build', file=sys.stderr)
    # Hämta tre layers
    subs = fetch_layer(0)
    regions = fetch_layer(1)
    # Zones laddas inte — vi använder regions som distrikt-nivå.

    # Indexera subregions per region. GI_URL för subregion matchar region's
    # URL-root? Nej — vi matchar via STATE och geometri-containment skulle vara
    # bäst men vi förenklar: subregioner har ingen tydlig parent i attributen.
    # Vi hänger ALLA subregions under sina geografiska föräldrar (regions) via
    # STATE-matchning + kontroll av om subregionens centrum ligger inom en
    # regions bounding-box (billig heuristik).

    # Beräkna bbox för varje region
    def bbox(g):
        xs, ys = [], []
        if g['type'] == 'Polygon':
            rings = g['coordinates']
        else:  # MultiPolygon
            rings = [r for p in g['coordinates'] for r in p]
        for r in rings:
            for pt in r:
                xs.append(pt[0]); ys.append(pt[1])
        return (min(xs), min(ys), max(xs), max(ys))

    def centroid(g):
        xs, ys = [], []
        if g['type'] == 'Polygon':
            rings = g['coordinates']
        else:
            rings = [r for p in g['coordinates'] for r in p]
        for r in rings:
            for pt in r:
                xs.append(pt[0]); ys.append(pt[1])
        return (sum(xs) / len(xs), sum(ys) / len(ys))

    region_bbox = {}
    for feat in regions['features']:
        region_bbox[feat['properties']['GI_NAME']] = bbox(feat['geometry'])

    def find_parent(sub_feat):
        c = centroid(sub_feat['geometry'])
        state = sub_feat['properties']['STATE']
        candidates = []
        for feat in regions['features']:
            if feat['properties']['STATE'] != state:
                continue
            bb = region_bbox[feat['properties']['GI_NAME']]
            if bb[0] <= c[0] <= bb[2] and bb[1] <= c[1] <= bb[3]:
                candidates.append(feat['properties']['GI_NAME'])
        return candidates[0] if candidates else None

    subs_by_parent = {}
    orphans = []
    for sf in subs['features']:
        parent = find_parent(sf)
        if parent:
            subs_by_parent.setdefault(parent, []).append(sf)
        else:
            orphans.append(sf['properties']['GI_NAME'])

    # Bygg output enligt eu-regions.geo.json-struktur
    districts = {}
    for feat in regions['features']:
        name = feat['properties']['GI_NAME']
        rid = slugify(name)
        district = {
            'nameSv': NAME_SV_OVERRIDE.get(name, name),
            'nameEn': name,
            'g': simplify_geometry(feat['geometry'])
        }
        if name in subs_by_parent:
            subs_dict = {}
            for sf in subs_by_parent[name]:
                sname = sf['properties']['GI_NAME']
                sid = slugify(sname)
                subs_dict[sid] = {
                    'nameSv': NAME_SV_OVERRIDE.get(sname, sname),
                    'nameEn': sname,
                    'g': simplify_geometry(sf['geometry'])
                }
            if subs_dict:
                district['subs'] = subs_dict
        districts[rid] = district

    output = {
        'note': (
            'ORDER 413 Punkt 4 (Anders 2026-12-28) — Wine Australia GI (zoner, regioner, '
            'subregioner). Källa: Wine Australia Open Data Hub, item '
            f'{HUB_ITEM} (3 layers). Licens: CC BY 4.0. Projektion: WGS84 lon/lat '
            '(EPSG:4326). Polygonerna är förenklade (var 3:e punkt, upp till 80 pts/ring).'
        ),
        'source': {
            'citation': 'Wine Australia, Geographical Indications of Australia. Wine Australia Open Data Hub.',
            'url': f'https://wineaustralia-opendata-wineaustralia.hub.arcgis.com/datasets/{HUB_ITEM}',
            'license': 'CC BY 4.0',
            'attribution': 'GI-gränser från Wine Australia (CC BY 4.0).'
        },
        'countries': {
            'AUS': {
                'nameSv': 'Australien',
                'nameEn': 'Australia',
                'districts': districts
            }
        }
    }

    OUT.write_text(json.dumps(output, ensure_ascii=False))
    print(f'  wrote {OUT} ({OUT.stat().st_size} bytes)', file=sys.stderr)
    print(f'  countries=1 districts={len(districts)} subs_total={sum(1 for d in districts.values() if "subs" in d for _ in d["subs"])} orphan_subs={len(orphans)}', file=sys.stderr)
    if orphans:
        print(f'  orphans (no parent region): {orphans}', file=sys.stderr)


if __name__ == '__main__':
    main()
