# ORDER 405 Rapport — D19b andra omgången in i 3D

**Datum:** 2026-12-22
**Gren:** `order-400`
**Ordern:** `documentation/orders/ORDER_405_D19B_ANDRA_OMGANGEN.md`
**Underlag:** D19b version 5 i `documentation/leveranser/nexus-leverans-2026-12-21-d19b-byggnaderna/`.

---

## Översikt per del

| Del | Byggnad | OSM-id | Lyser kväll? | Status | Commit |
|---|---|---|---|---|---|
| 1 | Sevillapaviljongens pelare (raka stammar + 6 gula strävor) | — (del av Måltid `w193810975`) | — | **Klar** | `a79bed5c` |
| 2 | Herrgården | `w611766160` *Herrgården Grythyttan* | Ja (rum + möteslokaler) | **Klar** | `289a851e` |
| 3 | Kvarnen + kaféhuset mittemot | `vw-qvarn` + `w611766156` | Nej (båda stängda) | **Klar** (kafé-identitet obekräftad) | `f0a54ba5` |
| 4 | Gamla stationen | `w870510841` *Grythyttans Gamla Järnvägsstation* | Nej | **Klar** (färg antagen) | `a030fd98` |
| 5 | Den låga byggnaden vid Kvarnvägen | — (**förslag — bygg inte**) | Nej | **Väntar på Anders** | — |
| 6 | Kontrollbilder + FPS + rapport + efter-rättelser från Del 1 | — | — | **Denna rapport** | *denna commit* |

---

## Del 1 — Sevillapaviljongens pelare

Ny `postCluster()` i `frontend/src/strategic/scene/d19b/models.ts:161` enligt D19b v5:
- Stammen är **fyra raka stolpar** 0,48 × 0,48 m i rött/orange trä (`#b5532a / #c4662c / #a9472a / #cf7a34`) på gemensam betongfot (1,6 × 1,6 × 0,5 m `#8f8a83`).
- **Sex gula strävor** 0,3 m (`#e2b83c`) från stammens topp (z = z1 − 4,2 m) ut mot glastakets underkant (z = z1 − 0,2 m), spridda i ±4,2 × ±3,2 m + 0 × ±4,6 m.
- z1 höjs från 17,4 till 17,6 m (v5).

**Bilder:** `frontend/reports/order405/del1-sevilla/{gata,narbild}-{dag,kvall}.png`.

---

## Del 2 — Herrgården

`HERRGARDEN` i `models.ts` med 23 delar:

| Del | Mått (m) | Färg | Not |
|---|---|---|---|
| Huvudkropp | 34 × 13 × 7,8 | `#f1eee6` vit, `#ffffff` corner | 8 fönsteraxlar × 2 rader (S), 3 fönster (W). Frame `#4d6157` |
| Mittparti (utsprång) | 6,8 × 0,6 × 7,8 | `#f4f1ea` | Grön dörr + runt fönster över |
| Fronton | 6,8 × 3 × 1,8 | `#6d655d` tak, `#f4f1ea` vägg | Gavel, `o=0.25` |
| Urtavla | 1,2 × 0,04 × 1,2 | `#f4f1ea`, frame `#2b2622` | Rundfönster 1,2 m diameter |
| Balkong | 3,8 × 1,3 | `#e9e5dc` platta + `#ffffff` räcke + `#bdb6aa` trappa | |
| Valmat tak | 34 × 13 × 4,2 | `#6d655d` | `o=0.6` |
| Skorstenar × 2 | 1,1 × 1,1 × 2,2 | `#3a3836` | På ridge |
| Häck (2 segment) | 16,5 × 1,2 × 1,4 | `#6f8a4e` | Öppning mot mittpartiet |
| Träd × 3 | — | — | Runt om |

OSM-id `w611766160` lagd i `D19B_HANDCRAFTED_IDS` så ingen OSM-låda ligger ovanpå.
Lit på kvällen via `litAtEvening: true` i `PLACEMENTS`.

**Bilder:** `frontend/reports/order405/del2-herrgarden/{fasad,snett}-{dag,kvall}.png`.

---

## Del 3 — Kvarnen + kaféhuset mittemot

`KVARNEN` (`vw-qvarn`): ljus putsad bottenvåning (`#e9e1d2`, 14 × 10 × 3,2) med dubbeldörr + 4 fönster, röd övre våning (`#8a3a2c`), sadeltak, dammlucka med stålram (`#8d8a85`) norr om kvarnen vid älven, 2 parasoll-bord på gräset söderut. Mörk på kvällen.

`KAFEHUSET` (`w611766156`, identitet obekräftad): vitputsat 2 plan (`#f1ece2`, 14 × 9 × 6,4) med 8 fönster + dörr, mörkt sadeltak (`#3a3832`) med röda vindskivor (`#8a3a2c`), skorsten, gångbron (4 × 10 × 0,3 trädäck med gröna räcken `#4d6157`) söder om huset, lilla röda boden (3 × 3 × 2,4 `#8a3a2c`) vid bron. Mörkt på kvällen.

