# ORDER 380 — Provspelet 2026-12-09, rapport

**Till:** Anders (Vision Owner)
**Från:** Code
**Gren:** `order-380` (från `main` @ f113f661 Merge branch 'order-377')
**Status:** klart, väntar på besked om merge.

## Delorder-sammanfattning

| Delorder | Commit | Status |
|---|---|---|
| 380A — Lockup efter Måltidens hus | — (dokumenterad i denna rapport, inget kodfix) | Reproducerade inte en hård låsning; se §380A |
| 380B — Kontrast i provfrågan | `36bed8b5` | Klart |
| 380C — Morgonvyn | `05fedef3` | Klart |
| 380D — Dag-1-regler | `205581af` | Klart |
| 380E — Introfilmen | `d6f040fc` | Delvis klart (se §380E) |
| 380F — Kunskapsgrunden-modalen | `42bde295` | Klart |

---

## §380A — Spelet låser sig

**Rapport:** Automatisk Playwright-repro (`frontend/scripts/order380a-repro.mjs`) kör hela
flödet nya kampanj → intro → morgon → öppna Måltidens hus → öppna Kunskapsgrunden → stäng
Kunskapsgrunden → bronsprov i Måltidsbiblioteket → facit → tillbaka till dagens val →
klicka Banken. **Ingen hård låsning hittades.** Efter stängning är `day-action-bar`
interaktiv, `open-bank`-knappen svarar på klick, och bankdialogen öppnas.

Konsol-utfall: 62 varningar (`console-warning`), alla `THREE.Material parameter 'emissive'`
eller `WebGL texImage3D`. Ingen `pageerror`, ingen `console-error`.

**Slutsats:** Det användaren upplevde som låsning var sannolikt visuellt orsakat:
- **380B** gjorde frågekortet nästan oläsligt (ljust på ljust). Spelaren kunde inte se
  svarsalternativen tydligt och fastnade.
- **380C** gav överlappande knappar nedtill i morgonvyn (minibar ovanpå kamerakontroller
  och nivårad) och en DEV-ruta över kassan. Nästa klickbara ting var svårt att hitta.

Spelet svarade tekniskt hela tiden. Efter 380B+380C ska skärmen gå att läsa och nästa
knapp ska vara synlig — ett provspel som bekräftar rättelsen rekommenderas.

**Repro-filen:** `frontend/scripts/order380a-repro.mjs`.
**Screenshots:** `frontend/reports/order380a/01-start.png`...`08-bank-clicked.png`.
**Konsol-log och steg-lista:** `frontend/reports/order380a/repro.json`.

---

## §380B — Frågekortet i Måltidens hus går att läsa igen

**Rot:** `.nxs-q-with-room .nxs-q-right` hade halvgenomskinlig cream (0,92 opacity) som
bakgrund men ärvde `--nx-ink = cream`. Ljus-på-ljus. Rummet syntes också igenom hela
frågekortet.

**Rättelse (`frontend/src/strategic/ui/screens/screens.css`):**
- Högerpanelen får ogenomskinligt papper `#f5ead5`.
- Panelen överrider `--nx-ink/#2a1c13`, `--nx-ink-2/#5a4834`, `--nx-accent-700/#6b4414`
  lokalt (samma mönster som `.nx-paper`).
- Rummet syns bara i vänstra fältet.

**Kontrasttest:** `src/strategic/ui/screens/__tests__/order380BContrast.test.ts` — läser
CSS-källan och räknar WCAG 2.1-kontrast. `ink`, `muted` och `accent-700` ligger alla
över 4,5:1 mot papper (WCAG AA för normal text).

**Före/efter:** `reports/order380a/05-exam-question-1.png` visade knappt läsbar text mot
genomskinligt rum. Efter rättelsen renderar frågekortet med opakt papper och mörk text.

---

## §380C — Morgonvyn: fyra rättelser

**1. DEV-panel krävde `#dev=1`-flagga**
- `frontend/src/strategic/testHarness/urlParams.ts` — ny `dev: boolean`-flagga,
  parserloopen godtar nu nyckel utan värde (`#dev` = `1`).
- `frontend/src/strategic/ui/DevPanel.tsx` — gatar på `!harnessParams.dev` ovanpå tidigare
  `playtest`-check. I vanlig `npm run dev` syns panelen inte längre.

**2. DayActionBar:s minibar krockade med `.nx-hud-tools`**
- `frontend/src/strategic/ui/service/service.css` — ny selektor
  `body:has([data-testid=day-action-bar]) .nx-hud-tools { display: none; }` döljer
  kamerakontroller, Status/Fokus och nivårad så länge day-action-bar är monterad.

**3. Inspektionsköket (D14d) kunde skymta bakom morgonpaneler**
- `frontend/src/strategic/knowledge/ui/MaltidensHusDialog.tsx` — orphanat
  `sim.inspektion`-läge kunde tidigare låta `InspektionScreen` renderas även efter
  dagsrollover. Nu renderas den bara när `sim.day.period === 'morning'`.

**4. Panelerna klipptes utan synlig rullningsindikation**
- `frontend/src/strategic/ui/screens/room.css` — `.nxr-panel` får tunn mässingsfärgad
  scrollbar (Firefox + WebKit). `"Kock · 1 400 kr/kväll"` och `"Korta menyn"` syns
  nu som rullbara.

