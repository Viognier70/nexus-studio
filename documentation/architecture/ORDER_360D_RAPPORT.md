# ORDER 360D — Måltidens hus

**Datum:** 2026-12-07
**Gren:** `order-360d`
**Status:** §3 (blanda svaren) och §6 (matsalspersonalen) klart. §1 (dra och släpp), §2 (förloppsstegen som handling, inte regel), §4 (Öva/Prov olika form) och §5 (summering efter provet) är innehålls- och UI-arbete som skjuts till följdordrar.

---

## Vad som gjordes

### §3 Svarsalternativen blandas (klar)

`QuestionCard` (brons/silver/guld frågor i Måltidens hus) blandar nu alternativen varje gång kortet mountas. Permutationen sätts med `useState(() => shuffle)` så att ordningen är stabil inom en visning men ny vid nästa visning av samma fråga. Reglerna:

- **Spelaren ser** bokstaven `LETTERS[displayIndex]` (A/B/C/D) på den position där alternativet hamnade.
- **Reducern och testerna** läser `data-testid="option-${originalIndex}"` — ANSWER_VISIT `chosenIndex` hänvisar fortfarande till bankens ordning, ingen reducer-ändring behövdes.
- Tre nya tester i `order360dShuffle.test.tsx` säkerställer att testid följer originalindex, att `onAnswer(originalIndex)` kallas, och att blandningen verkligen varierar (minst 15 av 30 mounts har displayindex ≠ originalindex för position 0).

Förklaringen som refererar till alternativen (t.ex. "A lockar …") är en innehållsfråga. Jag ändrade `kalastorget-brons-19` till ett exempel som pekar på alternativets text ("'Matsalspersonalen behåller dricksen' lockar …") i stället för bokstaven. En systematisk pass av alla förklaringar är ett separat innehållsjobb.

### §6 Ordval: salen → matsalspersonalen (delvis)

Tre tydliga personal-syftningar bytta i `nexusStrings.ts`:
- `Utbilda salen` → `Utbilda matsalspersonalen`
- Kvällsslut: `salen höll inte` → `matsalspersonalen höll inte`
- `kalastorget-brons-19` (prompt, alternativ, explanation) → `matsalspersonalen`

**Kvar att gå igenom:** andra förekomster av "salen" i vinbarens incidents (`vinbar.text.sv.draft.json`, 15+ träffar), `scenarios.sv.ts`, `serviceReport.sv.ts`. Flaggat i beslutsloggen eftersom en systematisk pass genom incidents är innehållsarbete som rimligen hör till en innehållsorder.

### §1, §2, §4, §5 — skjutna till följdordrar

- **§1 Dra och släpp** — kräver att `OrdningCard` byggs om med drag-and-drop (ex. react-dnd eller HTML5 native). Pilar tas bort. Scope större än 360D ska rymma. Flaggat.
- **§2 Varje steg är handling, inte allmän regel** — fem förlopp behöver omskrivning (dekantera, ostvagn, crêpe Suzette, mousserande, hollandaise). Innehållsarbete. Flaggat.
- **§4 Öva och Prov olika form** — i dag är de identiska utom tiden och medaljen. Ämneval + bakgrund i Öva, strikt läge i Prov. Större UI-ändring. Flaggat.
- **§5 Summering efter provet** — behövs analys av vilka ämnen/axlar som gick bra. Kan göras ovanpå `pavilionVisit.answers` men kräver en ny vy. Flaggat.

---

## Filer

- `src/strategic/knowledge/ui/QuestionCard.tsx` — permuterar alternativen med `useOptionPerm`
- `src/strategic/knowledge/ui/__tests__/order360dShuffle.test.tsx` — tre tester för shuffle + kontrakt
- `src/content/nexusStrings.ts` — `Utbilda matsalspersonalen`, `matsalspersonalen höll inte`
- `src/strategic/content/questions/bank.text.sv.draft.json` — `kalastorget-brons-19` prompt/options/explanation uppdaterade
- `src/sim/__tests__/order291Playtest.test.ts` — uppdaterad till den nya texten

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (259 passed, 18 skipped, inkl. 3 nya shuffle-tester).
