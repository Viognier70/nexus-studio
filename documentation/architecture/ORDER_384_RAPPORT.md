# ORDER 384 — Post-provspel 2026-12-11, rapport (del 1)

**Till:** Anders (Vision Owner)
**Från:** Code
**Gren:** `order-384` (från `order-381`)
**Status:** 384A §1, §3, §4, §6, §7, §8, §9, §10, §11, §12 + 384B + 384C + 384F klara. §2, §5 och 384D/E står kvar. Headed-Chrome-skärmbilder saknas ännu per delorder — rapporten pekar ut vad de ska bevisa. **Vänta med merge till main tills skärmbilderna och 384D/E är med.**

Rapporten är strukturerad per delorder enligt orderbrevet: vad som rapporterades i provspelet, rotorsak, rättelse och vad en synlig skärmbild ska bekräfta.

## Delorder-sammanfattning

| Delorder | Commit | Status | Bevis (headed Chrome) |
|---|---|---|---|
| 384A §1 extrapersonal egen rad | `2c4d839b` | Klart | saknas: `reports/order384/01-evening-cash-agency-row.png` |
| 384A §3 foodtruck-recension | `2c4d839b` | Klart | saknas: `02-newspaper-truck.png` |
| 384A §4 foodtruck-roller | `9ab04219` | Klart (samtidig med 384B) | saknas: `03-team-panel-foodtruck.png` |
| 384A §6 menyer rullar i 1024×600 | `6aad4454` | Klart | saknas: `04-dropdown-1024x600.png` |
| 384A §7 en panel i taget | `0de618f1` | Klart | saknas: `05-single-panel.png` |
| 384A §8 ordningskort + pilknappar | `2c4d839b` | Klart | saknas: `06-ordning-card-arrows.png` |
| 384A §9 Kunskapsstegen mindre | `6aad4454` | Klart | saknas: `07-kunskapsstegen-overlay.png` |
| 384A §9 Din väg smal vy | `0de618f1` | Klart | saknas: `08-din-vag-narrow.png` |
| 384A §9 paus klocka vid overlay | `2c4d839b` | Klart | saknas: `09-paused-clock.png` |
| 384A §10 lyckohjul + lista | `ab835701` | Klart | saknas: `10-wheel-with-list.png` |
| 384A §10 provresultat axlar per A6 | `ab835701` | Klart | saknas: `11-practice-axes.png` |
| 384A §11 balanserad/phronesis | `2c4d839b` | Klart | saknas: `12-text-fixes.png` |
| 384A §11 Kunskapsgrundens länkfärger | `0de618f1` | Klart | saknas: `13-kf-link-color.png` |
| 384A §12 regler sedan Åsa | `2c4d839b` | Klart | saknas: `14-rules-then-asa.png` |
| 384B progressionRules + A1 | `9ab04219` | Klart | enhetstester (6 st) + saknas: `15-beforeExam.png` |
| 384C kunskapsformerna per A6 | `3582de43` | Klart | saknas: `16-kunskapsgrunden-a6.png` |
| 384F samtycket (struktur) | `2c4d839b` | Klart (UTKAST-markör) | saknas: `17-consent-draft.png` |
| 384A §2 foodtruck syns på vald plats | — | **Står kvar** (3D-scen) | — |
| 384A §5 intro vs meny överlapp | — | Vänta: täcks sannolikt av §7 openOnly; verifiera med skärmbild `18-intro-no-overlap.png` | — |
| 384D verksamhetens värde + bank sälj-steg | — | **Står kvar** | — |
| 384E Kvällens prov (en decisive moment) | — | **Står kvar** | — |

---

## §384A §1 — Extrapersonalen (bemanningsbolag) på egen rad

**Provspel 2026-12-11:** kvällens kassa redovisade inte vad bemanningsbolaget tog. Raden "För personal" dolde bemanningsbolagets faktura under lönerna.

**Rättelse (`economy.rest`, `eveningEconomy.ts`, `TransferScreen.tsx`):** `economy.rest.agency` är en ny rad. `agencyCashToday()` läser ledger-poster med `category === 'agency'`. `rest.staff` drar av det bemanningsbolaget tog. Strängen "För inhyrda" + "fakturan som bemanningsbolaget skickat" ligger i `serviceModeStrings.ts`.

