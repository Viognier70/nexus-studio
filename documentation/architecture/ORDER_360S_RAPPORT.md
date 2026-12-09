# ORDER 360S — Recensioner i lokaltidning (spelaren öppnar själv)

**Datum:** 2026-12-09
**Gren:** `order-360s` (från `order-360r`)
**Status:** Klart. Recensionerna dyker inte upp automatiskt. En lokaltidning-knapp uppe till höger lyser när något nytt finns. Gamla recensioner samlas och kan läsas när som helst.

---

## Vad som byggdes

### 1. State: `reviewInbox` på SimulationState

```ts
reviewInbox?: {
  entries: MorningReview[];
  unread: number;
};
```

- `entries`: alla historiska morgonrecensioner.
- `unread`: räknas upp när en ny recension byggs, nollställs med `MARK_REVIEWS_READ`.

### 2. Reducer

- **Dygnsrollovern** (`reducer.ts`): när `buildMorningReview` skapar en ny recension, läggs den till i `reviewInbox.entries` (duplikatkontroll på `dayNumber`) och `unread` räknas upp.
- **`MARK_REVIEWS_READ`**: ny `SimAction`. Nollställer `unread` utan att röra `entries`. No-op när inboxen saknas.

### 3. UI

- **Lokaltidningen-knappen** (`TopRightMenu.tsx`): en egen knapp vid sidan av menyn. Normalt dämpad i HUD-stilen; när `unread > 0` färgas den guld med en liten brickknapp som säger "Nytt" eller "N nya". Klick öppnar `ReviewsInbox`.
- **Menyvalet**: samma knapp finns också i hamburgermenyn som "Lokaltidningen · Nytt" (för tangentbordsnavigering och touch-stängning).
- **`ReviewsInbox.tsx`**: nytt skärmläge. Listar alla recensioner, nyast överst, med weekday + vecka + säsong, ryktets ändring och raderna från morning-review (vem sa vad, varför). Esc eller klick utanför stänger. Vid öppning dispatchas `MARK_REVIEWS_READ`.
- **`MorningReviewCard`** (`MorningReviewLine.tsx`): auto-pop-upet **borttaget**. När en ny recension byggs sätts `closedDay` till den nya dagen omedelbart (useEffect på `day`), så kortet stannar stängt. Den inline-"reopen"-rad som redan fanns i morgonens högerspalt finns kvar och öppnar kortet om spelaren vill (samma mekanik, bara utan auto-popup).

### 4. Strängar — `screens.reviews.*`

Svenska och engelska sida vid sida: `kicker` ("Lokaltidningen"), `heading` ("Vad byn säger"), `newBadge`, `weekdayLabel`, `change`, `quiet`, `close`.

---

## Filer

- `src/strategic/types.ts` — `reviewInbox` på `SimulationState`, `MARK_REVIEWS_READ` i `SimAction`.
- `src/strategic/simulation/reducer.ts` — push till inbox vid rollover; `MARK_REVIEWS_READ`-handling.
- `src/strategic/ui/MorningReviewLine.tsx` — suppression av auto-popup via `lastReadyDay` useRef + useEffect.
- `src/strategic/ui/ReviewsInbox.tsx` — ny skärm.
- `src/strategic/ui/TopRightMenu.tsx` — knapp + menyval med "lyser".
- `src/strategic/StrategicApp.tsx` — state + mount.
- `src/content/nexusStrings.ts` — `screens.reviews.*` (sv/en).
- `src/sim/__tests__/order360sReviewInbox.test.ts` — 3 testfall (unread räknas upp, nollställs; ny state är tom; no-op på tom).

## Verifiering

- `npm run typecheck` grön.
- `npx vitest run src/sim/__tests__/order360sReviewInbox.test.ts` — 3 gröna.
- `npx vitest run src/sim/__tests__/order303Foljderna.test.ts src/strategic/simulation/__tests__/reducer.test.ts src/sim/__tests__/order309bConceptReview.test.ts` — 44 gröna (ingen regression).

## Att förbättra

- Inkorgen sparar hela `MorningReview`-objektet. Den växer med en rad per spelad dag, utan tak. En säsong är 8 veckor × 6 servicedagar = 48 recensioner — rimligt; om säsongerna kedjas kan en max-längd läggas i konstant.
- Söndagstidningens veckoavräkning (`newspaperFor`) kommer fortfarande upp i veckoavräkningen; den rör inte inkorgen. Att samla också söndagstidningens innehåll här kräver en egen gren-knapp (kommande order).
- Knappen "lyser" utan animation; önskar design en pulse kan `box-shadow` tweaka-s i egen gren.
