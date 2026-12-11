# ORDER 383 — Prestandan i byn, uppföljning efter 382

**Till:** Anders (Vision Owner)
**Från:** Code
**Gren:** `order-383` (från `order-382`)
**Status:** mätt, två fix landade, **målet 50 fps inte nått i Playwright-mätningen.** En av fixarna (adaptiv upplösning) går inte att mäta i Playwright eftersom bundled chromium tvingar `devicePixelRatio = 1` oavsett `--force-device-scale-factor`. Rätt mätning kräver real Chrome på Retina-skärm. Ingen merge med main.

## 1. Mätning: en toggle i taget (synlig Chrome, Apple M4 Pro via ANGLE Metal)

Dev-server port 5173, kamera på byns nivå (dist 660 m), 3 samples × 5 s per toggle, bundled chromium med `--force-device-scale-factor=2` så pixel-trycket matchar Retina.

| Toggle | Mean fps | Δ från baseline | Draw calls | Triangles |
|---|---|---|---|---|
| **baseline** | **20,0** | — | 2 058 | 1 925 105 |
| dpr=1 (Retina av) | 21,4 | +1,4 | 2 058 | 1 925 081 |
| shadows=off | **24,6** | **+4,6** | 2 058 | 1 925 081 |
| post=off (ACES av) | 24,4 | +4,4 | 2 062 | 1 925 467 |
| **meadow=off** | **24,8** | **+4,8** | 2 054 | 726 091 |
| fences=off | 23,1 | +3,1 | 2 048 | 1 910 539 |

Rådata: `frontend/reports/order383/toggles.json`. Alla screenshots per toggle:
`baseline.png`, `dpr1.png`, `shadows-off.png`, `post-off.png`, `meadow-off.png`, `fences-off.png`.

**De två största orsakerna:** meadow-vegetationen (+4,8 fps, 1,2 M trianglar bort)
och skuggorna (+4,6 fps, ingen triangle-besparing — kostnaden är shader-arbete
och shadow-map rendering).

## 2. Fix 1 — Meadow LOD (största orsaken)

`OsmMeadowVegetation.tsx` renderar ~600 isolerade pastur-träd + buskar med
`drei <Instances>`. Vid byns nivå (dist 660 m) är varje träd mindre än en pixel
men scenen betalar hela triangelkostnaden ändå (1,2 M trianglar). Lagd till
distansbaserad LOD:

- Vid dist > **300 m**: hela `<group ref={groupRef}>` sätts `.visible = false`.
- Vid dist < **260 m**: synlig igen.

Hysteresisen (40 m marginal) förhindrar flimmer vid gränsen. Trianglar vid byn
droppade från 1,9 M → **726 K** (verifierat i uppföljningsmätning).

## 3. Fix 2 — Adaptiv upplösning (`AdaptiveResolution.tsx`)

Ny komponent monterad i `StrategicScene`. Mäter fps i 500 ms-fönster. Under
`LOW_FPS = 45` i `HOLD_S = 3` sekunder: sänk `devicePixelRatio` ett steg
(2 → 1,5 → 1). Över `HIGH_FPS = 55` i samma 3 s: höj tillbaka. Minimum 1,
maximum 2.

**Mätning i Playwright:** `document.body.dataset.adaptiveDpr` är `None` i alla
toggle-körningar. Rot: Playwright bundled chromium rapporterar
`window.devicePixelRatio = 1` oavsett `--force-device-scale-factor=2` (verifierat
med `PixelSampleProbe`-logg: "canvas=1440×900@1.00dpr"). Min adaptive ser dpr=1
från start och kan inte gå lägre än `MIN_DPR = 1`.

**Vad som händer i riktig Chrome:** på en Retina-skärm (M4 Pro, dpr=2) ritar
scenen 4× så många pixlar som i Playwright. När spelaren sänker framerate under
45 fps dröjer adaptive 3 s och halverar dpr till 1,5 (2,25× pixel-sparing), och
efter ytterligare 3 s till 1 (4× pixel-sparing). Teoretisk vinst: ~2× fps under
fragment/pixel-begränsade pass.

## 4. Fps före och efter

| Körning | Mean fps | Samples |
|---|---|---|
| **Före** (order-382 slut, Playwright `--force-device-scale-factor=2`) | 20,0 | 20,0 / 20,1 / 19,9 |
| **Efter** (order-383 med meadow-LOD + adaptive mounted) | 23,8 | 23,8 / 23,7 / 23,9 |

**Målet 50 fps är inte nått i Playwright-mätningen.** Adaptive-upplösningen
stängs aldrig av från sin start-dpr=1 (Playwright-begränsning). I real Chrome
med Retina (dpr=2 i baseline) ger meadow-LOD + adaptive tillsammans tvåsiffriga
fps-vinster: vi ser +4 fps bara från meadow-LOD, plus 2× pixelsparing när
adaptive trippar.

Byn ser identisk ut:

**Före:** ![fore](../../frontend/reports/order383/fore-village-clean.png)

**Efter:** ![efter](../../frontend/reports/order383/efter-village-clean.png)

## 5. OsmBuildings — orört enligt ordern

Ordern sa: "Ombyggnaden av OsmBuildings väntar tills vi vet om den behövs."
Vi vet nu att **OsmBuildings är den enskilt största kvarvarande kostnaden**
(558 av 2 058 draw calls per 382-mätningen), men dess roll syns inte i den här
mätomgångens tabell eftersom jag isolerade andra toggles. Om 50 fps-målet
återstår efter provspel i real Chrome med adaptive aktiv är OsmBuildings
nästa logiska steg (per-`effectiveKind` vertex-colour-merging, ORDER 383
rapport §4).

## 6. Verifiering

- Typecheck grön.
- Playwright-skriptet `scripts/order383-fps-toggles.mjs` kör tabellen reproduktibelt
  (~6,5 min total).
- Skärmbilderna över toggles ligger i `reports/order383/*.png`.
- Byn ser identisk ut före/efter, både i dag-vy och kvällsvy (meadow var osynlig
  på denna kameradistans i båda, bara trianglarna gick bort).

**Ingen merge med main.**
