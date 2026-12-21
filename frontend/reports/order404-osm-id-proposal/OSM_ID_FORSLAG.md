# OSM-id-förslag — campus-paviljongen och torgets fyra hus

ORDER 404 Del 3, D19b-mappning. Anders bekräftar innan jag bygger.

Koordinater är i OSM-lokal frame (`frontend/src/strategic/data/grythyttan-world.json`,
x öster, y söder). Måtten är OBB-bbox (längsta × vinkelrätt).

## Campus-paviljongen (D19b `M.campus`)

Modellen: 62 m lång L-form med tre flyglar + två små lanterniner. Gatubilden
leverantören refererar till är `grythyttan bilder/Skärmavbild 2026-07-26 kl. 15.56.59.png`
från Kvarnvägen. Modellens total-bbox är **62 × 29 m** inklusive den vinklade
flygeln. Ingen enskild OSM-byggnad kring Måltidens hus matchar ensam detta
mått — kandidaterna är **mindre än modellen** och sannolikt bara en flygel
av en större grupp.

| OSM-id | Storlek | Centrum | Kommentar | Kartbild |
|---|---|---|---|---|
| `w611766157` | 16,8×14,5 m | (608, 61) | Närmast Måltidens hus (142 m), större av småhusen | ![](w611766157.svg) |
| `w611766156` | 10,8×9,3 m | (584, 72) | Precis norr om Måltidens hus | ![](w611766156.svg) |
| `w611766155` | 14,1×12,3 m | (630, 52) | Öster om Måltidens hus | ![](w611766155.svg) |
| `vw-qvarn` | 12,0×9,0 m | (548, 39) | Grythytte Qvarn (handcrafted), 114 m från Måltidens hus | ![](vw-qvarn.svg) |

**Rekommendation:** campus-paviljongen tycks vara en EGEN struktur som inte
finns som ritad OSM-byggnad — den kan vara en sammansmältning av flera
små kartbyggnader runt Måltidens hus, eller en nybyggd pavilonsekvens som
OSM inte har rittat. Innan vi bygger den i 3D behöver vi antingen:

1. **Ritas som egen landmark** utan OSM-koppling — placerad på en vald
   koordinat (t.ex. gatunivå norr om Måltidens hus, vid 584, 72).
2. **Mappas till w611766155+156+157 tillsammans** — tre OSM-byggnader
   grupperas till en modell. Teknisk förändring i D19bBuildings (gruppera
   flera ids per modell).
3. **Paus tills Design bekräftar** vilket hus det är på gatubilden.

Vilken vill du?

## Torgets fyra hus (D19b `M.torget`)

Modellen innehåller fyra byggnader i rad längs torget:

- **Vita huset** (x=0–14, 2 plan, grått sadeltak + skorsten) — 14×10 m
- **Kaféhuset Guldkringlan** (x=18–34, röd, 3 plan, vita lister) — 16×11 m
- **Lanthandeln Skolgatan 4** (x=38–60, L-form: 14×9 + 22×6) — 22×9 m
- **Det långa röda huset Skolgatan 5** (x=64–88, sadeltak) — 24×8 m

### Kaféhuset (Guldkringlan) — **mappningen är klar**

| OSM-id | Storlek | Centrum | Belägg | Kartbild |
|---|---|---|---|---|
| `w869907962` | 50,9×16,8 m | (14,9, 32,2) | Landmark `gry-kringlan` vid pos (31,6, 27,6) ligger INUTI denna byggnad; samma byggnad rymmer också `gry-cornelis` (-3,8, 33,1) och `gry-antik` (12,0, 29,6) per `grythyttan-world.json` | ![](w869907962.svg) |

**Rekommendation:** `w869907962` är *långhuset* som innehåller Guldkringlan,
Cornelis och Antikvariatet (per kommentaren i `src/strategic/content/world.ts`
och landmark-positionsdata). D19b:s "kaféhus" avser Guldkringlan-delen av
detta hus. Jag rekommenderar att vi bygger HELA långhuset från D19b:s
"kaféhus"-modell, och accepterar att detta rymmer flera verksamheter.

### Lanthandeln (Skolgatan 4) — **osäker**

| OSM-id | Storlek | Centrum | Kommentar | Kartbild |
|---|---|---|---|---|
| `w869907965` | 38,8×20,3 m | (95,7, 24,5) | Stor byggnad nordöst om torget, matchar L-formen | ![](w869907965.svg) |
| `w869907977` | 14,0×34,8 m | (54,3, -5,2) | Lång N-S-byggnad söder om torget | ![](w869907977.svg) |

**Rekommendation:** `w869907965` matchar L-formen (20×39 m ≈ 22×9 + 14×9 i
vinkel). Jag föreslår att vi testar denna mappning.

### Vita huset och det långa röda huset — **osäker**

| OSM-id | Storlek | Centrum | Kommentar | Kartbild |
|---|---|---|---|---|
| `w869907976` | 12,4×9,9 m | (66,2, 6,3) | Litet hus söder om torget, 12×10 matchar "vita huset" | ![](w869907976.svg) |
| `w193810973` | 12,2×9,1 m | (88,4, 0,4) | Också 12×9, öster om torget | ![](w193810973.svg) |
| `w193810935` | 10,1×18,3 m | (75,7, -2,7) | Lång N-S, 18 m = kandidat för "långa röda" | ![](w193810935.svg) |
| `w869907963` | 10,8×38,5 m | (45,3, 46,9) | Lång N-S, 38 m — matchar "långa röda" bättre | ![](w869907963.svg) |

**Rekommendation:**
- **Vita huset:** `w869907976` (12×10 m, söder om torget — rätt storlek, rätt läge)
- **Långa röda:** `w869907963` (10×38 m, 24 m långt finns inte exakt, men 38 m
  matchar bäst; eller `w193810935` 18 m lång)

### Sammanfattning för bekräftelse

| D19b-del | Förslag OSM-id | Status |
|---|---|---|
| Vita huset | `w869907976` | Osäker, be bekräftelse |
| Kaféhuset Guldkringlan | `w869907962` | **Säker** (via landmark-position) |
| Lanthandeln | `w869907965` | Osäker |
| Långa röda huset | `w869907963` eller `w193810935` | Osäker |
| Campus-paviljongen | **Inget enskilt id passar**, föreslår "egen landmark" eller "grupp av w611766155/156/157" | Beslut krävs |

**Säg vilka mappningar du godkänner, så bygger jag dem i D19bBuildings.**
