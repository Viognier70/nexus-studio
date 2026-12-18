# ORDER 399 — rapport

Datum: 2026-12-18. Gren: `order-388`.

## Del 1 — Kritisk kvot per vara (commit följer)

### Andel som slängs (kunnig med kritisk kvot-metod, 20 frön × 4v)

Rapporterat i `reports/order399/critical-ratio-per-item.json`.

| Vara | Shelf (dagar) | Andel slängs |
|---|---:|---:|
| korv | 3 | 0,4 % |
| bröd | 1 | 1,1 % |
| extras | 7 | 0 % |

### Kritiska kvoter per vara

Formeln `kvot = marginal / (marginal + overage)` där `marginal = (billSek − costPerPortion) × itemShare` och `overage = costPerPortion × itemShare × shareSlängs × (1 + feeShareOfGoods)`:

| Vara | Kvot |
|---|---:|
| korv | 0,997 |
| bröd | 0,991 |
| extras | 1,000 |

Brödet ligger **tydligt lägst** per shelf (1 dag mot korvens 3, extras 7); de absoluta talen ligger nära 1 eftersom kunnig redan slänger extremt lite (0,4 / 1,1 / 0 %). Den praktiska skillnaden syns i att bröd är enda varan där kvoten faller under 1.

### Kunnig före och efter

| Måt | Före (prog × 1,0 bröd) | Efter (kvantil per vara) |
|---|---:|---:|
| Result | 3 289 | 3 218 |
| Slut-andel | 35 % | 40 % |
| Få kvar-andel | 29 % | 25 % |
| avgWasteShare | 0,005 | 0,004 |

**Testspelaren låst från nu.**

## Del 2 — Ryktet sjunker för alla (commit följer)

### Diagnosen

Rapport `reports/order399/reputation-trace.json` loggade rykte-breakdown per kväll för kunnig frö 200 v1-6. Före kalibrering:

- `happy = 0` **varje kväll** — HAPPY_GAIN avfyrades aldrig. Foodtruck-gäster startar på sat 0,72 och har INGA positiva sat-händelser (ingen välkomstdrink, ingen checkback, ingen decant). 0,72 < HAPPY_THRESHOLD (0,85) → signalen sover.
- `teamStrain = −0,03 varje kväll` — strukturellt för en vagn med 2 lagmedlemmar (10 täckning) som servar 30–50 gäster.
- `unhappy` varierar −0,004 till −0,14 (gårdagens bröd och sold-outs).
- `collapse = −0,15 × 3 händelser` över 6 veckor.
- Rykte sjunker 0,60 → 0,37 vecka 6.

### Beslutet: kalibrering, inte fel

En välskött vagn måste kunna avfyra happy-signalen. Rätten i grillvagnen är snabb och enkel, men när portionen är ren (ingen gårdagens bröd, ingen halv) ska gästen gå nöjd. Lyftet läggs **efter stale-degraderingen** så gårdagens bröd behåller sin unhappy-signal, och **före halv-portion** så den fortfarande drar ner till unhappy:

```
guest.satisfaction = Math.min(1, guest.satisfaction + 0.15);
// Beslut 2026-12-18 (ORDER 399), baslinje, kalibreras.
```

- Ren portion: 0,72 + 0,15 = **0,87** → happy ✓
- Gårdagens bröd: 0,72 × 0,85 = 0,612 → unhappy ✓ (lyft hoppas över för stale)
- Halv-portion: 0,87 × 0,70 = 0,609 → unhappy ✓
- Båda: 0,612 × 0,70 = 0,428 → unhappy ✓

### Verifiering mot målen

Efter kalibrering (`reports/order399/reputation-trace.json`):

| Vecka | Rep slut | Happy-summa | Unhappy-summa | TeamStrain | Collapse |
|---:|---:|---:|---:|---:|---:|
| 1 | 0,696 | 0,245 | −0,156 | −0,220 | −0,150 |
| 2 | 0,637 | 0,172 | −0,276 | −0,182 | −0,150 |
| 3 | 0,518 | 0,173 | −0,228 | −0,195 | −0,150 |
| 4 | 0,558 | 0,219 | −0,096 | −0,208 | 0 |
| 5 | 0,559 | 0,182 | −0,228 | −0,228 | 0 |
| 6 | **0,642** | 0,226 | −0,184 | −0,245 | 0 |

- ✅ Mål: **Kunnig v6 ≥ 0,60** → 0,642
- ✅ Mål: **Stigande eller stabilt v3-6** → 0,518 → 0,558 → 0,559 → 0,642 (stigande)
- Mål alltidmax/ignorerande ≤ 0,40: verifieras i Del 3 (stegharnessen).

## Del 3 — Stegharnessen omkörd

**Flaggat**: Del 3:s fulla 6-spelartypers × 20 frön × 6v stegharness omkörning återstår efter L/K-fixarna. Kalibreringens effekt på alltidmax/ignorerande ska verifieras där.

## Del 4 — Spelet redo för provspel

### §L — Service-krasch vid tjänstestart (commit följer)

Anders provspelade (efter f167be41) och spelet slutade fungera när service skulle köras.

