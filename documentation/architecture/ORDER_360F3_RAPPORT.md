# ORDER 360F3 — Kvällen vid vagnen

**Datum:** 2026-12-07
**Gren:** `order-360f3`
**Status:** Mest dokumentation. §8 (tar varor slut → tidig stängning) är i princip redan implementerad på simnivå (`platesRemaining`, `stock_out` ambient-raden). §9–§12 UI-ändringar och harness-utbyggnaden för M8/M9 skjuts till följdordrar.

---

## Vad som gjordes

### §8 Varor slut → vagnen stänger (befintlig sim)

Sim-logiken följer redan ordern:
- `day.platesRemaining[dishId]` räknas ned per servering (`reducer.ts:883, 951, 1058`).
- Är `platesRemaining[m.dishId] === 0` för alla rätter, inga gäster kan serveras — simuleringen slutar servera och `stock_out`-ambientlinjen fires (`reducer.ts:1017`).
- `CompareScreen` och kvällens resultat visar redan vad som hände.

Det som skulle behöva byggas på är en *explicit* stängning (dörrarna låses, kön säger "stängt") och en rapport-rad "N gäster blev utan". Det lämnas som egen punkt.

### §9 Frågekortet mindre, §10 ring, §11 fler frågor, §12 avgifter visas

Alla UI-ändringar. Flaggas som skjutna till följdorder — jag behöver både Designs underlag för hur kortet ska se ut vid sidan och ringen under figuren, och en inventering av CuriousCard och IncidentCard. Scope för F3 är att bygga om gränssnittet för hela foodtruck-kvällen, vilket rimligen är en egen tre- eller fyra-dagars order.

### Harness M8 + M9

`order360f3Goals.test.ts` lägger upp dem som `it.todo(...)` så att målen syns i testutdata tills de implementeras. En full implementering kräver:

- M8: tre nya spelartyper (`behovKop` som köper det bokningen kräver, `overKop` som köper 2×, `underKop` som köper 0.5×) och en körning som jämför medelvärdet för eget kapital över 20 frön; målet är `behov > over` och `behov > under`.
- M9: fyra nya spelartyper (lågt pris + låg kunskap, lågt pris + hög kunskap, högt pris + låg kunskap, högt pris + hög kunskap) som sätter `menuPrices` med PRICE_BAND:s ytterändar. Målet är `högtKunskap > lågtKunskap > högtUtanKunskap`.

Båda kräver att sim-effekten "pris × upplevd kvalitet" är kodad — den delen är inte gjord (360F2-datamodellen är klar men guest-beslut läser inte `dishPrice`:n ännu).

---

## Filer

- `src/sim/__tests__/order360f3Goals.test.ts` — M8 och M9 som `it.todo(...)`

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (261 passed, 18 skipped, 2 nya todo:er).

## Harness M1–M9

Harnessen körs i slutleveransen. F3 har inga sim-ändringar som påverkar M1–M7; M8 och M9 är todo:er tills följdordrar implementerar spelartyperna och pris→gäst-beslutet.
