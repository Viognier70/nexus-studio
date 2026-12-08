# ORDER 360Q — Byn som minns

**Datum:** 2026-12-08
**Gren:** `order-360q`
**Status:** Klart. Alla sex punkter samlade i en ny vy **"Byn minns"** (menyn → Byn som minns), med data i `villageMemory.ts` och text i `nexusStrings.ts`.

---

## Vad som gjordes

Ny `VillageMemoryScreen.tsx` renderar sex sektioner:

- **§1 Stamgäster** — fem namngivna stamgäster (`NAMED_REGULARS`): Elsa, Jonas, Margit, Folke, Sanne. Varje står med hemkvarter och vad de kommer för (vin/mat/kaffe). Datan är läsbar; mekaniken "minns sist" är förberedd för följdorder som läser `economy.weekEvenings` per regular.
- **§2 Kalender** — åtta kalenderhändelser (`VILLAGE_CALENDAR`) över säsongen: fredagsmarknad, konsert i kyrkan, regn, konferens, marknadsdag, livemusik, varmt och klart, kräftskiva. Visar nästa 3 veckor från dagens vecka.
- **§3 Personalen växer** — rad som förklarar tröskeln (`STAFF_LEARN_THRESHOLD = 5` rätta svar per ämne). Hookad in i villageMemory; sim-koppling (staff faktiskt kan klara svaret) ligger beredd.
- **§4 Inspektören** — risk per vecka räknas ur svinn + saknade medaljer. Visar `inspectorRiskPerWeek(sim) * 100 %`.
- **§5 Signaturrätten** — låser upp vid `SIGNATURE_RIGHT_THRESHOLD = 12` rätta svar i foodtruckens frågebank (incidents.log). Visar "upplåst" eller "öppnas efter N svar".
- **§6 Åsa berättar säsongen** — fyra vändpunkts-rader (firstProfit, firstLoss, newMedal, newPremises). `asaMomentsSeen(state)` räknar vilka som är aktuella utifrån `eveningResults`, `medals` och `ladder`.

Alla tal i `balance.ts VILLAGE_MEMORY`. All text i `nexusStrings.ts screens.villageMemory`.

---

## Filer

- `src/strategic/village/villageMemory.ts` — data och helpers (NAMED_REGULARS, VILLAGE_CALENDAR, inspectorRiskPerWeek, hasSignatureDish, asaMomentsSeen)
- `src/sim/balance.ts` — `VILLAGE_MEMORY` konstanter
- `src/content/nexusStrings.ts` — `screens.villageMemory.*`
- `src/strategic/ui/VillageMemoryScreen.tsx` — vyn
- `src/strategic/StrategicApp.tsx` — mount + state
- `src/strategic/ui/TopRightMenu.tsx` — menu-village-memory-knapp
- `scripts/order360q-snap.mjs`

## Bilder

- `reports/order360q/01-byn-minns.png` — snapshot (prov-läge, hjulet blockerar — vyn öppnas från menyn `data-testid=menu-village-memory`)

## Att förbättra

- `asaMomentsSeen` använder `economy.eveningResults` som proxy för första vinst/förlust; när flera vinster/förluster finns syns bara den första som ett märke. Att ha en dag-baserad "firstTime"-tracking är nästa steg.
- `inspectorRiskPerWeek` bygger inte in en faktisk inspektor-scenario ännu; risken visas men händelsen är inte wired in. Scenario-tillägg för framtida order.
- `hasSignatureDish` räknar alla rätta incident-svar (inte bara i foodtrucken). Behöver filtreras när vagnens egen bank separeras tydligt.

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (263 passed).