**Bevis att ta:** `reports/order384/01-evening-cash-agency-row.png` — kvällskassan visar två rader (personal + inhyrda) där inhyrda-raden ≠ 0 kronor om bemanningsbolaget användes under kvällen.

## §384A §3 — Lokaltidningen för foodtruck

**Provspel 2026-12-11:** recensionen vid foodtrucken talade om "bord" fast gästerna står vid luckan eller kön.

**Rättelse (`MorningReviewLine.tsx`, `nexusStrings.ts`):** `reviewReason()` och `morningReviewText()` tar en `isFoodtruck`-flagga; nya strängar `reviews.truckWrong/truckRight/truckGrave/truckCleared` (sällskap vid luckan, lämnade kön innan de hann beställa …).

**Bevis att ta:** `02-newspaper-truck.png` — foodtruck-dag med recension där "sällskap vid luckan" används och ingen "bord"-formulering syns.

## §384A §4 — Foodtruck-rollerna

**Provspel 2026-12-11:** anställ-rutan vid foodtrucken erbjöd fyra roller (värd, servitör, kock, lärling). A1 säger: foodtrucken är bara spelaren + en medhjälpare.

**Rättelse (`TeamPanel.tsx`):** `HIRE_ROLES_FOODTRUCK = ['lärling']`. Vid foodtruck visas bara den.

**Bevis att ta:** `03-team-panel-foodtruck.png` — TeamPanel vid foodtruck med exakt en anställbar roll (lärling/medhjälpare).

## §384A §6 — Menyerna rullar i 1024×600

**Provspel 2026-12-11:** `TopRightMenu`-dropdown blev längre än 600 px (med forskningsamtycke, ljudvolym, byljus-slider, språkvalet) och de nedersta raderna var oåtkomliga.

**Rättelse (`TopRightMenu.tsx`):** `maxHeight: 'calc(100vh - 3.4rem)' + overflowY: 'auto'`.

**Bevis att ta:** `04-dropdown-1024x600.png` — öppen meny i 1024×600 där scrollbaren syns och sista valet (Språk) går att nå.

## §384A §7 — En panel i taget

**Provspel 2026-12-11:** flera overlays staplades på varandra (recensioner över tidning, Åsa pratade genom bankfönster).

**Rättelse (`StrategicApp.tsx`):** `openOnly(open)` stänger alla andra overlays (aboutOpen, rulesOpen, portfolioOpen, dagensVin, kunskapsstegen, menuPicker, history, villageMemory, reviews, house, buy, bank, newspaper) innan den egna öppnas. Menyns val, `DayActionBar`:s knappar, `MorningReviewCard`, `NoBusinessBox` och `NewspaperDialog → Bank` går alla via samma funktion.

**Bevis att ta:** `05-single-panel.png` — bild 1: öppen Tidning. Bild 2: klicka Bank; bara Bank syns, Tidning stängd.

## §384A §8 — Ordningskort större + pilknappar

**Provspel 2026-12-11:** ordningsfrågor hade för små dragytor (≈ 30 px); touchen missade raderna.

**Rättelse (`OrdningCard.tsx`):** minHeight 54 px, padding 14 × 8 px, upp- och nedpilsknappar 44×44 touch-mål. testId `ordning-up-${pos}` / `ordning-down-${pos}`.

**Bevis att ta:** `06-ordning-card-arrows.png` — en ordningsfråga med synliga pilknappar vid varje rad.

## §384A §9 — Kunskapsstegen mindre + axel-etikett

**Provspel 2026-12-11:** Kunskapsstegen tog hela skärmen; spelaren tappade byn och klockan. Rubrikerna sa bara "Steg N av 8".

**Rättelse (`KunskapsstegenScreen.tsx`, `screens.css`):** centrerad panel 720 × ≤ (100vh − 32 px) med egen bakdrop; rubriken får `· Veta (episteme)` / `Göra (techne)` / `Bedöma (phronesis)` beroende på frågans axel.

**Bevis att ta:** `07-kunskapsstegen-overlay.png` — overlayen med byn synlig bakom, panelen centrerad, axel-etikett vid "Steg 1 av 8".

## §384A §9 — Din väg (karta över vägen) i smal vy

**Provspel 2026-12-11:** vid 1024×600 blev de 8 stegen trängda och "Nästa steg · Vinbar"-kortet klipptes.

