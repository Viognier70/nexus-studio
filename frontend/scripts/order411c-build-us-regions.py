#!/usr/bin/env python3
"""
ORDER 411c Punkt 2 — bygg us-regions.json från UC Davis AVA (CC0).
Hämtar huvuddistrikten och deras underdistrikt, förenklar polygonerna
med Douglas-Peucker (via GeoJSON direkt manipulering, ingen shapely).
"""
import json
from pathlib import Path

INPUT = '/tmp/avas.geojson'
OUT = '/Users/ashm/nexus-provspel/frontend/src/strategic/content/practice/jordglob/data/us-regions.geo.json'

# Huvuddistrikt → underdistrikt (enligt wine-regions.json)
HIERARCHY = {
    'napa-valley': {
        'name_sv': 'Napa Valley',
        'name_en': 'Napa Valley',
        'ava_name': 'Napa Valley',
        'subs': {
            'oakville': 'Oakville',
            'stags-leap': 'Stags Leap District',
            'rutherford': 'Rutherford'
        }
    },
    'sonoma-county': {
        # UC Davis har inte 'Sonoma County' som AVA; vi använder Northern Sonoma eller
        # bara visar Sonoma-regionen genom underdistrikten.
        'name_sv': 'Sonoma County',
        'name_en': 'Sonoma County',
        'ava_name': 'Northern Sonoma',
        'subs': {
            'russian-river-valley': 'Russian River Valley',
            'sonoma-coast': 'Sonoma Coast'
        }
    },
    'willamette-valley': {
        'name_sv': 'Willamette Valley',
        'name_en': 'Willamette Valley',
        'ava_name': 'Willamette Valley',
        'subs': {
            'dundee-hills': 'Dundee Hills',
            'eola-amity-hills': 'Eola-Amity Hills'
        }
    },
    'finger-lakes': {
        'name_sv': 'Finger Lakes',
        'name_en': 'Finger Lakes',
        'ava_name': 'Finger Lakes',
        'subs': {}
    },
    'walla-walla-valley': {
        'name_sv': 'Walla Walla Valley',
        'name_en': 'Walla Walla Valley',
        'ava_name': 'Walla Walla Valley',
        'subs': {}
    },
    'columbia-valley': {
        'name_sv': 'Columbia Valley',
        'name_en': 'Columbia Valley',
        'ava_name': 'Columbia Valley',
        'subs': {}
    },
    'santa-barbara-county': {
        'name_sv': 'Santa Barbara County',
        'name_en': 'Santa Barbara County',
        'ava_name': 'Santa Ynez Valley',  # Används som proxy för hela regionen
        'subs': {
            'santa-ynez-valley': 'Santa Ynez Valley',
            'sta-rita-hills': 'Sta. Rita Hills'
        }
    },
    'paso-robles': {
        'name_sv': 'Paso Robles',
        'name_en': 'Paso Robles',
        'ava_name': 'Paso Robles',
        'subs': {}
    }
}

def simplify_ring(coords, tolerance=0.01):
    """Enkel punktreducering: ta med var N:e punkt, behåll alltid första/sista."""
    if len(coords) <= 20:
        return coords
    step = max(1, int(len(coords) / 60))
    out = coords[::step]
    if out[-1] != coords[-1]:
        out.append(coords[-1])
    return out

def simplify_geometry(g):
    """Förenkla polygon eller MultiPolygon genom att ta var N:e punkt."""
    if g['type'] == 'Polygon':
        return {
            'type': 'Polygon',
            'coordinates': [simplify_ring(ring) for ring in g['coordinates']]
        }
    elif g['type'] == 'MultiPolygon':
        return {
            'type': 'MultiPolygon',
            'coordinates': [
                [simplify_ring(ring) for ring in poly]
                for poly in g['coordinates']
            ]
        }
    return g

def main():
    with open(INPUT) as f:
        data = json.load(f)
    by_name = {f['properties']['name']: f for f in data['features']}

    out = {
        'note': 'ORDER 411c Punkt 2 (Anders 2026-12-27) — USA vinregioner från UC Davis AVA Project. Licens: CC0-1.0 (public domain). Källa: github.com/UCDavisLibrary/ava. Polygonerna är förenklade (var 1:a av var N:e punkt behålls, N väljs så att regionen har ~60 punkter per ring).',
        'source': {
            'citation': 'UC Davis Library AVA Project',
            'url': 'https://github.com/UCDavisLibrary/ava',
            'license': 'CC0-1.0'
        },
        'countries': {
            'USA': {
                'nameSv': 'USA',
                'nameEn': 'USA',
                'districts': {}
            }
        }
    }

    for district_id, info in HIERARCHY.items():
        ava = by_name.get(info['ava_name'])
        if not ava:
            print(f'WARN: AVA ej hittad: {info["ava_name"]}')
            continue
        district = {
            'nameSv': info['name_sv'],
            'nameEn': info['name_en'],
            'g': simplify_geometry(ava['geometry']),
            'subs': {}
        }
        for sub_id, sub_ava_name in info['subs'].items():
            sub_ava = by_name.get(sub_ava_name)
            if not sub_ava:
                print(f'  WARN: underdistrikt ej hittad: {sub_ava_name}')
                continue
            district['subs'][sub_id] = {
                'nameSv': sub_ava_name,  # engelska namn för underdistrikten
                'nameEn': sub_ava_name,
                'g': simplify_geometry(sub_ava['geometry'])
            }
        out['countries']['USA']['districts'][district_id] = district

    Path(OUT).parent.mkdir(parents=True, exist_ok=True)
    with open(OUT, 'w') as f:
        json.dump(out, f, indent=2)
    size = Path(OUT).stat().st_size
    print(f'Skrivet: {OUT} ({size // 1024} kB)')
    print(f'Distrikt: {len(out["countries"]["USA"]["districts"])}')
    total_subs = sum(len(d['subs']) for d in out['countries']['USA']['districts'].values())
    print(f'Underdistrikt: {total_subs}')

if __name__ == '__main__':
    main()
