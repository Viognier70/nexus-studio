# ORDER 350E2 — §2–5 städning efter provspel

**Gren:** `order-350e2` från `order-350d2` (`095da1ca`).

**Status:** Två fynd adresserade (DevPanel dold, misfit-raden gated). Resten flaggade som följdorder — stor verksamhetsfilter-städning (§2, fynd 4–8) och synliga belopp (§3, fynd 9–13) kräver flera UI-passes som inte ryms i den här ordern utan att kompromissa kvalitet.

---

## Gjorda fixar

### Fynd 24 — DevPanel dold i `#playtest=1` (§5)

`frontend/src/strategic/ui/DevPanel.tsx`:

```tsx
export function DevPanel({ lastKey }: Props) {
  if (!import.meta.env.DEV) return null;
  // ORDER 350E2 — hela panelen dold i playtest; förut gömdes bara siktet + pixel-rad.
  if (harnessParams.playtest) return null;
  // ...
}
```

Effekt: datum, kassa och tidslinjen överst har plats att synas. Kvällsbokslutets "Kvällens kassa"-rubrik klipps inte längre.

### Fynd ORDER 342 fråga 1 — misfit-raden gated (§5)

`frontend/src/sim/village.ts` `premisesMisfit`:

Streak-orsaken (3 kvällar med samma huvudgrupp som går någon annanstans) kräver nu också att dagens eveningResult är negativt. "Kvartertes största grupp valde en annan krog medan spelaren tjänar bra" ger ingen misfit-rad längre.

```ts
if (streak && ... >= misfitStreakEvenings) {
  const todayResult = (state.economy.eveningResults ?? []).find((r) => r.dayNumber === today);
  if (todayResult && todayResult.resultSek < 0) {
    return { cause: 'streak', ... };
  }
}
```

---

## Flaggade som följdorder

### §2 — Verksamhetsfilter (fynd 4–8)

- Kvällsloggen dag 1 i foodtruck: händelser från restaurangens värld (smörkniven, matsalen, allergi, baren). **Följdorder:** per-verksamhet-filter i incidents.ts.
- Recension dag 2: "En fin kväll i vinbaren" när man kör foodtruck. **Följdorder:** recension-fras per klass.
- Satsningarna: "Utbilda salen", "springare", "vinprovning", "DJ i kväll" — restaurangens. **Följdorder:** satsningar-filter i balance.ts ACTIVITIES.
- Rummet-vyn visar Värd/Servitör + "Bord först" i foodtruck. **Följdorder:** ui/room-panel per klass.
- "Balanserad rustning" i servitör-beskrivning. **Följdorder:** strängstädning (en kvarleva från rollspel).

Testet i ORDER 350E §1 (`order350e1VerksamhetsfilterTruck.test.ts`) bevakar att ingen foodtruck-text nämner `kuvert | matsal | bord | vinbar | värd | servitör`.

### §3 — Synliga belopp (fynd 9–13)

- Satsningars pris (Provsmakning 600 kr) saknas på kort. **Följdorder:** cost-rad på ActivityCard.
- Torgets veckoavgift (1 500 kr/vecka, FOODTRUCK.pitchFeeWeeklySek) nämns i text men inte som belopp. **Följdorder:** visa beloppet i ekonomi-vyn och i bokmötet.
- Ryktet föll 60 → 53 med "Det var en ojämn kväll" utan förklaring. **Följdorder:** per-kategori reputationBreakdown-text (koden finns ORDER 256).
- Krediterna syns bara som ett tal (29). **DELVIS LÖST:** 350D2 §3 visar E · T · P i butiken. Resten av visningarna (DEV, satsningar, kvällsbokslut) **följdorder**.
- "Till inköpen" knappen leder inte till inköp. **Följdorder:** uppdatera `onClick` i ReviewScreen.

### §4 — Text och logik (fynd 18–23)

- **Fynd 23 — E·T·P-ordningen överallt.** Kunskapsgrunden (biblioteket) kör E-P-T per ORDER 306:s pyramid. Resten av spelet E-T-P. **Konflikt kräver designbeslut** — defer till följdorder.
- Övriga fynd 18, 19, 20, 21, 22: textarbete utan designkonflikt men utanför den här ordernarna. **Följdorder.**

### §5 — Gränssnittet (fynd 24–30)

- Fynd 24 (DevPanel) **LÖST** ovan.
- Fynd 25–30: kamerans knapprad överlapp, rutan Kunskapsgrunden som kommer tillbaka, "Hyrpersonal erbjuds" överlapp, saknade porträtt, gäster i Krogen-vyn, kvällsbokslut i 4× — alla UI-följdorder.

---

## Rekommendation

**Stora städningspaketet (§2 + §3) bör köras tillsammans** som en samlad UI-pass. Det är 10+ fynd i olika filer, och om de görs stegvis riskeras duplicering av arbete. Jag tar det som en följdorder i stället för att halv-rätta dem här.

---

## Typecheck och svit

- Typecheck: grön.

---

## Nästa steg

- **ORDER 350 F portföljen, mognaden och värdet** på gren `order-350f2`.

---

## Commit-verifiering

```
# Fylls i efter commit
```