**Rättelse (`ladder.css`):** mediabrytpunkten höjd från 700 → 1100 px (fyra steg per rad); < 520 px två per rad.

**Bevis att ta:** `08-din-vag-narrow.png` — Din väg i 1024×600 med fyra steg på rad 1 och fyra på rad 2, inget överlapp med nästa-steg-kortet.

## §384A §9 — Klockan pausas när overlay öppnas

**Provspel 2026-12-11:** under servicen stod klockan och tickade även när spelaren läste tidningen eller recensionerna.

**Rättelse (`StrategicApp.tsx`):** `useEffect` lyssnar på overlayOpen (newspaper/reviews/portfolio/history/villageMemory/kunskapsstegen/dagensVin) + inService (period ∈ dinner|lunch). `prePauseSpeedRef` minns farten; `SET_SPEED:0` under overlayen, återställs när den stängs.

**Bevis att ta:** `09-paused-clock.png` — kvällstjänst med Tidning öppen; klockan visar paus-indikator (speed=0).

## §384A §10 — Lyckohjulet med fulltextlista

**Provspel 2026-12-11:** Lyckohjulets 23 sektoretiketter trunkerades till 12 tecken + …; svensk-grill (enda spelbara i v1) var omöjlig att läsa.

**Rättelse (`WheelOfCuisine.tsx`, `wheel.css`):** `.nx-wheel-body` två kolumner (hjul + lista). Spelbara i guld, det hjulet landade på markeras med vänstermarginal och accent-bakgrund. Max-höjd på listan = 320 px, scrollbar.

**Bevis att ta:** `10-wheel-with-list.png` — hjulet landat på "svensk-grill"; fulltextlistan bredvid framhäver svensk-grill i guld.

## §384A §10 — Provets axel-etiketter per A6

**Rättelse (`MaltidensHusDialog.tsx`):** provets förberedelsesida (practiceStart) visar "Veta (episteme) — …" i stället för bara "**Episteme** — …".

**Bevis att ta:** `11-practice-axes.png` — provets förberedelsesida med Veta/Göra/Bedöma + grekiska orden i parentes.

## §384A §11 — Text/stavning

**Rättelse (`nexusStrings.ts`):**
- "balanserad rustning" (rollspelsord) → "jämn och allsidig".
- `axes.phronesis.sv` "fronesis" → "phronesis" (vedertagen stavning).

**Bevis att ta:** `12-text-fixes.png` — personaltabell där "jämn och allsidig" syns, portfölj/stat med "phronesis" i svensk vy.

## §384A §11 — Kunskapsgrundens länkar

**Rättelse (`screens.css`):** `.nxs-rules a, .nxs-rules a:visited { color: var(--nx-accent-700, #b98a3c); text-decoration: underline; }` — ersätter default-blå.

**Bevis att ta:** `13-kf-link-color.png` — Kunskapsgrunden öppen med gusto.science-länken i accent-guld, understruken.

## §384A §12 — En panel i taget (regler sedan Åsa)

**Provspel 2026-12-11:** Åsas bubbla pratade genom regelkortet dag 1.

**Rättelse (`MentorPanel.tsx`):** `if (rulesCardDue(sim)) return null;` tidigt. Reglerna först, Åsa sedan.

**Bevis att ta:** `14-rules-then-asa.png` — dag 1, regelkort syns; Åsas bubbla är inte med. När spelaren stänger reglerna dyker Åsa upp (`14b-asa-after-rules.png`).

## §384B — progressionRules.ts (A1-regler)

A1: det som är låst är hemligt, men nästa steg syns. `progression()` ger en Phase (`beforeExam` / `foodtruck` / `vinbar+`) och vilka paneler som syns.

**Rättelse:** `day1Rules.ts` → `progressionRules.ts`. Ny tabell:

| Phase | showDayActions | showTeam | investmentPanel | scaleDownPanel | bankState |
|---|---|---|---|---|---|
| beforeExam | nej | nej | nej | hidden | needMedal / offerFoodtruck |
| foodtruck (dag 1) | ja | ja | ja | hidden | operational |
| foodtruck (dag 2+, utan minuskväll) | ja | ja | ja | disabled | operational |
| foodtruck (dag 2+, efter minuskväll) | ja | ja | ja | enabled | operational |
| vinbar+ | ja | ja | ja | — | operational |

