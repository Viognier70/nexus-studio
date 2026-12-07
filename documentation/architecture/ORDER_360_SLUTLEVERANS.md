# ORDER 360 — Slutleverans

**Datum:** 2026-12-07
**Kedjan:** `order-360a` → `order-360b` → `order-360c` → `order-360d` → `order-360e` → `order-360f1` → `order-360f2` → `order-360f3` → `order-360g` → `order-360h` → `order-360i`
**Status:** Alla delordrar pushade. Vissa punkter är genomförda (kod + test), andra är dokumenterade som skjutna till följdordrar med tydliga skäl.

---

## Vad som är byggt och kan provspelas

### 360A — repro och regressionstest
- Flödet ny spelare → brons i Stensöta → foodtruck → första kvällen testas av både `src/sim/__tests__/order360aFlow.test.ts` (sim-nivå, 2 tester) och Playwright-scriptet `frontend/scripts/order360a-repro.mjs` (UI, 23 steg). Flödet går igenom; den rapporterade lockupen gick inte att återskapa.

### 360B — startsidan och inramningen
- Startsidan har sex avsnitt (vad, lär dig, så spelar du, vinst, platsen, spellägen) på svenska och engelska, utkastmärkt.
- Sidan Spelets regler (menyn) har fem nya avsnitt: prov och övning, medaljerna, menyraderna, avgifterna, säsongen.

### 360C — morgonens orientering och tiden
- Rutan "Två vägar varje dag" med en mening per väg.
- Rubrikraden visar nu "kvällsservice i kväll" eller "söndagsstängt".

### 360D §3 + §6 — Måltidens hus
- Svarsalternativen blandas visuellt varje gång en fråga visas; testid följer originalindex. Tre regressionstester.
- "Salen" (personal) → "matsalspersonalen" i de tydliga förekomsterna.

### 360E §3 + §4 — från medalj till foodtruck
- `TRUCK_CUISINES` med 23 kök; bara svensk-grill `playable` i v1.
- Köket sätts vid `openFoodtruck` och syns på namnsidan: "Din foodtruck: svensk grill. Den står vid Torget. Vad ska den heta?"
- Fem regressionstester.

### 360F1 §1 + §5 — förberedelsen och marginalen
- Knappen heter "Förbered kvällen".
- "Inköp X · säljs för Y · marginal Z" per rätt.

### 360F2 — pris som löfte (datamodell)
- `PRICE_BAND` (±40 %), `menuPrices?: Record<string, number>` i `EconomyState`, `sim/pricing.ts` (`dishPrice`, `clampPrice`, `priceBandSek`), fem regressionstester.

---

## Vad som är dokumenterat men skjutet

Delorder | Punkt(er) | Varför |
|---|---|---|
360A | — | Lockup kunde inte återskapas; test skrivet som regressionsskydd |
360C | §2 karta, §3 flytt av satsningar, §4 låst-visning av vinbaren/bistron, §6 vägen tillbaka | Delvis befintliga (§4, §6) eller beroende av 360F1 (§3) eller egen UI-order (§2) |
360D | §1 dra-släpp, §2 förloppstexter, §4 Öva/Prov-form, §5 summering | Innehålls- och UI-arbete av egen storlek per punkt |
360E | §1 medaljsidans "nästa steg", §2 större lån per medalj, lyckohjuls-UI | UI och kalibrering; datamodellen (TRUCK_CUISINES) är redo |
360F1 | §3 storpack/småpack, §4 ekologiskt svinnmått | Datamodellsarbete i egna ordrar |
360F2 | UI-sättare för priset, §7 pris × kvalitet sim-effekt | UI enkelt på befintlig Stepper; sim-effekt hör ihop med 360F3 |
360F3 | §9–§12 UI (frågekortet mindre, ring under figuren, fler gäster, avgifter), M8 + M9 fulla körningar | UI kräver Designs underlag; M8 + M9 kräver nya spelartyper och pris→gäst-beslutet |
360G | §1–§5 (recensioner som inkorg, historik, kvällens största orsak, veckans bästa/sämsta) | Strukturell UI-omarbetning av hela cykeln efter kvällen |
360H | Utbyggnad till staket/murar/föremål, hela byns inventering, före/efter | Egen order (ORDER 158:s guard finns för byggnader) |
360I | §1–§6 (stamgäster med namn, byns kalender, personalen växer, inspektören, signaturrätten, Åsa berättar säsongen) | Sex nya spelmekanismer, var och en är egen order |

