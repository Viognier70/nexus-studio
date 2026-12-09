# ORDER 360T — Byn som minns i simuleringen

**Datum:** 2026-12-09
**Gren:** `order-360t` (från `order-360s`)
**Status:** Klart. 360Q:s vy var en avläsning av tröskeltal; 360T gör dem till händelser i simuleringen. Inspektören dyker upp i strömmen, signaturrätten höjer notan vid vagnen, Åsa kommenterar vändpunkterna när de dyker upp första gången.

---

## Vad som byggdes

### 1. Modulen — `src/sim/villageMemoryLive.ts`

Tre rena funktioner som läser `SimulationState`:

- **`inspectorEvent(state)`** — fyra bara på måndag; drar en deterministisk `hashKey(seed, "inspector:wN")`. När dragningen understiger `inspectorRiskPerWeek(state)` kommer inspektören. Utfallets ryktesförlust skalas med antalet fel svar i föregående veckas service: `base × (1 + wrongs / inspectorWrongsPerStep)`, klippt till `inspectorWorstReputationHit`.
- **`signatureBillFactor(state)`** — `VILLAGE_MEMORY.signatureBillFactor` när `hasSignatureDish(state)` är sann, annars 1. Multipliceras på notan per gäst i foodtruckens `payGuest`.
- **`newAsaMoments(state, shown)`** — återstående vändpunkter som ännu inte visats. Filtrerar `asaMomentsSeen(state)` mot `state.shownAsaMoments`.

### 2. Dygnsrollovern — `reducer.ts applyVillageMemoryOnMorning(draft)`

Körs i `rolloverDay` efter natten:

- **§4 Inspektören:** läser `inspectorEvent(draft)`. Vid "fired" dras ryktet med hittat värde / 100 (reputation ligger i [0,1]), raden läggs i strömmen, `lastInspectorWeek` sparas så att inspektören inte kommer två gånger samma vecka.
- **§6 Åsa:** `newAsaMoments(draft, draft.shownAsaMoments ?? [])` → en rad per moment första gången, markerade `positive` i strömmen.
- **§5 Signaturrätten:** `hasSignatureDish(draft)` → en rad första gången i strömmen, `signatureDishNoticed` sparas i state.

### 3. Vagnens nota — `reducer.ts payGuest`

För `businessClass === 'foodtruck'`: `rev *= signatureBillFactor(draft)` ovanpå övriga faktorer. Signaturrätten syns direkt i kvällskassan när spelaren låst upp den.

### 4. Nya tal i `balance.ts VILLAGE_MEMORY`

- `inspectorReputationHit: 3` — grundstraff när inspektionen går dåligt.
- `inspectorWorstReputationHit: 10` — tak för straffet.
- `inspectorWrongsPerStep: 3` — nämnaren i trapp-formeln.
- `signatureBillFactor: 1.1` — notfaktor när signaturrätten är upplåst.

### 5. Nya tillstånd i SimulationState

- `shownAsaMoments?: AsaMomentId[]` — vilka Åsa-moments spelaren redan sett (så att varje bara kommer en gång).
- `lastInspectorWeek?: number` — veckan då inspektören senast kom (max en gång per vecka).
- `signatureDishNoticed?: boolean` — om signaturrättens meddelande är visat.

### 6. Strängar

`villageMemory.inspector.pass/fail`, `villageMemory.signature.unlocked`, `villageMemory.asaMoment.firstProfit/firstLoss/newMedal/newPremises` — alla på svenska och engelska.

---

## Filer

- `src/sim/villageMemoryLive.ts` — rena funktioner för inspektör/signatur/Åsa.
- `src/sim/balance.ts` — fem nya tal i `VILLAGE_MEMORY`.
- `src/strategic/types.ts` — `shownAsaMoments`, `lastInspectorWeek`, `signatureDishNoticed`.
- `src/strategic/simulation/reducer.ts` — `applyVillageMemoryOnMorning`, hook i rolloverDay, signatureBillFactor i payGuest.
- `src/content/nexusStrings.ts` — `villageMemory.*`.
- `src/sim/__tests__/order360tVillageMemoryLive.test.ts` — 6 tester för inspektör, signatur och Åsa-moments.

## Verifiering

- `npm run typecheck` grön.
- `npx vitest run src/sim/__tests__/order360tVillageMemoryLive.test.ts` — 6 gröna.
- `npx vitest run src/sim/__tests__/balance.test.ts` — grön (nya tal har sin rubrik, inga lösa magiska tal i sim).
- `M89_SEEDS=5 npx vitest run src/strategic/testHarness/__tests__/order360jM8M9.test.ts src/sim/__tests__/order297Byn.test.ts src/strategic/simulation/__tests__/reducer.test.ts` — 43 gröna (ingen regression).

## Scope — vad som INTE gjordes (följdorder)

Dessa punkter i ORDER 360I har sin data i 360Q men blir egna ordrar för att inte överbreddra 360T:

- **Namngivna stamgästernas minne påverkar gäster i kvällen** — en gästantalsmodulator per regular efter senaste besökets kvalitet. Förberedd via `NAMED_REGULARS`-datan.
- **Medhjälparens inlärning** — `STAFF_LEARN_THRESHOLD` är definierad; effekten (att medhjälparen klarar fler situationer själv) kräver en knuten tabell över incident-id→area och ett per-area inlärningsmål.
- **Byns kalender som gästpåverkan** — `VILLAGE_CALENDAR` kan multipliceras in i `dailyGuestCap`/`arrivalRate` per vecka. Behöver en kalibreringsfas; sparas som egen order.

I 360T har jag satsat på de tre vändpunkter som har *mest* synlig effekt för spelaren: inspektören i strömmen, signaturrätten på notan, Åsa som markör i strömmen.