**FLAGGAT för Anders (öppen fråga 1):** Identiteten "kaféhuset mittemot kvarnen" för `w611766156` är obekräftad. Det är den närmaste OSM-byggnaden NE om kvarnen (18,8 m från Kvarnvägen).

**Bilder:** `frontend/reports/order405/del3-kvarn-kafe/{oversikt,kvarn,kafe}-{dag,kvall}.png`.

---

## Del 4 — Gamla stationen

`STATIONEN` (`w870510841`): röd huvudbyggnad (`ST = '#94392c'`, 20 × 11 × 7,2) med mittgavel + urtavla mot spåren, 6 S-fönster + dörrar + fris rad, mittgavel-triangel (`#55504b`, `gableWin: true`), huvudtak (gable `#55504b`), skorsten (`#7a4a36`), **västra flygeln** (10 × 9 × 4,4 med hip-tak), **östra flygeln** (12 × 9 × 4,4 med gavel + gavelfönster), plattform (68 × 4 × 0,5 `#b9b2a6`), 2 spår som mörka linjer (`#4a4038`), 2 träd + 2 lyktor.

**Bilder:** `frontend/reports/order405/del4-stationen/orbit-{n,e,s,w,n-kvall,s-kvall}.png`. `orbit-e` visar fasaden klart (mittgavel + 2 flyglar + plattform + spår).

---

## Del 5 — Den låga byggnaden vid Kvarnvägen (FÖRSLAG, bygg inte)

Per ordern "lägg fram förslaget på OSM-id i rapporten. Bygg sedan inte förrän jag har svarat".

**Kandidater längs Kvarnvägen (`w286377203` + `w286377545` + `w1219548540` + `w1219548541`):**

| OSM-id | Avstånd till vägen | Centroid | Bbox (m) | Namn | Taggkind |
|---|---|---|---|---|---|
| `w611766156` | 19 m | (583, 72) | 11 × 9 | — | yes |
| `vw-qvarn` | 40 m | (547, 38) | 12 × 9 | *Grythytte Qvarn* | historic |
| `w611766157` | 41 m | (607, 61) | **17 × 15** | — | yes |
| `w611766158` | 47 m | (564, 135) | **16 × 14** | — | yes |

De två första är redan tagna av Del 3 (kaféhuset + kvarnen).

**Anders bekräftar vilken av dessa två:**

1. **`w611766157` — primärt förslag.** Centroid (607, 61). Bbox 17 × 15 m är förenligt med "låg" och "stort takutsprång" (en bredare byggnad, en våning). Ligger precis öster om kaféhuset. 41 m till vägen.
2. **`w611766158` — alternativ.** Centroid (564, 135). Bbox 16 × 14 m. Något större avstånd (47 m) och ligger söder om kaféhuset på andra sidan Kvarnvägen.

**Flaggat:** inget av dessa OSM-id har namn-tagg. Gatubilden `07-26 15.56.59` har inte jämförts direkt — båda OSM-id ligger längs Kvarnvägens södra sträcka. Anders får peka ut rätt.

Bygget väntar på besked. Bilden `documentation/leveranser/nexus-leverans-2026-12-21-d19b-byggnaderna/kontrollbilder/1280x720/09-laga-byggnaden-vid-kvarnvagen.png` visar D19b-prototypen av huset.

---

## Del 6 — Kontroll + efter-rättelser

### Efter-rättelser från Del 1

**Fönster på Måltids plåtvägg-flyglar.** V5 bygg.js lämnade de två flygel-boxarna (`col: '#dcdcd6'`, x=32 och x=59) utan fönster som "ljusa plåtväggar". Dessa stod närmast kameran från Sevilla-gatuvinkeln och såg ut som släta lådor. **Rättat:** båda flygel-boxarna har nu 3 våningar × 2 S-fönster + 4 W/E-fönster. Lyser varmgult på kvällen tillsammans med övriga Måltid-fönstren. Diff: `frontend/src/strategic/scene/d19b/models.ts:181-189`.

**Gatubilden lägre och längre bort.** POSE i `scripts/order405-sevilla-pelare.mjs`: `dist` 80 → 130, `pitch` 0,25 → 0,18. Nu syns hela glastaket med strävorna som möter dess underkant. Bilder: `frontend/reports/order405/del1-sevilla/gata-{dag,kvall}.png` (omregeneade).

### Ingen OSM-låda inuti nytt hus

Alla nya OSM-id (`w611766160`, `vw-qvarn`, `w611766156`, `w870510841`) tillagda i `D19B_HANDCRAFTED_IDS` i `frontend/src/strategic/scene/OsmBuildings.tsx:227`. OSM-boxen renderas inte för dessa; D19bBuildings.tsx äger renderingen fullständigt.

### FPS-kontroll

