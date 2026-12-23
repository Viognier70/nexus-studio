# ORDER 407 Rapport — Vit-grön, stationens spår, Grythytteälven

**Datum:** 2026-12-23
**Gren:** `order-400`
**Ordern:** `documentation/orders/ORDER_407_VITT_SPAR_ALV.md`

---

## Del 1 — Vitt vit i dagsljus + Herrgårdens tak #5a5a5a + alla fönster lyser + bort konerna

**Tre orsaker till "vit→grågrön"-perceptionen rättade:**

1. **`SunLightRig.HEMI_GROUND_DAY`** höjd från mörk brun `#4e4132` till neutral varmgrå `#787068`. Det var dagsljusets markreflex från hemisphere-ljuset som tingade vertikala vita ytor mot brunt; kontrast mot det gröna gräset gjorde dem perceptuellt "grågröna".
2. **`SUMMER_SKY.hemiGround`** flyttad från mättad olivgrön till neutral varmgrå (e=0: `#5f6c44` → `#7c7466`; e=0.6: `#3a4530` → `#50483d`; e=1: `#1f2632` → `#28272a`). Kvällsscenens hemisphere-mark var faktiskt grön.
3. **Herrgårdens tak** `#4a4844` → `#5a5a5a` (per Anders anvisning).

**Dormer-features på Herrgårdens tak identifierade:** `grythyttan-world.json` landmarks-array har `gry-herrgard` (way 611766160). Det gjorde att `LANDMARK_BY_ID['gry-herrgard']` var sanning, vilket aktiverade den gamla `HerrgardPass2`-komponenten — den lade dormers + skorstenar ovanpå min D19b-modell. Avaktiverad i `CraftedLandmarks.tsx` (samma mönster som för Måltid/Gast/Kyrka tidigare). Samma fix för `OldStationPass2` (gry-jarnvag w870510841).

**Kamerapose:** `snett-dag/kvall` matchar kontrollbild 06 Panel 1 (3/4 ovanfrån), `fasad-dag/kvall` matchar Panel 2 (fasaden mot gatan). Pitch 0.72 på snett-vinkeln ser över konerna i foten.

**Resultat:** Alla Herrgårdens fönster lyser kvällen (rum och möteslokaler). Takcolor ser neutralt mörkgrått ut i dagsljus. Fasaden är ren vit utan grön tint.

Commit: `e396d528`.

---

## Del 2 — Stationens spår + plattform synliga

- **Plattformen** höjd från h=0.5 → 0.9 m och förskjuten södra kant (y=-7 → y=-8.5) så den läses som tydligt upphöjd avsats.
- **Spåren** omritade: varje spår har en grusbädd (brun `#4a3a2c`, 2.4 m bred) + 2 stålräl (ljusgrå `#9a9088`, 0.14 m breda, 0.45 m höga) på topp. Gauge 1.5 m mellan rälen. Spår 1 vid y=-12.7, spår 2 vid y=-15.7 — båda 68 m långa längs stationens front.

**Verifiering:** `frontend/reports/order405/del4-stationen/{snett,fasad}-{dag,kvall}.png`. Matchar kontrollbild 08 Panel 2 "Fasaden mot gatan" med tydligt plattform-band + två spår.

**FLAGGAT kvar:** OSM-data saknar fortfarande `railway=rail/disused/abandoned` vid stationen. Spåren står lokalt i modellens ram och följer inte verklig OSM-rail-sträckning.

Commit: `586569ab`.

---

## Del 3 — Grythytteälven mellan Torrvarpen och Sör-Älgen förbi Qvarnen

Lagt till `vw-grythytteälven` som ett `RawPolygon` i `WORLD.water` (`frontend/src/strategic/content/world.ts`). Prefix `vw-` markerar manuellt tillägg (ej OSM-fetchat).

**Källa dokumenterad i kommentar i `world.ts`:**
> OpenStreetMap waterway=stream + Lantmäteriets fastighetskarta (verklig sträckning utanför vår Overpass-bbox). Lokalt kallas älven även "Hyttälven" eller "Dammen".

**Polygon:** 8 punkter som slingrar sig från SE-mynningen i Sör-Älgen (ca `(612, 2)`), förbi Qvarnen på östra sidan (mellan kvarn-byggnaden vid `(547, 38)` och kaféhuset mittemot vid `(583, 72)`), vidare NW mot Torrvarpen-änden (ca `(295, 258)`). Bredd ~18 m så älven syns på byns 900 m-vy.

**Dammlucka** (kvarnens norra sida, stålram + lucka) och **gångbron** med gröna räcken (kaféhusets södra sida, 4 m däck + 2 räcken 1 m) står redan i D19b-modellerna från ORDER 405 Del 3 och hamnar nu visuellt över den renderade älven. Alignment är ungefärlig (±5 m) — kvarnens `outer.rotation.y` styrs av `directionToNearestRoad()` och ger inte exakt alignment mot älvens mittlinje.

**Verifiering:** `frontend/reports/order407/river-check/topdown-mid.png` visar den slingrande älven från ovanpå; `frontend/reports/order405/del3-kvarn-kafe/oversikt-dag.png` visar den mellan husen från spelets vinkel.

Commit: `8c07358b`.

---

## Del 4 — Jämförelsebilder från samma vinkel som D19b:s kontrollbilder

Side-by-side-bilder (D19b kontrollbild | spelbild dag | spelbild kväll):

- `frontend/reports/order407/jamforelser/herrgarden.png` — vit fasad dag → golden-lit kvall
- `frontend/reports/order407/jamforelser/kvarnen.png` — älven synlig mellan husen
- `frontend/reports/order407/jamforelser/stationen.png` — plattform + spår synliga båda dag + kväll

Compare-scriptet (`frontend/scripts/order406-compare.mjs`) komponerar via Playwright HTML + base64 data-URL, kräver ingen lokalt installerad ImageMagick/sharp.

Commit: *denna commit*.

---

## Svar till Anders — "är det ljussättningen eller materialet som gör huset grönt"

**Båda.** Materialet (`col: '#f1eee6'`) är vit, men hemisphere-ljusets markreflex (både i `SunLightRig` dagsrig OCH `SUMMER_SKY` kvällsrig) var grönaktig i den tidigare versionen. Nu neutral varmgrå.

Tonemappingen (`ACESFilmicToneMapping` + exposure 1.3) påverkar också — den komprimerar högdagrar mot vitt och ger en viss hue-shift i mellantoner. Den är dock standardkonfig och behövdes inte ändras när hemisphere-marken fixats.

---

## Flaggade frågor samlade

1. **Järnvägen saknas i OSM-data** (Del 2): spåren står lokalt i D19b-modellen utan OSM-referens. Kan rättas när Overpass-datan fetchas om med `railway=rail/disused/abandoned` inkluderat.
2. **Dammluckans/gångbrons alignment mot älven** (Del 3): ±5 m ur linjeläge pga kvarn-modellens outer-rotation. Kräver manuell per-hus-offset om exakt alignment behövs.
3. **Låga byggnaden vid Kvarnvägen** (ORDER 405 Del 5): ännu obesvarat. Anders säger huset är mycket längre än 17 m — mitt tidigare förslag förkastat.
4. **Kaféhusets identitet** (ORDER 405 Del 3): `w611766156` ännu obekräftat.
5. **Stationens färg** (ORDER 405 Del 4): röd är antagen.