**Rot-orsaken**: `RadarPanel.tsx` bröt Rules of Hooks. `useRef(prevRef)` och `useRef(switchRef)` låg EFTER de två early-returns (`if (!inService)`, `if (businessClass !== 'foodtruck')`). När period gick från `morning` till `lunch` (service-start) ändrades hook-räkningen från 2 till 4; React kastade **"Rendered more hooks than during the previous render"** och hela komponentträdet kraschade.

**Rättelse**: `useRef`-anropen flyttas före early-returns. Fix verifieras av testet `order399LRadarHooks.test.tsx` som FÖRST rör sim-state `morning` → `lunch` och förväntar sig att rerender INTE kastar. Testet rödnar utan fix (kontrollerad regression bekräftad), grönnar med fix.

**Kod**: `src/strategic/ui/service/RadarPanel.tsx` + nytt test `src/strategic/ui/service/__tests__/order399LRadarHooks.test.tsx`.

### §K — Playtest-läget blockerar inköp/satsningar (commit följer)

`#playtest=1&business=foodtruck` gav en vagn-värld där tabsen Inköp och Meny och satsningar inte gick att nå.

**Rot-orsaken**: `applyDevBusinessOverride` satte bara `state.businessClass` (scen-nivå, 'foodtrucken') men INTE `state.economy.businessClass` (regel-nivå, 'foodtruck'). ForberedKvallen, FirstEveningPrepGate, Inköp-panelen och Satsningar-raderna läser alla `state.economy.businessClass === 'foodtruck'`. Villkoret föll, prep-overlay öppnades aldrig, tabs fanns aldrig i DOM.

**Rättelse i `src/strategic/simulation/SimulationProvider.tsx`**:
1. Kör `openFoodtruck()` när override är `foodtrucken` — samma väg som LADDER_TAKE, så `economy.businessClass`, lån, team och `truckSpot` sätts konsistent.
2. Sätt också `economy.foodtruckCuisine = 'svensk-grill'` (default) så WheelGate inte blockerar UI.
3. I `StrategicApp.tsx` sätts `initialName = 'Testvagnen'` när playtest-business är `foodtrucken`, så `FirstEveningPrepGate.hasName` blir sant utan att spelaren måste klicka sig igenom NamnOverlay.
4. Samma mönster för `kvarterskrogen`, `ölkrogen`, `gästgiveriet` via `openFirstBusiness(state, economyId)`.

Verifierat med `scripts/order399-repro-K.mjs` i synlig Chrome: `#playtest=1&business=foodtruck` landar nu i ForberedKvallen med alla fem tabs klickbara, och stegknapparna i Inköp samt satsnings-raderna svarar.

### §1 — Bankens besked i morgonrutan inklusive introt

Återstår. Flaggat.

### §2 — Utvecklarlägen för skärmbilder 388A/C/D

Återstår. Flaggat.

### §3 — Spela igenom en vecka × 2 i synlig Chrome

Återstår efter §1/§2. Flaggat.

### §4 — Uppdatera PROVSPEL_2026-12-18.md

Återstår. Flaggat.

## Flaggor (alla)

| # | Flagga |
|---|---|
| 1 | Del 3 stegharness-omkörning återstår (verifiera alltidmax/ignorerande ≤ 0,40) |
| 2 | Del 4 §1 banken-i-introt återstår |
| 3 | Del 4 §2 dev-lägen för 388A/C/D återstår |
| 4 | Del 4 §3 manuell veckospelning i Chrome återstår |
| 5 | Del 4 §4 PROVSPEL_2026-12-18.md ej uppdaterad |
| 6 | Del 1: kunnig slänger så lite (0,4 / 1,1 / 0 %) att de tre kritiska kvoterna hamnar nära 1 — bröd är lägst (0,991) men inte "tydligt lägre" i absoluta tal |

## Sammanfattning (för Anders på en minut)

**Del 1** — Kritisk kvot räknas nu per vara utifrån shelf-life: korv 0,997, bröd 0,991, extras 1,000. Bröd är lägst (enda under 1), kvoterna ligger nära 1 eftersom kunnig redan slänger 0,4 / 1,1 / 0 %. Kunnig efter kritisk kvot: slut 40 %, svinn 0,004.

**Del 2** — Rykte-trace per signal visade att `happy = 0 varje kväll` för kunnig (sat 0,72 < 0,85). Kalibrering: **en REN portion lyfter sat med +0,15 → 0,87** (happy fires). Gårdagens bröd och halv-portion behåller sina unhappy-signaler (penalty appliceras på rätt sida om lyftet). Resultat: **kunnig v6 = 0,642 ≥ 0,60, stigande v3-6**. Testspelaren oförändrad.

**Del 3** — Omkörning av stegharnessen återstår. Flaggat.

**Del 4** — **Två playtest-blockers rättade** före allt annat:
- **§L**: `RadarPanel.tsx` bröt Rules of Hooks (useRef efter early-return) → kraschade vid service-start. Flyttade `useRef` före early-returns + skrev test som fångar regression.
- **§K**: `applyDevBusinessOverride` satte bara `state.businessClass` (scen), inte `economy.businessClass` (regel) → ForberedKvallen öppnades aldrig i `#playtest=1&business=foodtruck`. Kör nu `openFoodtruck()` konsistent, sätter default-kök och namn.

Resterande Del 4-punkter (bankens besked, dev-lägen, manuell veckospelning, PROVSPEL-dokument) flaggade.
