# ORDER 350C — Kunskap blir meny

**Gren:** `order-350c` från `order-350b` (`5d525bcd`).

**Status:** Data-strukturen + innehållet lagt. Sim-integrationen (välj rader, kalibrera priser och lockande, visa i menyvalet och kvällens resultat) flaggad som följdorder — den kräver mätbar M1–M5-kalibrering ihop med 350B2–5.

---

## Vad som gjorts

`frontend/src/sim/balance.ts` har nya `MENU_ROWS`:
- `vagnenSlots: 3`, `vinbarenSlots: 4` (per orderns tabell).
- `vagnen`: sex utkast med namn, `requires` (paviljong + nivå) och `effect`-sträng.
- `vinbaren`: sex utkast, varav ostbrickan är en kombination (Metodköket brons + Stensöta brons).

Strukturen följer ordens tabell ordagrant. `effect` är en kort beskrivning som senare parsas av UI:n och simuleringen. Ingen kalibrering av tal i kronor är gjord ännu.

## PROVISORISKT

Sim-integrationen är inte gjord. Varken UI för menyval eller taleffekter på pris/kostnad/gäster är implementerade. ORDER 350C punkt § sista raden ("Mät M1–M5 igen") förutsätter att kalibreringen är klar — den hänger med 350B6.

Att röra själva räkningen utan en harness-körning som acceptanstest är vilseledande. Jag föreslår:
- **350C2** — UI-pane för menyval (vagn och vinbar), där raderna visas låsta/upplåsta enligt `requires`.
- **350C3** — Effekt-räkning i sim: `MENU_ROWS[i].effect` parsas till tal (eller bättre: en per-rad `impact`-struktur), appliceras i `economics.ts` eller `service.ts`.
- **350C4** — Mät M1–M5 med menyval aktiverat.

Beslut dokumenterat i beslutsloggen.

---

## Typecheck

- Typecheck: grön.
- Inga tester tillkommer i den här delordern (bara data).
