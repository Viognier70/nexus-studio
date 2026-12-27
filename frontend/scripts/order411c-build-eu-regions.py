#!/usr/bin/env python3
"""
ORDER 411c Punkt 2 — bygg eu-regions.geo.json från Candiago m.fl. (2022).
Källa: Figshare 10.6084/m9.figshare.c.5877659.v1 (CC BY 4.0).

Hämtar PDO-polygoner för ITA, ESP, PRT och sammanställer
land → distrikt → underdistrikt. Namn från PDOnam-CSV.
"""
import csv
import json
from collections import defaultdict
import fiona
from shapely.geometry import shape, mapping
from shapely.ops import transform
import pyproj
from pathlib import Path

OUT = '/Users/ashm/nexus-provspel/frontend/src/strategic/content/practice/jordglob/data/eu-regions.geo.json'

# EPSG:3035 → EPSG:4326 (WGS84 lon/lat)
proj = pyproj.Transformer.from_crs('EPSG:3035', 'EPSG:4326', always_xy=True)

# Hierarkin per land (mappning till PDO-namn från Candiago-datan).
# Namnen baseras på huvudstadens/huvuddistriktets PDO-namn som finns i datan.
HIERARCHY = {
    'ITA': {
        'nameSv': 'Italien', 'nameEn': 'Italy',
        'districts': {
            'piemonte': {
                'nameSv': 'Piemonte', 'nameEn': 'Piedmont',
                'match': lambda n: n in ('Piemonte',),
                'subs': {
                    'barolo': ('Barolo', None),
                    'barbaresco': ('Barbaresco', None),
                    'asti': ('Asti', None)
                }
            },
            'toscana': {
                'nameSv': 'Toscana', 'nameEn': 'Tuscany',
                'match': lambda n: n == 'Toscana',
                'subs': {
                    'chianti-classico': ('Chianti Classico', None),
                    'brunello': ('Brunello di Montalcino', None),
                    'bolgheri': ('Bolgheri', None)
                }
            },
            'veneto': {
                'nameSv': 'Veneto', 'nameEn': 'Veneto',
                'match': lambda n: n == 'Veneto',
                'subs': {
                    'valpolicella': ('Valpolicella', None),
                    'soave': ('Soave', None),
                    'prosecco': ('Prosecco', None)
                }
            },
            'sicilien': {
                'nameSv': 'Sicilien', 'nameEn': 'Sicily',
                'match': lambda n: n == 'Sicilia',
                'subs': {
                    'etna': ('Etna', None)
                }
            }
        }
    },
    'ESP': {
        'nameSv': 'Spanien', 'nameEn': 'Spain',
        'districts': {
            'rioja': {
                'nameSv': 'Rioja', 'nameEn': 'Rioja',
                'match': lambda n: n == 'Rioja',
                'subs': {}
            },
            'ribera-del-duero': {
                'nameSv': 'Ribera del Duero', 'nameEn': 'Ribera del Duero',
                'match': lambda n: n == 'Ribera del Duero',
                'subs': {}
            },
            'priorat': {
                'nameSv': 'Priorat', 'nameEn': 'Priorat',
                'match': lambda n: n == 'Priorat',
                'subs': {}
            },
            'rias-baixas': {
                'nameSv': 'Rías Baixas', 'nameEn': 'Rías Baixas',
                'match': lambda n: n == 'Rías Baixas',
                'subs': {}
            },
            'jerez': {
                'nameSv': 'Jerez', 'nameEn': 'Jerez (Sherry)',
                'match': lambda n: 'Jerez' in n and 'Manzanilla' not in n,
                'subs': {}
            },
            'penedes': {
                'nameSv': 'Penedès', 'nameEn': 'Penedès',
                'match': lambda n: n == 'Penedès',
                'subs': {}
            },
            'rueda': {
                'nameSv': 'Rueda', 'nameEn': 'Rueda',
                'match': lambda n: n == 'Rueda',
                'subs': {}
            }
        }
    },
    'PRT': {
        'nameSv': 'Portugal', 'nameEn': 'Portugal',
        'districts': {
            'douro': {
                'nameSv': 'Douro', 'nameEn': 'Douro',
                'match': lambda n: n == 'Douro' or n == 'Porto',
                'subs': {}
            },
            'alentejo': {
                'nameSv': 'Alentejo', 'nameEn': 'Alentejo',
                'match': lambda n: n == 'Alentejo',
                'subs': {}
            },
            'vinho-verde': {
                'nameSv': 'Vinho Verde', 'nameEn': 'Vinho Verde',
                'match': lambda n: n == 'Vinho Verde',
                'subs': {}
            },
            'dao': {
                'nameSv': 'Dão', 'nameEn': 'Dão',
                'match': lambda n: n == 'Dão',
                'subs': {}
            },
            'bairrada': {
                'nameSv': 'Bairrada', 'nameEn': 'Bairrada',
                'match': lambda n: n == 'Bairrada',
                'subs': {}
            },
            'madeira': {
                'nameSv': 'Madeira', 'nameEn': 'Madeira',
                'match': lambda n: 'Madeira' in n or n == 'Madeirense',
                'subs': {}
            }
        }
    },
    # ORDER 412 Del 4 (Anders 2026-12-27) — Tyskland, Österrike, Grekland, Ungern
    # ur samma EU PDO-datan (CC BY 4.0, Candiago m.fl. 2022). Regionerna är
    # författade PDO-namn från pdo_info.csv.
    'DEU': {
        'nameSv': 'Tyskland', 'nameEn': 'Germany',
        'districts': {
            'mosel': {
                'nameSv': 'Mosel', 'nameEn': 'Mosel',
                'match': lambda n: n == 'Mosel',
                'subs': {}
            },
            'rheingau': {
                'nameSv': 'Rheingau', 'nameEn': 'Rheingau',
                'match': lambda n: n == 'Rheingau',
                'subs': {}
            },
            'rheinhessen': {
                'nameSv': 'Rheinhessen', 'nameEn': 'Rheinhessen',
                'match': lambda n: n == 'Rheinhessen',
                'subs': {}
            },
            'pfalz': {
                'nameSv': 'Pfalz', 'nameEn': 'Pfalz',
                'match': lambda n: n == 'Pfalz',
                'subs': {}
            },
            'baden': {
                'nameSv': 'Baden', 'nameEn': 'Baden',
                'match': lambda n: n == 'Baden',
                'subs': {}
            },
            'franken': {
                'nameSv': 'Franken', 'nameEn': 'Franken',
                'match': lambda n: n == 'Franken',
                'subs': {}
            },
            'nahe': {
                'nameSv': 'Nahe', 'nameEn': 'Nahe',
                'match': lambda n: n == 'Nahe',
                'subs': {}
            }
        }
    },
    'AUT': {
        'nameSv': 'Österrike', 'nameEn': 'Austria',
        'districts': {
            'wachau': {
                'nameSv': 'Wachau', 'nameEn': 'Wachau',
                'match': lambda n: n == 'Wachau',
                'subs': {}
            },
            'kamptal': {
                'nameSv': 'Kamptal', 'nameEn': 'Kamptal',
                'match': lambda n: n == 'Kamptal',
                'subs': {}
            },
            'kremstal': {
                'nameSv': 'Kremstal', 'nameEn': 'Kremstal',
                'match': lambda n: n == 'Kremstal',
                'subs': {}
            },
            'weinviertel': {
                'nameSv': 'Weinviertel', 'nameEn': 'Weinviertel',
                'match': lambda n: n == 'Weinviertel',
                'subs': {}
            },
            'burgenland': {
                'nameSv': 'Burgenland', 'nameEn': 'Burgenland',
                'match': lambda n: n == 'Burgenland',
                'subs': {}
            },
            'steiermark': {
                'nameSv': 'Steiermark', 'nameEn': 'Styria',
                'match': lambda n: n == 'Steiermark',
                'subs': {}
            },
            'niederoesterreich': {
                'nameSv': 'Niederösterreich', 'nameEn': 'Lower Austria',
                'match': lambda n: n == 'Niederösterreich',
                'subs': {}
            },
            'wien': {
                'nameSv': 'Wien', 'nameEn': 'Vienna',
                'match': lambda n: n == 'Wien',
                'subs': {}
            }
        }
    },
    'GRC': {
        'nameSv': 'Grekland', 'nameEn': 'Greece',
        'districts': {
            'santorini': {
                'nameSv': 'Santorini', 'nameEn': 'Santorini',
                'match': lambda n: n == 'Σαντορίνη',
                'subs': {}
            },
            'nemea': {
                'nameSv': 'Nemea', 'nameEn': 'Nemea',
                'match': lambda n: n == 'Νεμέα',
                'subs': {}
            },
            'patra': {
                'nameSv': 'Pátra', 'nameEn': 'Pátra',
                'match': lambda n: n == 'Πάτρα',
                'subs': {}
            },
            'naoussa': {
                'nameSv': 'Náoussa', 'nameEn': 'Náoussa',
                'match': lambda n: n == 'Νάουσα',
                'subs': {}
            },
            'amyntaio': {
                'nameSv': 'Amýntaio', 'nameEn': 'Amýntaio',
                'match': lambda n: n == 'Αμύνταιο',
                'subs': {}
            },
            'rapsani': {
                'nameSv': 'Rapsáni', 'nameEn': 'Rapsáni',
                'match': lambda n: n == 'Ραψάνη',
                'subs': {}
            },
            'mantinia': {
                'nameSv': 'Mantinía', 'nameEn': 'Mantinía',
                'match': lambda n: n == 'Μαντίνεια',
                'subs': {}
            }
        }
    },
    'HUN': {
        'nameSv': 'Ungern', 'nameEn': 'Hungary',
        'districts': {
            'tokaj': {
                'nameSv': 'Tokaj', 'nameEn': 'Tokaj',
                'match': lambda n: 'Tokaj' in n,
                'subs': {}
            },
            'eger': {
                'nameSv': 'Eger', 'nameEn': 'Eger',
                'match': lambda n: n.startswith('Eger'),
                'subs': {}
            },
            'villany': {
                'nameSv': 'Villány', 'nameEn': 'Villány',
                'match': lambda n: n.startswith('Villány'),
                'subs': {}
            },
            'badacsony': {
                'nameSv': 'Badacsony', 'nameEn': 'Badacsony',
                'match': lambda n: n.startswith('Badacsony'),
                'subs': {}
            },
            'balatonfured': {
                'nameSv': 'Balatonfüred-Csopak', 'nameEn': 'Balatonfüred-Csopak',
                'match': lambda n: 'Balatonfüred' in n or n.startswith('Csopak'),
                'subs': {}
            },
            'szekszard': {
                'nameSv': 'Szekszárd', 'nameEn': 'Szekszárd',
                'match': lambda n: n.startswith('Szekszárd'),
                'subs': {}
            },
            'somlo': {
                'nameSv': 'Somló', 'nameEn': 'Somló',
                'match': lambda n: n.startswith('Somló'),
                'subs': {}
            }
        }
    }
}

