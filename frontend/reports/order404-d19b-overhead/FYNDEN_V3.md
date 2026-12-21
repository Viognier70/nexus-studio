# ORDER 404 Del 3 — iterering 3: Kvällsljus, D19b v4 och Måltid-tornet

Anders beslut 2026-12-21 (kvällsljus- och Måltid-rättelsen + D19b v4-leveransen).

## Vad som gjordes i spelet (inte bara i skriptet)

### Emissive fönster på kvällen (`translate.ts` + `D19bBuildings.tsx`)
- `winGlassMat()` returnerar nu `MeshStandardMaterial` med `emissive`-attribut
  (noll vid dag, varm gul på kvällen).
- `userData.d19bLitWindow = true` taggas på alla fönster-mesher (inklusive
  cylinderns fönsterrader).
- `D19bBuildings` samlar alla lit-material per öppet hus (Måltid, Gast) via
  `placement.litAtEvening`. `useFrame` tänder emissive mot sim-klockan:
  `EMISSIVE_PEAK = 8`, `WINDOW_GLOW = #ffc880 × 4` → synligt varmt sken
  genom ACES tone-mapping.
- Stängda hus (Kyrka, Torgets långhus) i `litAtEvening: false` — emissive
  stannar på 0.
- Spelaren ser det här på kvällen, inte bara i screenshot-skriptet.

### D19b v4-leveransen uppackad
- Campus-paviljongen slopas — den fanns inte som egen byggnad. Modell
  `CAMPUS` struken från `models.ts`. `w193810921` (Kärnhuset) tagen bort
  ur `D19B_DARK_IDS` så den lyser som skol-/kampusbyggnad enligt
  inventeringen (kind=university → school-matchning i VillageWindows).
- `nexusStrings.ts > 'house.name'` ändrad till **"Måltidens hus, campus"**
  (sv) / **"The House of the Meal, campus"** (en) per Anders rättelse.
- Leveransfolder: `documentation/leveranser/nexus-leverans-2026-12-21-d19b-byggnaderna/`
  (v4).

### Måltidens hus (`models.ts > MALTID`)
- Glastaket **ogenomskinligt** igen (`makeTiles` opacity 1.0 — var 0.55).
- Tornets drum extenderat från h=11,6 till h=16,5 m — nu når det precis
  under glastakets södra kant (18 m).
- Trumma + cone flyttade upp 5 m: cone når z=22,5 m, 2,9 m över
  glastakets nock (19,6 m) → syns under takkanten från spelets kamera.
- Pelare slutar vid z=17,4 m — precis under glastakets kant (18 m), ingen
  pil sticker upp genom taket. Fortsätter att spärra ut sig som trädgrenar
  (0,35 m vid foten → 3,6 m vid toppen).
- Tornets runda fönster tänds emissivt på kvällen (via `litCyl` i cyl-
  primitiven i `translate.ts`).

### Kvällshimmel + gatlyktor
- `villageEvening.ts > SKY` är redan blå på kvällen (bg #26304c→#161d2e,
  hemiSky #94a4dc→#6c7cb4). Vid klockan 20:45 (e≈0.6) landar bg på
  mörkt blågrått. Scenen på overhead från 130 m visar tydligt skillnaden
  mot dag (grön/ljust) vs kväll (mörkt blågrön/dusk).
- `StreetLamps` är redan implementerad med `PointLight` + emissive head
  + ground pool. Lyktorna är små ljuspunkter på kvällsbilderna.

### Klocka 19-21 i rapporten
- Nya window globals `__nxClockMinutes()` och `__nxEveningProgress()` i
  `SimulationProvider.tsx` (DEV-only).
- Screenshot-skriptet avancerar sim-klockan via `SET_SPEED(30)` + polling
  till 20:45 (`clockMinutes >= 1245`), inom Anders band 19-21.
- `compare-overhead.mjs` läser `manifest.json` och lägger in klockslaget
  under varje bild i rapporten.

## Nya kontrollbilder

`reports/order404-d19b-overhead/compare-v5/{maltid,gast,kyrkan,torget}-compare.png`.
Varje fil visar 3 kolumner:
1. Vårt spel i dagsljus (klockan 18:5x, period dinner)
2. Vårt spel i kvällsljus (klockan 20:4x, period dinner)
3. D19b-kontrollbilden

Skillnader dag vs kväll:
- **Måltid**: dag är ljus och vibrerande, kväll är mörk blågrön med dimmare
  glastak och synliga torn-fönster
- **Gast**: dag ljus, kväll dusk med parasollljus synliga i innergården
- **Kyrkan**: dag är ljus, kväll är mörk (mörk kyrka ✓ enligt Anders krav)
- **Torget långhus**: dag ljus, kväll mörk (stängt kafé ✓)

## Vad som kvarstår att förbättra

- D19b-fönstren lyser men **glödet är fortfarande subtilt på 130 m**. För
  att få "syns tydligt även på håll"-nivå behöver vi antingen bloom-
  postprocessing (dyrt) eller öka emissive-intensiteten ytterligare.
  EMISSIVE_PEAK står nu på 8, kan bumpas till 15-20 för tydligare glöd.
- Måltids-tornet sticker upp 2,9 m över glastaket men är **svårt att se**
  från 130 m overhead. Närbilder visar det bättre.

Säg vilken av dessa jag ska finputsa.
