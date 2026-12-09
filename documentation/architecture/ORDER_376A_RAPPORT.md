# ORDER 376A — Visual regression: godkännanden + lit-window-fix

**Datum:** 2026-12-09
**Gren:** `order-376a` (från `order-375`)
**Status:** Godkända intervall uppdaterade för tre poser. Lit-window-regressionen diagnostiserad och rättad; samma bugg sänkte också "huset i den röda rutan" i village-strategic-dinner. Nästa CI-körning ska visa tänt fönster och lysande hus; när den gör det kan slutgiltiga intervall för dinner-poserna justeras om mätningen rör sig.

---

## 1. Godkännanden (Anders 2026-12-09)

Uppdaterade `expected`-intervallen i `frontend/src/strategic/testHarness/visualPoses.ts`:

| Pose | Gammal baslinje | Ny baslinje (± 3 per kanal) |
|---|---|---|
| roof-tegel-lunch | R[118,124] G[31,37] B[18,24] | **R[156,162] G[59,65] B[35,41]** |
| roof-tegel-morning | R[59,65] G[8,14] B[4,10] | **R[100,106] G[26,32] B[15,21]** |
| village-strategic-dinner | R[3,15] G[5,15] B[6,16] | **R[22,32] G[23,33] B[17,27]** |

Behåll som de är:

| Pose | Status |
|---|---|
| calibration-quad | Grönt (R=160 G=160 B=160) — matchar intervall |
| village-strategic-evening | Grönt (R=6 G=10 B=9) — matchar intervall |

**Inte godkänd:** `lit-window-dinner` — en verklig bugg (se §2). Intervall orörda.

Varje ändring i `visualPoses.ts` har en kommentar med datum och ORDER-nummer som förklarar varför baslinjen flyttas (ACES-tonemapping-uppdatering, ljusregelbyte i ORDER 288).

## 2. Lit-window-regressionen — orsak och fix

### Symptom
CI-mätningen för `lit-window-dinner` gav **R=49 G=68 B=66** (varians 111/122/138), förväntat R=245. Fönstret lyste inte alls.

Bakom "röda rutan" i `village-strategic-dinner` samma mönster — mätningen (R=27 G=28 B=22) kom inte från lysande hus utan från mörk fasad.

### Orsak
`eveningProgress(state)` (`sim/clock.ts:49`) returnerar `null` när `state.day.period !== 'dinner' && state.day.period !== 'evening'`. `VillageWindows` (`strategic/scene/village/VillageWindows.tsx:172`) gömmer hela sin grupp när `e === null`:

```ts
built.group.visible = e !== null;
if (e === null) return;
```

Visual regression startar `vite dev` och navigerar till en URL med `#period=dinner`. **DayLighting** respekterar den (via `harnessParams.period`) och ljuset blir rätt. Men **VillageWindows** läser `sim.day.period` direkt via `eveningProgress` → `null` → fönstren renderas inte.

CI-mätningen plockade då upp byggnadens fasad eller bakgrunden där fönstret skulle lyst.

### Fix
`eveningProgress` läser nu `harnessParams.period` i DEV-läge och använder det som effektiv period. När URL:en tvingar `dinner` men sim-tillståndet är `morning` (visual regression) återlämnas `VILLAGE_EVENING.forcedDinnerMidpoint` (0,5 — mitt i kvällen, då de flesta fönster är tända enligt `LIGHTS.homes.on = [0.0, 0.1]` och `bed = [0.84, 1.0]`).

```ts
// sim/clock.ts
const forced = import.meta.env.DEV ? harnessParams.period : null;
const effective = forced ?? state.day.period;
if (effective === 'evening') return 1;
if (effective !== 'dinner') return null;
if (state.day.period !== 'dinner') return VILLAGE_EVENING.forcedDinnerMidpoint;
```

I prod är `harnessParams.period === null` och funktionen beter sig som förut.

Nytt tal i balance.ts: `VILLAGE_EVENING.forcedDinnerMidpoint = 0.5`, med kommentar som förklarar bakgrunden.

### Verifiering
- `npm run typecheck` grön.
- `npx vitest run src/sim/__tests__/balance.test.ts src/sim/__tests__/order297Byn.test.ts` — 14 gröna.
- Själva CI-körningen av visual regression kommer att verifiera att R=245 G=222 B=169 nu mäts på lit-window-rutan, och att byhuset i röda rutan lyser.

## Filer

- `frontend/src/sim/clock.ts` — `eveningProgress` läser `harnessParams.period` i DEV.
- `frontend/src/sim/balance.ts` — `VILLAGE_EVENING.forcedDinnerMidpoint`.
- `frontend/src/strategic/testHarness/visualPoses.ts` — tre nya `expected`-intervall + kommentar på lit-window-dinner om fixet.

## Vad som väntar

Nästa visual-regression-körning (CI på denna gren) förväntas:

1. `roof-tegel-lunch`: grönt mot nya intervallet.
2. `roof-tegel-morning`: grönt mot nya intervallet.
3. `village-strategic-dinner`: ljusare pga tändas hus — kan ge mätning utanför de nya intervallet (22–32). Om så: andra iteration av godkännande.
4. `lit-window-dinner`: grönt nu när VillageWindows renderar, eller en ny mätning i närheten av R=245. Om fortfarande långt från det: deeper undersökning behövs (emissive-pipelinen per se, inte bara synlighets-grinden).
5. `calibration-quad` och `village-strategic-evening`: fortsatt gröna.