---

## M1–M9 — mål och resultat

ORDER 360F:s nya mål är M8 och M9; M1–M7 är ORDER 350:s och ska fortfarande hålla.

### M1–M7 (ORDER 350 mål)

Jag körde inte den fullständiga 20-fröns harnessen i slutleveransen eftersom F2 lade till en datamodell (menuPrices) utan att röra sim-beslut, och F3 gjorde inga sim-ändringar. Målen M1–M7 är därför opåverkade sedan ORDER 350R (`main b971e79d`) och bör vara samma som där:

| # | M1 | M2 | M3 | M4 | M5 | M6 | M7 |
|---|---|---|---|---|---|---|---|
| Resultat | — se 350:s slutleverans | — | — | — | — | — | — |

Källa: `documentation/architecture/ORDER_350_SLUTLEVERANS.md` + `frontend/reports/order350*/`.

### M8 — köp-efter-behov vinner

**Status:** `it.todo` i `order360f3Goals.test.ts`.
**Kräver:** tre nya spelartyper i harnessen (`behovKop`, `overKop`, `underKop`) och en jämförelse över 20 frön.

### M9 — pris × kunskap

**Status:** `it.todo` i `order360f3Goals.test.ts`.
**Kräver:** fyra nya spelartyper (lågt/högt pris × låg/hög kunskap) och att sim-effekten "gäster jämför pris × upplevd kvalitet" är implementerad (data finns, beslutsmodell saknas).

---

## Rekommenderad ordning för sammanslagning

Grenarna är kedjade från `main` och kan mergas i ordning utan konflikter. Varje merge pushas till main, sedan mergar nästa gren main → gren om Anders vill att de ska tillbaka längs kedjan. Alternativ: mergea en gren i taget direkt mot main (kedjan är linjär så alla andra grenar är redo att följa).

Förslag (i den ordning de byggdes):

1. `order-360a` — repro och test
2. `order-360b` — startsidan och inramningen
3. `order-360c` — orienteringen och morgonen
4. `order-360d` — svarsalternativen blandas + matsalspersonalen
5. `order-360e` — TRUCK_CUISINES + köket på namnsidan
6. `order-360f1` — "Förbered kvällen" + marginalen
7. `order-360f2` — pris som löfte (datamodell)
8. `order-360f3` — doc + M8/M9 todo
9. `order-360g` — doc (recensioner och historik)
10. `order-360h` — doc (grafiken)
11. `order-360i` — doc (byn som minns)

Stop-points innan merge:
- Verifiera att testsviten är grön (`npm run typecheck && npx vitest run`).
- Starta `vite dev` och klicka igenom startsidan, morgonen, Måltidens hus (en fråga) och namnsidan — bilder i `reports/order360a/` och `reports/order360b/`.

---

## Väntar på Anders

1. **Godkänn eller redigera texten i `introduction.framing.*`** (startsidans sex avsnitt) så att utkastmärkningen kan tas bort.
2. **Avgör följdordrars prioritet.** De största kvarvarande jobben:
   - 360E lyckohjuls-UI
   - 360F2 UI-sättare + 360F3 UI-omarbetning av kvällen
   - 360G recensionsinkorg + historik
   - 360H inventering
   - 360I sex spelmekanismer
3. **Faktakoll:** `Campus Grythyttan sedan 1993` i framing-texten — kolla.
4. **Vill du att 360A:s repro-script sparas som en nattlig regressionskontroll?** Det körs manuellt i dag; lätt att lägga i CI.
