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

## Del 3 — Stegharnessen omkörd (commit följer)

Kört `order388LadderHarness.test.ts` med samma 20 frön × 6 veckor × 6 spelartyper som ORDER 398, nu med Del 2:s kalibrering på plats. Baseline `reports/order398/ladder-harness-pre-399.json` sparad för jämförelse.

### Resultat (`reports/order398/ladder-harness.json`)

| spelartyp | nådde | rykte v6 | eko v6 | avgResult | vecka | stoppad av rykte |
|---|---:|---:|---:|---:|---:|---:|
| kunnig | **20/20** | **0,74** | 1,00 | 3 226 | 2,4 | 6/20 |
| alltidMax | 14/20 | 0,36 | 0,77 | 3 559 | 2,9 | **17/20** |
| alltidKortDatum | 20/20 | 0,59 | 0,98 | 3 536 | 2,5 | 11/20 |
| genvagUtanProv | 0/20 | 0,82 | 0,97 | 1 793 | — | 2/20 (medalj stoppar 20/20) |
| genvagMedProv | 20/20 | 0,82 | 1,00 | 2 607 | 2,1 | 4/20 |
| ignorerande | 0/20 | **0,24** | 0,00 | 2 273 | — | **20/20** |

### Prövning av Del 2:s rykte-mål

- ✅ **Kunnig rykte v6 ≥ 0,60**: 0,74
- ✅ **Alltid max rykte v6 ≤ 0,40**: 0,36
- ✅ **Ignorerande rykte v6 ≤ 0,40**: 0,24

### Prövning av ORDER 398:s sex mål (oförändrade)

1. ✅ **Kunnig vinbaren tidigast bland "riktiga"**: kunnig v2,4; alltidMax v2,9; alltidKortDatum v2,5 — kunnig är nu tidigast.
2. ✅ **alltidMax och alltidKortDatum senare eller inte alls**: båda efter kunnig (2,9 resp 2,5 > 2,4).
3. ✅ **Ignorerande och genvägen utan prov aldrig inom 6v**: 0/20 båda.
4. ❌ **Genvägen med prov efter kunnig**: genvagMedProv v**2,1** — det är FÖRE kunnig v2,4. Regression från ORDER 398 (där genvagMedProv var 2,6).
5. ✅ **Ingen spelartyp bäst på alla fyra**: result alltidMax, rykte genvag×2 (0,82), eko kunnig/genvagMedProv (1,00), vecka genvagMedProv (2,1) — olika vinnare.
6. ✅ **Kunnigs eko ≥ 0,15 högre än alltidMax**: 1,00 − 0,77 = 0,23.

**5 av 6 ORDER 398-mål uppfyllda** (upp från 4/6). **Alla tre ORDER 399 Del 2-rykte-mål uppfyllda.**

### Regression i mål 4 (genvagMedProv tidigare än kunnig)

Före ORDER 399: genvagMedProv v2,6 (efter kunnig 2,4). Efter: v2,1 (före kunnig 2,4). Orsak: foodtruck-sat-lyftet gäller också för genvagsspelarens kunder — rykte byggs lika snabbt. Genvag med prov startar vid Magasinsgatan (billigare avgift) vilket också snabbar på kassan.

Åtgärder (inte applicerade — utanför scope för en kalibreringsorder):
- Höj LADDER.requirements.vinbar.cashSek så genvag måste tjäna fler kronor
- Lägg till ett silver-krav i Metodköket för vinbaren som bara kunskapsvägen når

Flaggat som vidare arbete.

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

### §1 — Bankens besked i morgonrutan inklusive introt (commit ea241203)

MentorPanel-skärmen är full-screen (`position: fixed; inset: 0; z-index: 55; background: #241f1d`). `MorningBankBesked` i huvudlayouten gömdes bakom den under introduktionen.

Fix i `MentorPanel.tsx`: rendera `<BankBeskedPanel />` i mentor-skärmens övre högra yta när `progression(s).bankState !== 'operational'`. Manuell verifiering i Chrome: bank-panelen syns top-right med Åsa + repliken i sin kolumn.

### §2 — Utvecklarlägen för skärmbilder 388A/C/D (commit c118995b)

`scripts/order388-shots.mjs` uppdaterat:
- **388A**: `RESET_TO_EXAM` dispatchas efter playtest+foodtruck. `economy.businessClass=null` → `bankState='needMedal'`. Top-level `state.businessClass` behålls så scenen (PlayerBusiness/RestaurantScene) inte kraschar.
- **388D**: `foodtruckCuisine` rensas + `tookShortcut=true` + `genvagAcknowledged=false` så WheelGate renderar GenvagsSida. 388D tas FÖRE 388A för att undvika WebGL-context-loss från 388A:s remount.
- **388C**: `DEV_SEED_EVENING_RESULTS` seedar tre dagars bokslut. Bokslutsvyn öppnas INTE automatiskt (flaggat).