COUNTRY_CODE_BY_PDOID = {'IT': 'ITA', 'ES': 'ESP', 'PT': 'PRT', 'DE': 'DEU', 'AT': 'AUT', 'GR': 'GRC', 'HU': 'HUN'}

def simplify_ring(coords, max_pts=60):
    """Ta med var N:e punkt."""
    if len(coords) <= max_pts:
        return coords
    step = max(1, int(len(coords) / max_pts))
    out = coords[::step]
    if list(out[-1]) != list(coords[-1]):
        out = list(out) + [list(coords[-1])]
    return [list(p) for p in out]

def simplify_geo(g):
    if g['type'] == 'Polygon':
        return {'type': 'Polygon', 'coordinates': [simplify_ring(ring) for ring in g['coordinates']]}
    elif g['type'] == 'MultiPolygon':
        return {'type': 'MultiPolygon', 'coordinates': [[simplify_ring(ring) for ring in poly] for poly in g['coordinates']]}
    return g

def to_wgs84(g):
    """Transformera EPSG:3035 → EPSG:4326."""
    def _tfm(x, y, z=None):
        lon, lat = proj.transform(x, y)
        return (lon, lat)
    s = shape(g)
    out = transform(_tfm, s)
    return mapping(out)

def main():
    # Läs PDO namn.
    pdo_names = {}
    with open('/tmp/pdo_info.csv', encoding='utf-8-sig') as f:
        r = csv.DictReader(f)
        for row in r:
            pdo_names[row['PDOid']] = row['PDOnam']

    # Läs polygoner.
    polygons_by_name = defaultdict(list)
    country_by_name = {}
    with fiona.open('/tmp/eu_pdo.gpkg') as src:
        for feat in src:
            pdoid = feat['properties']['PDOid']
            name = pdo_names.get(pdoid)
            if not name:
                continue
            country_prefix = pdoid.split('-')[1]  # 'IT', 'ES', 'PT' etc.
            country = COUNTRY_CODE_BY_PDOID.get(country_prefix)
            if not country:
                continue
            polygons_by_name[(country, name)].append(feat['geometry'])
            country_by_name[name] = country

    print(f'PDO-polygoner: {sum(len(v) for v in polygons_by_name.values())}')

    out = {
        'note': 'ORDER 411c Punkt 2 (Anders 2026-12-27) — EU PDO-geodata från Candiago m.fl. (2022). Källa: Figshare-kollektion 10.6084/m9.figshare.c.5877659.v1. Licens: CC BY 4.0. Projektion: EPSG:3035 → EPSG:4326 (WGS84 lon/lat). Polygonerna är förenklade (var N:e punkt, upp till 60 pts/ring).',
        'source': {
            'citation': 'Candiago, S., Tscholl, S., Bassani, L., Fraga, H., Vigl, L.E. (2022). A geospatial inventory of regulatory information for wine Protected Designations of Origin in Europe. Scientific Data 9:394.',
            'doi': '10.1038/s41597-022-01513-0',
            'dataDoi': '10.6084/m9.figshare.c.5877659.v1',
            'license': 'CC BY 4.0'
        },
        'countries': {}
    }

    def find_polygon(country, matcher):
        for (c, name), geoms in polygons_by_name.items():
            if c == country and matcher(name):
                # Slå ihop om flera.
                if len(geoms) == 1:
                    return name, geoms[0]
                # MultiPolygon-aggregat.
                coords = []
                for g in geoms:
                    if g['type'] == 'Polygon':
                        coords.append(g['coordinates'])
                    elif g['type'] == 'MultiPolygon':
                        coords.extend(g['coordinates'])
                return name, {'type': 'MultiPolygon', 'coordinates': coords}
        return None, None

    for country_code, info in HIERARCHY.items():
        districts_out = {}
        for d_id, d_info in info['districts'].items():
            name, geom = find_polygon(country_code, d_info['match'])
            if not geom:
                print(f'WARN: distrikt ej hittad: {country_code}/{d_id}')
                continue
            # Transformera och förenkla.
            wgs = to_wgs84(geom)
            simp = simplify_geo(wgs)
            district_out = {
                'nameSv': d_info['nameSv'],
                'nameEn': d_info['nameEn'],
                'g': simp,
                'subs': {}
            }
            for s_id, (s_name, _) in d_info['subs'].items():
                def mk_matcher(name_target):
                    return lambda n: n == name_target
                sname, sgeom = find_polygon(country_code, mk_matcher(s_name))
                if not sgeom:
                    print(f'  WARN: underdistrikt ej hittad: {country_code}/{d_id}/{s_id} ({s_name})')
                    continue
                district_out['subs'][s_id] = {
                    'nameSv': s_name,
                    'nameEn': s_name,
                    'g': simplify_geo(to_wgs84(sgeom))
                }
            districts_out[d_id] = district_out
        out['countries'][country_code] = {
            'nameSv': info['nameSv'],
            'nameEn': info['nameEn'],
            'districts': districts_out
        }

    Path(OUT).parent.mkdir(parents=True, exist_ok=True)
    with open(OUT, 'w') as f:
        json.dump(out, f)
    size = Path(OUT).stat().st_size
    print(f'Skrivet: {OUT} ({size // 1024} kB)')
    for cc, c in out['countries'].items():
        subs = sum(len(d['subs']) for d in c['districts'].values())
        print(f'  {cc}: {len(c["districts"])} distrikt, {subs} underdistrikt')

if __name__ == '__main__':
    main()