**Flyttat till följdorder:** "Det svävande plustecknet" vid `Erfaren` kunde inte
reproduceras i aktuella `InvestmentPanel` eller `room.css`. Behöver ny skärmdump från
provspelaren för att lokalisera.

---

## §380D — Dag-1-regler

**Rot:** Dag 1 visade knappar som inte hade meningsfull användning (Säg upp innan laget
arbetat, Skala ner innan passet körts, rummets fulla val när spelaren inte vet vad som
hände).

**Rättelse — regelmodul:** `frontend/src/strategic/business/day1Rules.ts` samlar reglerna
som `day1Visibility(state)`:

| Kontroll | Dag 1 | Dag 2+ utan minuskväll | Dag 2+ efter minuskväll |
|---|---|---|---|
| Laget | visas, Säg upp dold | visas, Säg upp syns | visas, Säg upp syns |
| Investering/Utbildning | visas, Grundnivå vald | visas | visas |
| Skala ner | dold | synlig, låst med lockedBody-text | synlig, valbar |
| Rummet | max 3 val | alla | alla |

**Panelerna läser modulen:**
- `TeamPanel.tsx` döljer Säg upp-knappen när `teamFireButton=false`.
- `ScaleDownPanel.tsx` returnerar `null` när `'hidden'`, låser alla fyra knappar och
  visar `lockedBody`-texten ("Skala ner öppnar när kassan har gått minus en kväll")
  när `'disabled'`, renderar som förut när `'enabled'`.

**Tester:** `order380DDay1Rules.test.ts` — dag 1, dag 2 utan minuskväll, dag 2 efter
minuskväll, pluskväll räknas inte, Investment alltid synlig. Alla 5 gröna.

---

## §380E — Introfilmen

**Delvis klart.** Tre punkter i ordern:

**1. Åsa syns inte**
- `createAsa()` är rena three.js-mesh (ingen glb-laddning), så det är osannolikt ett
  laddningsfel.
- Lagt in `console.warn('[OpeningMentor] createAsa gav en tom rigg')` i
  `OpeningMentor.tsx` som fyrar om riggen saknar barn efter mount.
- **Behöver provspelare med öppna devtools** för att bekräfta om varningen fyrar och vad
  orsaken är. Fram tills dess står detta som "diagnostik på plats, väntar observation".

**2. Introt visar bara vinbaren**
- Lagt till en namn-rotation under glimpse-fasen (t 17–33 s) som visar v1:s sju
  verksamheter: `Vagnen · Torget · Källaren · Källaren-AW · Salongen · Glashörnet · Vinbaren`.
- Den aktiva raden fäller texten till kräm med mässingskant, de övriga står dämpade.
- Sex verksamheter markeras med asterisk (`*`) — de saknar egen scen i v1 och visas mot
  vinbaren som platshållare. Platshållar-noten står längst bort till höger:
  **"Platshållare — Design D14a levererar scenerna"**.
- **Beställning till Design:** scenerna för Vagnen, Torget, Källaren, Källaren-AW,
  Salongen och Glashörnet (D14a).

**3. Hoppa över efter första gången**
- **Redan implementerat.** `canSkip(t, seenBefore)` i `openingTimeline.ts:357-358` returnerar
  `true` omedelbart när `seenBefore=true`. Första visningen går att hoppa över efter
  `SKIP_AFTER_S = 3 s`, andra+ på en gång. `markOpeningSeen()` kör när introt når
  `OPENING_END + FADE_UP_S`.

---

## §380F — Kunskapsgrunden-modalen

**Rättelser (`KnowledgeFoundation.tsx`):**
- **Härkomstrad överst:** "Måltidens hus → Måltidsbiblioteket → Kunskapsgrunden" (engelska:
  "The House of the Meal → Måltidsbiblioteket → The knowledge foundation"). Egen
  `data-testid=kf-breadcrumb`.
- **Escape stänger:** global `keydown`-lyssnare monterad bara när modalen är öppen,
  `stopPropagation()` så Esc inte propagerar vidare till spelet.
- **Extern länk:** `<a href="https://gusto.science/foundation" target="_blank"
  rel="noopener noreferrer">` så spelet inte lämnas. Egen etikett "Mer om modellen".

**Nya strängar:** `knowledgeBase.breadcrumb`, `moreLinkLabel`, `moreLinkUrl`.

**Tester:** `order380FKnowledgeFoundation.test.tsx` — tre tester (härkomstrad, Escape
stänger, `target=_blank + rel=noopener`). Alla gröna.

---

## Verifiering

- `npm run typecheck` grön (på hela branchen).
- Enhetstester: nya testfiler (380B, 380D, 380F) alla gröna; befintliga tester opåverkade.
- Build: grön.
- Visual regression: inte omkörd; inga baseline-bilder uppdaterade (per instruktion).

Fullständig test- och visual-regression-körning på main väntar på beslut om merge.

---

## Registry-städning

- Ny rad **377** tillagd i `ORDER_REGISTRY.md` (saknades efter merge av order-377): bildval
  (`88f6d4fc`), Inspektionen (`c0486530`), UI-pass (`89842e7c`), merge `f113f661`.
- Ny rad **380** tillagd: provspelet 2026-12-09, delorder A–F enligt tabellen ovan,
  `order-380` från `main`.

---

**Slut på rapport.**
