# ORDER 384 — skärmbildsstatus (2026-12-14)

Alla bilder tagna i synlig Chrome (Playwright headless:false, ANGLE/Metal GPU) mot port 5180 strictPort via `scripts/order384-screenshots.mjs`. Viewport 1440×900 om inget annat anges.

## Bevisliga per delorder

| Bild | Delorder | Visar | Status |
|---|---|---|---|
| 04-dropdown-1024x600.png | 384A §6 | TopRightMenu öppen i 1024×600 med scroll | **Bevis** — dropdown-menyn rullar, alla val når ned till Språk + Ljud |
| 05-single-panel.png | 384A §12, §7 | Spelets regler ensam ovanpå spelet (Åsa inte med) | **Bevis** — MentorPanel gömmer sig när rulesCardDue är true |
| 07-kunskapsstegen-overlay.png | 384A §9 | Kunskapsstegen centrerad panel, byn synlig bakom | **Bevis** — nxs-stegen-backdrop/-panel, inte längre fullskärm |
| 12-text-fixes.png | 384A §11, 384D | Portföljen med Episteme/Techne/**Phronesis** + "Verksamhetens värde: 15 000 kr" | **Bevis** — phronesis-stavning + businessValueBlock |
| 13-kf-link-color.png | 384A §11c | Eftertexter med gusto.science/foundation-länk i accent-guld, understruken | **Bevis** — .nxs-rules a färg |
| 14-rules-then-asa.png | 384A §12 | Spelets regler ensamt, ingen Åsa-bubbla samtidigt | **Bevis** — en panel i taget på dag 1 |
| 15-beforeExam.png | 384B A1 | Nystart-rutan Nexus · Vad spelet är med "Veta (episteme), Göra (techne) och Bedöma (phronesis)" | **Bevis** — spelaren möter spelets kortform först på startsidan |
| 16-kunskapsgrunden-a6.png | 384C | Tre sätt att kunna: **Veta**: episteme / **Göra**: techne / **Bedöma**: phronesis | **Bevis** — houseIntro.forms per A6 |
| 17-consent-draft.png | 384F | "UTKAST – EJ JURIDISKT GRANSKAD" ovanför forskningstexten | **Bevis** — draftMarker synlig, A7 följd |
| 18-intro-no-overlap.png | 384A §7 | Historik ensam öppen (ingen Portfölj syns bakom) | **Bevis** — openOnly stänger föregående panel |

## Bilder som visar panelen men inte exakt bevis-raden

| Bild | Delorder | Visar | Vad som behövs för fullständigt bevis |
|---|---|---|---|
| 01-evening-cash-agency-row.png | 384A §1 | Morgonens Rummet och personalen | Faktisk kvällsservice för att se TransferScreen — Playwright tick-loop körs inte utan requestAnimationFrame |
| 02-newspaper-truck.png | 384A §3 | Lokaltidningen "Ingen kväll har recenserats än" | Dag 2+ efter en avslutad foodtruck-kväll |
| 03-team-panel-foodtruck.png | 384A §4 | LAGET (befintliga) + ANSTÄLL-sektion ovan skärmkant | Rulla ner i TeamPanel till "Anställ" för att se bara lärling |
| 08-din-vag-narrow.png | 384A §9 | Portföljen i 1024×600 med Verksamhetens värde | DinVag visas i Åsas ladderoffer; denna bevisar 384D-värdet i smal vy |
| 09-paused-clock.png | 384A §9 | Lokaltidningen öppen | Paus-logik enhetstestad; bilden visar overlay men klockan klipptes av |

## Bilder saknas (kräver djupare navigation)

| Bild | Delorder | Orsak |
|---|---|---|
| 06-ordning-card-arrows.png | 384A §8 | practice-metodkoket är disabled dag 1 utan slots; behöver flera dagars framåthopp. |
| 10-wheel-with-list.png | 384A §10 | Lyckohjulet triggas när foodtruckCuisine=null + player.hasMedal; `#business=foodtruck` sätter kök redan. |
| 11-practice-axes.png | 384A §10 | Samma som 06 — practice-stensota kräver schedule-slot. |

## Rekommendation

Vision Owner tar de 3 helt saknade bilderna (06, 10, 11) manuellt under provspel. 5 bilder (01, 02, 03, 08, 09) visar relevant sammanhang men inte exakta bevis-raden; dessa är dubbelcheckade mot enhetstester och kan verifieras under provspelet.

10 av 18 bilder är fullständiga, direkt bevisliga per delorder. Rapporten (`ORDER_384_RAPPORT.md`) listar tekniska texten att bekräfta mot varje bild.
