# ORDER 376 — Visual regression före/efter-rapport

**Datum:** 2026-12-09
**Gren:** `order-375` (delas med 375)
**Status:** Rapporten byggd, väntar på Anders godkännande per pose. Inget i `visualPoses.ts` har uppdaterats.

---

## Vad rapporten är

En HTML-fil sida vid sida över de sex poserna i den visuella regressionen:

- `documentation/architecture/order376-visual-regression/REPORT.html` — öppnas i webbläsaren.
- Skärmbilderna (CI-artefakten från senaste runda) ligger bredvid: `calibration-quad.png`, `roof-tegel-lunch.png`, `roof-tegel-morning.png`, `village-strategic-dinner.png`, `village-strategic-evening.png`, `lit-window-dinner.png`.

Varje rad visar:

- **Före**: färgswatch i mittpunkten av det godkända RGB-intervallet + intervallet som text.
- **Efter**: senaste CI-körningens screenshot + uppmätt RGB + avvikelse.
- **Beslut** (knappar som Anders markerar): *Behåll* (status quo — intervallet lämnas orört, koden ska rätta renderingen) eller *Godkänd* (intervallet uppdateras till den nya mätningen).

Källa: CI-körning `48264422123` (branch `order-360t`, Build-steget grönt, Visual regression rött).

## Sammanfattning per pose

| Pose | Status | Mätning | Förslag |
|---|---|---|---|
| calibration-quad | ✅ Grönt | R=160 G=160 B=160 | Behåll |
| roof-tegel-lunch | ❌ Avviker | R=159 (+35) G=62 (+25) B=38 (+14) | Anders godkänner eller lämnar till senare |
| roof-tegel-morning | ❌ Avviker | R=103 (+38) G=29 (+15) B=18 (+8) | Anders godkänner eller lämnar till senare |
| village-strategic-dinner | ❌ Avviker | R=27 (+12) G=28 (+13) B=22 (+6), varians 113/106/100 | Anders godkänner eller lämnar till senare |
| village-strategic-evening | ✅ Grönt | R=6 G=10 B=9 | Behåll |
| lit-window-dinner | 🔎 Stor avvikelse | R=49 (−193) G=68 (−151) B=66 (−100), varians 111/122/138 | **Behöver undersökning innan beslut** — fönstret lyser inte alls på Linux-Chromium; en godkänd nedflyttning skulle dölja en verklig emissive-regression |

## Inget är uppdaterat än

- `frontend/src/strategic/testHarness/visualPoses.ts` orörd.
- Skärmbilderna är CI-artefakter (ingen basbild sparas i repot förut; godkända värden står som RGB-intervall i koden, inte som referens-PNG). "Före"-swatchen i rapporten är mittpunkten av intervallet, inte en original-screenshot.

## Att göra när Anders har sagt ja

För varje pose som markeras "Godkänd":
1. Uppdatera `visualPoses.ts` med nya `expected`-intervall (uppmätt värde ±3 per kanal, följer tidigare toleransband).
2. Lägg en kommentar med datum och ORDER 376.
3. Committa som egen gren eller lägg till i `order-375` beroende på vad som passar.

Pose `lit-window-dinner` godkänns INTE utan utredning: en lysande fönsterruta som mäter R=49 (nästan svart) är en verklig regression i emissive-pipelinen på Linux-Chromium, inte en godkänd ny baseline.
