# Licenser och källor för jordgloben (ORDER 409 Del 5, ORDER 411 Del D, ORDER 412 Del 4 + Punkt 10)

**Datum:** 2026-12-28 (uppdaterad för ORDER 412 Punkt 10 — AUS verifierad
som CC BY 4.0). Ägare: Claude. Granskas av Anders innan dataset införs i spelet.

## ORDER 412 Punkt 10 (Anders 2026-12-28) — Omlicenskontroll

Djupare licenssök via Wine Australia Open Data Hub, GitHub-mirrors och
regeringssidor för AUS/NZL/ZAF/CHL/ARG:

| Land | Resultat 2026-12-28 | Källa | Licens | Åtgärd |
|---|---|---|---|---|
| **Australien** | **CC BY 4.0 verifierad** | Wine Australia Open Data Hub (wineaustralia-opendata-wineaustralia.hub.arcgis.com); GitHub-mirror CollabricultureOrg/geographical-indications-of-australia | **CC BY 4.0** | **KAN INFÖRAS** — attribution "GI-gränser från Wine Australia, CC BY 4.0" |
| Nya Zeeland | Fortfarande FLAGGAD | IPONZ GI-register (XLSX med boundary-koordinater); LINZ landcover CC BY 4.0 — men GI-boundaries från IPONZ har ingen explicit öppen licens | Crown Copyright (default) | FLAGGAD |
| Sydafrika | Fortfarande FLAGGAD | VinPro/SAWIS WofO Feature Service (6 nivåer, EPSG:4326) | Ingen explicit licens | FLAGGAD |
| Chile | Fortfarande FLAGGAD | IDE Chile / IGM adm.gränser (öppna); SAG DO-boundaries — ingen öppen CC BY-shapefile hittad | Decreto 464 i text | FLAGGAD |
| Argentina | Fortfarande FLAGGAD | INV tabulära dataset CC BY 4.0 (datos.gob.ar); IG/DOC-polygoner — inte öppen geojson | Blandat (tabular öppen, geodata nej) | FLAGGAD |

### Rekommendation Punkt 10

**Australien** kan läggas in direkt — datan är öppen (CC BY 4.0), källan är
officiell (Wine Australia Open Data Hub + GitHub-mirror), och mönstret
från EU PDO + UC Davis AVA går att återanvända för nedladdning +
GeoJSON-konvertering + integration i `JordglobView.tsx` /
`CountryDistricts.tsx`. Själva datapipelinen (ladda ner shapefile/geojson,
förenkla polygoner, normalisera egenskapsnamn, generera svenska + engelska
display-namn) är en följdorder i stil med `scripts/order411c-build-eu-regions.py`.
Infördes INTE i denna order — att pulla datasetet + köra pipeline är inte
en lätt commit på natten; **FLAGGAD som "redo för följdorder".**

**NZL, ZAF, CHL, ARG** förblir FLAGGADE tills Anders eller en jurist
verifierar licensen direkt med myndigheterna (eller tills en CC BY-mirror
hittas på GitHub/HDX/dataportaler).

Spärr: inga kommersiella atlaser (WSET, CMS, AIS) kopieras eller ritas av.

---

## ORDER 412 Del 4 (Anders 2026-12-27) — nya länder (originalanteckningar)

## ORDER 412 Del 4 (Anders 2026-12-27) — nya länder

**Tyskland, Österrike, Grekland och Ungern** använder samma Candiago-dataset
(CC BY 4.0) som Italien, Spanien och Portugal — införda i
`frontend/src/strategic/content/practice/jordglob/data/eu-regions.geo.json`
via `scripts/order411c-build-eu-regions.py`.

**Australien, Nya Zeeland, Sydafrika, Chile och Argentina** — licensstatus
nedan efter licenssök via respektive myndighets sidor + den argentinska
öppna dataportalen (ORDER 412 Del 9, 2026-12-28). Där licensen inte går
att verifiera från myndighetens publika sidor flaggas landet och geodata
införs inte i den här ordern.