TeamPanel och InvestmentPanel gömmer sig före provet. ScaleDownPanel var redan gömd via `scaleDownPanel: 'hidden'`.

**Enhetstester (`order384BProgressionRules.test.ts`, 6 st):** beforeExam (needMedal), foodtruck (operational + morgonval + lag), vinbar+ (allt öppet), dag 1 (Säg upp dold, Skala ner dold, rum max 3), dag 2 efter minuskväll (Skala ner valbar), utan verksamhet dag 3 (Skala ner dold, phase=beforeExam). Alla gröna.

**Bevis att ta:** `15-beforeExam.png` — en ny spelare som just registrerat sig; bara introt, Måltidens hus och kartan över vägen syns. Ingen Team-panel, ingen Investment-panel, ingen Skala-ner-panel, ingen DayActionBar-schedule.

## §384C — Kunskapsformerna per A6

Spelet möter spelaren med "Veta (episteme)", "Göra (techne)", "Bedöma (phronesis)" överallt — raketens stegnamn, Kunskapsgrundens forms-lista, intros houseIntro.forms, Kunskapsstegens axel-etikett.

Hela TRIAD-teorin (källor, dubbelgreppet, attribution, citat) står kvar i Kunskapsgrunden. En separat sida "Om spelets kunskapsgrund" med renodlat akademiskt djup är inte byggd ännu; den skjuts till en framtida order eftersom kortformen räcker för v1.

**Bevis att ta:** `16-kunskapsgrunden-a6.png` — Kunskapsgrunden öppen med "Veta (episteme)" / "Göra (techne)" / "Bedöma (phronesis)" som rubriker.

## §384F — Samtycket (struktur, inte text)

**Direktiv A7:** CODE får bygga strukturen men inte formulera texten; den ska tas fram av Örebro universitets dataskyddsombud/jurist och vid forskning prövas enligt etikprövningslagen.

**Rättelse (`NameEntryOverlay.tsx`, `nexusStrings.ts`):** `<p data-testid="register-research-draft">` ovanför researchBody visar "UTKAST – ej juridiskt granskad". Kommentar i strängtabellen pekar ut att texten ska granskas av Örebro universitet. Samtycket sparas lokalt; inget skickas någonstans.

**Bevis att ta:** `17-consent-draft.png` — registreringsrutan med UTKAST-markören synlig över forskningstexten.

---

## Vad som står kvar

1. **384A §2** — Foodtrucken ska synas på den plats spelaren valt (idag följer kameran inte dit). Kräver 3D-scen- och premise-arbete; separat ändring.
2. **384A §5** — Introtext vs menytext överlapp. Sannolikt redan löst av §7 openOnly (bara en panel åt gången); verifieras i skärmbildsfasen.
3. **384D** — Verksamhetens värde + målraden + bankens sälj-och-byt. Större ekonomirefaktor; väntar på kalibrering med 20 seeds och spelartyp-analys.
4. **384E** — Kvällens prov (en decisive moment per kväll ur situationbanken). Simlogik-arbete; separat.
5. **Headed-Chrome-skärmbilder** per delorder (listade ovan). Nästa steg innan merge till main.

## Vad som inte är gjort än

* Harnessens M1–M9 har inte körts efter 384C/384B (föreskrivs före 384D/E). 384B har enhetstester (11/11 gröna inklusive 380D-regressionen); 384C har order283 uppdaterad (8/8 gröna). Men M1–M9 inte körd — dyker upp i del 2 av rapporten.
* `ORDER_REGISTRY.md`-raden för 384 är inte skriven än; läggs i samma commit som skärmbilderna när delordrarna är bevisade.

## Commits på grenen (så här långt)

```
3582de43 fix: ORDER 384C — kunskapsformerna i spelets kortform per A6
ab835701 fix: ORDER 384A §10 — lyckohjulets fulltextlista + provets axeletiketter per A6
0de618f1 fix: ORDER 384A §7, §9, §11 — en panel i taget + Din väg i smal vy + Kunskapsgrundens länkar
6aad4454 fix: ORDER 384A §6, §9 — mindre Kunskapsstegen + rullande menyer + gömda paneler före provet
2c4d839b fix: ORDER 384A + 384F — post-provspel 2026-12-11
9ab04219 refactor: ORDER 384B — progressionRules ersätter day1Rules (Phase-tabell + A1-regler)
```
