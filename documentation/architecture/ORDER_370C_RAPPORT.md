# ORDER 370C — Det som saknas i koden

**Datum:** 2026-12-09
**Gren:** `order-370c` (från `order-370a`)
**Status:** Delvis klart. **§3 (evidensrad för förloppen i portföljen)** byggd. **§1 (Bildval)**, **§2 (Inspektionen i Metodköket)** och **§4 (raden per menyrad i kvällens resultat)** flaggade som väntande på D13b-leveransen eller Designs bilder.

---

## §3 — Evidensrad för förloppen i portföljen (BYGGD)

En ny evidensrad i `portfolioEvidence`: "Klarade N av M förlopp i {paviljong}" (svenska) / "Completed N of M procedures at {pavilion}" (engelska).

**Datan:** läser `state.correctlyAnsweredIds[pavilion]`, filtrerar med `isForloppId()` ur `forloppRegistry`, räknar antalet unika förlopp-id. Totalen är antalet förlopp i paviljongen enligt `forlopp.sv.json`.

**Axeln per rad:** dominerande axel bland de klarade förloppen (fallback `techne`) — om tre tecke-förlopp + ett episteme-förlopp klarats blir raden `techne`.

**En rad per paviljong** med minst ett klarat förlopp. Paviljong utan förlopp (i v1: Måltidsbiblioteket, Kalastorget och Gastronomiska teatern) genererar ingen rad eftersom `total === 0` returnerar tidigt.

**Testfall:** tre tester gröna i `src/strategic/portfolio/__tests__/order370cForloppEvidence.test.ts`.

---

## §1, §2, §4 — Väntar på D13b eller Designs bilder

### §1 Bildval som frågeformat
"En eller flera bilder i ett rutnät, namnen visas först efter svaret, delpoäng och avdrag för fel markering när flera är rätt. Använd Designs bilder och frågeexemplen, märkta utkast."

- **Blockerat på:** Designs bilder saknas i `documentation/leveranser/`. D13b innehåller sannolikt rutnät-exemplen.
- **Planerat:** nytt `QuestionFormat` `'bildval'` i `questionFormats.ts` med `{ images: { id: string; name: string; src: string; correct: boolean }[] }`. Poängsättning per bild (rätt markerad = +1, felaktigt markerad = −0.5). Namnvisning efter svar.
- **Nästa steg:** när D13b-leveransen ligger i `documentation/leveranser/nexus-leverans-2026-12-08-d13b-spelen/` med `images/bildval/*.png` kan jag lägga en första vagn av utkasts-frågor.

### §2 Inspektionen som frågeformat i Metodköket
"Köksbilden, spelaren klickar på felen, tid och facit. När den klaras minskar risken för inspektören i 360 (Byn som minns), och utfallet syns i portföljen."

- **Blockerat på:** Designs köksbild saknas. Upplösning, markpunkter (felen) och storlek är Designs beslut.
- **Planerat:** nytt format `'inspektion'` med `{ imageSrc: string; defects: { id: string; x: number; y: number; r: number; label: string }[] }`. Spelaren klickar inom en markpunkts radie för att markera felet. Tid (balance.ts) räknar ned; facit visas när tiden tar slut eller alla hittats.
- **Koppling till 360T:** när en inspektion klaras sänks `inspectorRiskPerWeek` ett steg. Portföljen får en rad "Klarade inspektionen i Metodköket, N/M fel hittade på T sekunder".

### §4 Raden per menyrad i kvällens resultat
"Surdeg: 34 sålda, +340 kr."

- **Blockerat på:** menyraderna är idag multiplikatorer på notan (`MENU_ROWS[kind][].billFactor`), inte individuella menyposter. D13b kan klargöra om menyraderna i Designs är individuella artiklar som säljs separat.
- **Planerat (när D13b klargör):** utöka `payGuest` i foodtruck/vinbar att tilldela varje betald nota till en av de aktiva menyraderna (deterministiskt ur `rngState`). Spara `day.menuRowSold: Record<string, number>` och `day.menuRowRevenueSek: Record<string, number>`. `EveningAccountPanel` ritar en rad per aktiv menyrad.

---

## Filer

- `frontend/src/strategic/portfolio/portfolio.ts` — ny förlopp-evidens-loop.
- `frontend/src/content/nexusStrings.ts` — `portfolio.evidence.forlopp` (sv/en).
- `frontend/src/strategic/portfolio/__tests__/order370cForloppEvidence.test.ts` — 3 testfall.

## Verifiering

- `npm run typecheck` grön.
- `npx vitest run src/strategic/portfolio/__tests__/order370cForloppEvidence.test.ts` — 3 gröna.
- `npx vitest run src/sim/__tests__/balance.test.ts` — grön (ingen regression i magi-tal-skyddet).

## Att göra när D13b landar

1. **Kopiera D13b-leveransen** till `documentation/leveranser/nexus-leverans-2026-12-08-d13b-spelen/`.
2. **Starta 370B** på en gren från `order-370c`: Ordna förloppet (med D13b:s kort), Dagens vin (lika långt-ord), Kunskapsstegen (stanna=behåll, guld-tak), Menyvalet (griffeltavla/menykort), Portföljen (evidens-rad "Ny"-glidning).
3. **Bygg §1, §2, §4** på en följande gren efter 370B när Designs bilder finns.