- **Wine Australia GI-register** (https://www.wineaustralia.com/labelling/register-of-protected-gis-and-other-terms):
  registret administreras under Wine Australia Regulations 2018 (Commonwealth
  of Australia). GI-gränserna publiceras i register-sidorna men ingen explicit
  öppen licens (CC BY, CC0 el. likn.) för geodatan hittades. Policyn för
  Commonwealth of Australia är ofta CC BY 4.0 men Wine Australia är en
  semi-statlig myndighet. **FLAGGAD: licensen behöver verifieras av Anders
  eller en jurist. Datan införs inte i Del 9.**
- **IPONZ (New Zealand GIs Register)** (https://www.iponz.govt.nz/get-ip/geographical-indications/):
  registret finns under Geographical Indications (Wine and Spirits)
  Registration Act 2006. Avgift för registrering 5 000 NZD. Ingen öppen
  licens för geodatan hittades; Crown Copyright gäller typiskt för
  .govt.nz-sidor, med CC BY 4.0 som default — men inget explicit för
  boundary-geodata. **FLAGGAD.**
- **SA Wine of Origin / SAWIS** (https://sawis.co.za/cert/about.php):
  SAWIS administrerar WofO-hierarkin (Greater Cape → 7 geografiska enheter
  → 6 regioner → 32 distrikt → 102 "wards") under Liquor Products Act 60 of
  1989. Gränserna är publika men ingen öppen licens för geodatan hittades
  på publika sidor. **FLAGGAD.**
- **SAG Chile** (Servicio Agrícola y Ganadero, https://www.sag.gob.cl/ambitos-de-accion/vinas-y-vinos):
  Decreto 464 definierar vinodlingszoner + denominación de origen. SAG
  certifierar export men ingen öppen shapefile/geojson för DO-gränserna
  hittades på publika sidor. **FLAGGAD.**
- **INV Argentina** (Instituto Nacional de Vitivinicultura): INV publicerar
  flera dataset under CC BY 4.0 via den argentinska öppna dataportalen
  (`datos.magyp.gob.ar`, `datos.gob.ar`), till exempel "Superficie implantada
  con viñedos" och "Elaboración de mostos y vino" — men dessa är
  **tabulära/statistiska**, inte polygon-geodata för IG- och DOC-gränser.
  För gränsdatan finns `argentina.gob.ar/inv/indicaciones-geograficas` som
  listar IG + DOC men inte som öppen geojson. Ett tredjepartsprojekt
  (WINE³ai, GPL-3.0) refererar till IGN Argentina + INV-registret — men
  det är inte en öppen primärkälla. **FLAGGAD** för boundary-geodata.

Spärr: inga kommersiella atlaser (WSET, CMS, AIS) kopieras eller ritas av.

## Sammanfattning Del 9

Ingen av AUS/NZL/ZAF/CHL/ARG har en verifierad öppen licens för
polygon-geodata som vi kan använda för zoom-vyn. Länderna står kvar som
"Kommer snart" i jordgloben. Anders bestämmer nästa steg:
- (a) Kontakta myndigheterna och be om data + licens,
- (b) Rita gränserna själva från officiella dokument (markerade
      `polygon.approximate: true`, per existerande policy),
- (c) Vänta med länderna tills öppna källor kommer.

## ORDER 411 Del D (Anders 2026-12-27) — verifierade licenser

**Candiago m.fl. 2022** (EU PDO-geodatabasen) är **CC BY 4.0**, verifierat
2026-12-27 på Figshare-kollektionen https://doi.org/10.6084/m9.figshare.c.5877659.v1
(resultat från websökning "figshare.c.5877659 license CC BY wine PDO"). Datan
tillåter alltså användning med källhänvisning. Vi använder PDO-regionerna från
Candiago och landsgränserna från **Natural Earth** (CC0) — eftersom
gränserna mellan länderna i Candiago-data är märkta © EuroGeographics.

Attribution i spelet: "Wine PDO-regioner från Candiago m.fl. (2022),
*Scientific Data* 9:394, doi:10.1038/s41597-022-01513-0, licens CC BY 4.0.
Landsgränser: Natural Earth (public domain)."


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
| Candiago m.fl. 2022 EU ursprungsbeteckningar | EU-länder (DOP + IGP) | **CC BY 4.0** (verifierad 2026-12-27) | **Kan användas med källhänvisning** | DOI (artikel): 10.1038/s41597-022-01513-0. DOI (data, Figshare-kollektion): 10.6084/m9.figshare.c.5877659.v1. Licensen är CC BY 4.0 — tillåter användning med attribution. Gränserna mellan länderna i artikeldatan är märkta © EuroGeographics — vi använder i stället Natural Earth för landsgränser (CC0) och Candiago-data bara för PDO-regionerna. |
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