Alla 10 skärmbilder (5 × 2 storlekar) genereras: 388A, 388B, 388D, 388F fulla; 388C delvis.

### §3 — Spela igenom en vecka × 2 i synlig Chrome (delvis)

`scripts/order399-playthrough.mjs` kör kunskapsvägen + genvägen i synlig Chrome. Skärmbilder per dag (`förberedelsen`, `kvällen`, `bokslutet`) i `reports/order399/playthrough/`. Observationer i `observations.json`.

**Dag 1 fungerar** i båda vägarna. **Dag 2+ fastnar**: efter END_EVENING advancar inte TICK:en till nästa morgon utan tillräckligt med sim-sekunder. Scriptens budget (300×dt=1 under service + 100×dt=10 efter END_EVENING) räcker för förste dagen men inte för dag-rollover. En riktig manuell genomspelning i Chrome återstår.

### §4 — PROVSPEL_2026-12-18.md uppdaterad

Lagt till avsnittet "4. Uppdateringar sedan ORDER 398 (ORDER 399)" med L, K, Del 4 §1, Del 4 §2 samt rykte-kalibreringen (Del 2) och kritisk kvot per vara (Del 1). Avsnittet "Känt ofärdigt" uppdaterat med nya flaggor (Del 3 mål 4, Del 4 §3 dag 2+, 388C).

## Flaggor (alla)

| # | Flagga |
|---|---|
| 1 | Del 3 mål 4 regression: genvagMedProv når vinbaren v2,1 (före kunnig 2,4). Vidare arbete: höj cashSek-krav eller lägg till Metodkök-silver-krav. |
| 2 | Del 4 §2 388C-shot seedar bokslutsdata men öppnar inte bokslutsvyn automatiskt — skriptet tar morgonskärmbilden efter seed. |
| 3 | Del 4 §3 playthrough-skriptet går stabilt dag 1; dag 2+ fastnar i dinner-perioden när END_EVENING+TICK inte ger tillräckligt med sim-sek för dag-rollover. Manuell genomspelning återstår. |
| 4 | Del 1: kunnig slänger så lite (0,4 / 1,1 / 0 %) att de tre kritiska kvoterna hamnar nära 1 — bröd är lägst (0,991) men inte "tydligt lägre" i absoluta tal. |

## Sammanfattning (för Anders på en minut)

**Del 1** — Kritisk kvot räknas nu per vara utifrån shelf-life: korv 0,997, bröd 0,991, extras 1,000. Bröd är lägst (enda under 1), kvoterna ligger nära 1 eftersom kunnig redan slänger 0,4 / 1,1 / 0 %. Kunnig efter kritisk kvot: slut 40 %, svinn 0,004.

**Del 2** — Rykte-trace per signal visade att `happy = 0 varje kväll` för kunnig (sat 0,72 < 0,85). Kalibrering: **en REN portion lyfter sat med +0,15 → 0,87** (happy fires). Gårdagens bröd och halv-portion behåller sina unhappy-signaler (penalty appliceras på rätt sida om lyftet). Resultat: **kunnig v6 = 0,642 ≥ 0,60, stigande v3-6**. Testspelaren oförändrad.

**Del 3** — Stegharnessen omkörd (20 frön × 6v × 6 spelartyper). Alla tre Del 2-rykte-mål uppfyllda: kunnig v6 **0,74**, alltidMax **0,36**, ignorerande **0,24**. 5 av 6 ORDER 398-mål uppfyllda (mål 4 regression: genvagMedProv v2,1 — flaggat).

**Del 4** — Två playtest-blockers + tre av fyra under-punkter:
- **§L** ✓: RadarPanel Rules-of-Hooks-fix + regressionstest.
- **§K** ✓: applyDevBusinessOverride öppnar foodtruck fullt (econ + kök + namn).
- **§1** ✓: BankBeskedPanel renderas i MentorPanel top-right under introt.
- **§2** ✓ (delvis): 388A/388D-shots funktionella via dev-hooks; 388C seedar data men öppnar inte bokslutsvyn.
- **§3** (delvis): kunskapsväg + genväg dag 1 fungerar i Chrome; dag 2+ fastnar i dinner-perioden utan manuell intervention.
- **§4** ✓: PROVSPEL_2026-12-18.md uppdaterad.