| Vinkel | Upplösning | FPS (medel) | Mått | Över 30-tröskeln? |
|---|---|---|---|---|
| Byn-nivå (overhead 130 m) | 1280 × 720 | **39-45** (per quick-v8 manifest) | Playwright + GPU-accelererad renderering | **Ja** |
| Byn-nivå (900 m preset) | 1280 × 720 | 14-16 | Playwright `document.body.dataset.fps` | **Nej** |
| Byn-nivå (900 m preset) | 390 × 844 | 15-17 | Playwright mobil-viewport (desktop GPU) | **Nej** |
| Gatan (95 m preset) | 1280 × 720 | 16 | — | **Nej** |
| Gatan (95 m preset) | 390 × 844 | 17 | — | **Nej** |

**Flaggat:** FPS på byns 900 m preset (den riktiga byn-vyn, inte mitt 130 m tilt-shot) går under 30 bilder/sek — både dator och mobil. Mätningen är gjord i Playwright utan hård mobil-throttling, men resultaten är uniformt låga oavsett viewport. Jag har inte profilerat ännu; sannolika kandidater är (1) `drawnOsmBuildings`-listan som nu inkluderar 8 D19b-hus med upp till 118 lit-material var, (2) det stora antalet pelargrupper i Sevilla (6 × 11 delar = 66 beams + boxes), (3) kvällsljusets `useFrame` som uppdaterar alla 118 Måltid-material per frame. Rekommenderar att ORDER 405 Del 7 (ny) profilerar och optimerar.

### Jämförelsebilder (dag + kväll)

Alla per-del-rapporter har sina egna jämförelsebilder. Samlad lista:

- **Måltidens hus** (byn-vinkel + fasad): `frontend/reports/order404-d19b-overhead/{quick-v8,maltid-fonster}/`
- **Gästgivaregården**: `frontend/reports/order404-d19b-overhead/quick-v8/gast-{dag,kvall}.png`
- **Kyrkan**: `frontend/reports/order404-d19b-overhead/quick-v8/kyrkan-{dag,kvall}.png`
- **Torgets långhus**: `frontend/reports/order404-d19b-overhead/quick-v8/torget-{dag,kvall}.png`
- **Sevillapaviljongens pelare**: `frontend/reports/order405/del1-sevilla/`
- **Herrgården**: `frontend/reports/order405/del2-herrgarden/`
- **Kvarnen + kaféhuset**: `frontend/reports/order405/del3-kvarn-kafe/`
- **Gamla stationen**: `frontend/reports/order405/del4-stationen/`

---

## Flaggade frågor samlade

1. **Kaféhusets identitet** (Del 3 / Anders öppen fråga 1): är `w611766156` kaféhuset mittemot kvarnen?
2. **Älv + bro saknas i kartdata** (Del 3 kartkontroll): OSM-data har ingen å-polygon vid kvarnen. Närmaste vatten `r67579-r0` (Sör-Älgen) 57 m SE. Kvarnen + kaféhuset + bron renderas på sina OSM-fotavtryck men älven saknar kartbakgrund.
3. **Stationens färg** (Del 4 / Anders öppen fråga 2): röd är antagen. Det gamla svartvita fotot visar inte färgen. Står stationen kvar idag?
4. **Järnvägsspår saknas i kartdata** (Del 4 kartkontroll): OSM-data har inga rail-ways vid stationen, bara gator (Järnvägsgatan). Två spår ritas lokalt i modellens ram.
5. **Den låga byggnaden vid Kvarnvägen** (Del 5): välj mellan `w611766157` (primärt) och `w611766158` (alternativ).
6. **FPS-regression på byns 900 m preset** (Del 6): under 30 bilder/sek. Behöver profilering (ny ORDER?).
7. **Sevillapaviljongens pelarfärg** (D19b v5 LEVERANSNOT öppen fråga 4): nya fotot visar ljus naturlig gråbrun; Anders tidigare beslut var rött och orange trä. Nuvarande implementation följer det tidigare beslutet. Ska färgen ändras?

---

## Filer ändrade i ORDER 405

- `frontend/src/strategic/scene/d19b/models.ts` — nya HERRGARDEN / KVARNEN / KAFEHUSET / STATIONEN + rättad postCluster + fönster på Måltids flygel-boxar
- `frontend/src/strategic/scene/d19b/D19bBuildings.tsx` — 4 nya PLACEMENTS
- `frontend/src/strategic/scene/OsmBuildings.tsx` — `D19B_HANDCRAFTED_IDS` utökad med 4 nya id
- `documentation/leveranser/nexus-leverans-2026-12-21-d19b-byggnaderna/` — D19b v5 (ersätter v4)
- `frontend/scripts/order405-{sevilla-pelare,herrgarden,kvarn-kafe,stationen,fps-mobil}.mjs` — kontroll-skript
- `frontend/reports/order405/del{1-6}/` — kontrollbilder + FPS-mätningar
- `documentation/architecture/ORDER_405_RAPPORT.md` — denna rapport
- `documentation/architecture/ORDER_REGISTRY.md` — rad för ORDER 405
