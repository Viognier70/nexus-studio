# Licenser och källor för jordgloben (ORDER 409 Del 5)

**Datum:** 2026-12-26. Ägare: Claude. Granskas av Anders innan dataset införs i spelet.

Anders beslut i ORDER 409 Del 5:
> "Kartdata: Landsgränser från Natural Earth. EU:s ursprungsbeteckningar
> för vin från den öppna geodatabasen av Candiago m.fl. (2022, Scientific
> Data, doi:10.1038/s41597-022-01513-0). **Kontrollera licensen** innan
> datan används och redovisa den i rapporten och i LICENSES.md. USA:s
> vinområden från UC Davis AVA-projektet (licens CC0). För övriga länder:
> leta upp öppna data land för land och redovisa vad som finns och med
> vilken licens. Där inga öppna geodata finns ritas områdena in efter de
> officiella dokument som definierar dem."

## JavaScript-bibliotek (iter 6, Anders 2026-12-26: `d3-geo: ja`)

| Bibliotek | Version | Licens | Notering |
|---|---|---|---|
| `d3-geo` | ^3.1.2 | ISC — © Mike Bostock, 2010-2024 | Används för ortografisk projektion i zoom-vyn (D21 del 3 v3 följer samma projektion). Prototypen använde `d3-geo.min.js` direkt; vi använder npm-paketet. |
| `d3-array` | ^3.2.5 | ISC — © Mike Bostock, 2010-2024 | Dependency via `d3-geo`. |
| `@types/d3-geo` | ^3.1.1 | MIT | TypeScript-typer, DefinitelyTyped. |

ISC-licensen återges i `node_modules/d3-geo/LICENSE` + `node_modules/d3-array/LICENSE`. Båda är i praktiken ekvivalenta med 2-clause BSD och är kompatibla med spelets övriga licenser. Krediteringen görs i spelets "Om"-panel (ORDER 101) tillsammans med övriga tredjeparts-bibliotek.

## Dataset — status och licens

| Källa | Täcker | Licens | Hämtat? | Noteringar |
|---|---|---|---|---|
| Natural Earth `admin_0_countries` | Alla länder (landsgränser) | Public domain (CC0) | **Ej hämtat än** | https://www.naturalearthdata.com/ — 1:10m, 1:50m, 1:110m. Vi använder 1:50m för jordgloben; 1:110m för zoomad-ut-vy. |
| Candiago m.fl. 2022 EU ursprungsbeteckningar | EU-länder (DOP + IGP) | **FLAGGAD: licens behöver verifieras** | **Ej hämtat än** | DOI: 10.1038/s41597-022-01513-0. Scientific Data brukar vara CC-BY 4.0 men dataset-licensen anges per artikel. Kolla *Code availability* + *Data availability*-sektionen. |
| UC Davis AVA-projektet | USA (AVA-gränser) | CC0 | **Ej hämtat än** | https://avaproject.ucdavis.edu/ — officiellt CC0 enligt projektets README. |
| Wine Australia GI-kartor | Australien | **FLAGGAD: licens behöver verifieras** | **Ej hämtat än** | https://www.wineaustralia.com/labelling/register-of-protected-gis-and-other-terms — regeringsdata; ofta tillåtet med attribution men villkoren varierar. |
| New Zealand GIs Register | Nya Zeeland | **FLAGGAD: licens behöver verifieras** | **Ej hämtat än** | IPONZ register; kolla terms of use. |
| Sydafrika Wine of Origin | Sydafrika | **FLAGGAD: licens behöver verifieras** | **Ej hämtat än** | SA Wine Industry Information & Systems — typiskt CC-BY-SA. |
| Övriga länder (Sydamerika, Asien, Afrika utom ZA, Osten-Europa) | Övriga vinländer | **FLAGGAD: öppna data saknas för många regioner** | **Ej hämtat än** | Där inga öppna geodata finns: ritas efter de officiella dokument som definierar ursprungsbeteckningen (gränsbeskrivning, kommuner, orter, vattendrag). Märks `polygon.approximate: true`. Kommersiella vinatlaser spåras inte av. |

## Hantering i koden

- Varje `Region` i `frontend/src/strategic/content/practice/jordglob/` har ett `sources`-fält (array av strängar som refererar till raderna i denna fil).
- `polygon.approximate: true` när gränserna är handritade efter textbeskrivning.
- Attribution-text visas i spelets "Om"-panel (ORDER 101) tillsammans med de övriga tredjeparts-källorna.

## Att göra innan geodata införs

1. Verifiera licensen för Candiago m.fl. 2022 (öppna datafilen, läsa README/LICENSE).
2. Verifiera licensen för Wine Australia-kartorna, NZ GIs, SA WofO.
3. Hämta Natural Earth `admin_0_countries` 1:50m och 1:110m som GeoJSON.
4. Konvertera till en komprimerad binärformat (TopoJSON eller MVT) så jordgloben kan rendera 30+ fps.
5. Simplifiera geometrier (Visvalingam-Whyatt eller Douglas-Peucker) så filstorlek + render blir OK på mobil.
6. Redovisa alla licenser i `documentation/architecture/LICENSES.md` + `About`-panelen.

## Tredje-parts inkludering

**Kommersiella vinatlaser och kartor från utbildningsföretag spåras inte av.** Allt innehåll ritas från offentliga källor eller egna egna skisser efter officiella dokument.

**Ingen text från vinskolornas utbildningsmaterial kopieras.** Frågor och förklaringar skrivs i egna formuleringar.
