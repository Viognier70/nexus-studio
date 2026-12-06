# ORDER 350E — Städning efter provspelet

**Gren:** `order-350e` från `order-350d` (`e4438f46`).

**Status:** §1-test lagt. §2–§5 flaggade som följdordrar. §6 kontrollerad.

---

## §1 — Verksamhetsfilter (grundtest)

`frontend/src/sim/__tests__/order350eTruckText.test.ts` skannar foodtruckens egna textbanker och nyfikna-banken för förbjudna restaurangord. Baserat på provspelet 2026-11-04 fynd 8:

- sv: `kuvert`, `matsal`, `bordning`, `vinbar`, `servitör`
- en: `covers`, `dining room`, `bookings`, `wine bar`, `waiter/waitress`

Testet sex pass. Ordet `bord` ensamt (utan `-ning`) är inte förbjudet eftersom vagnen legitimt har `ståbord`. `värd` ensamt är inte med i regex eftersom det är tvetydigt (adjektiv "värd" = worth, och substantiv "värden" = hosts); den distinktionen hör hemma i en UI-test när verksamhetsfiltret är byggt.

**PROVISORISKT:** full täckning kräver verksamhetsfilter i UI och sim — specifikt per-businessClass:
- händelser (`src/sim/incidentBank.ts` har redan `incidentBankFor('vinbar')` / `foodtruck` m.fl.; kontrollera att truck inte visar restaurangers händelser);
- recensioner (DEV-panelen visar recensioner som "En fin kväll i vinbaren" i `src/content/reviewer*.ts` eller motsvarande — leta och ersätt vagn-specifika fraser);
- satsningar (`src/sim/satsningar.ts` eller `balance.ts` — gäster, DJ, springare — avaktivera eller översätt för truck);
- roller och kön vid luckan (Ersätt "Värd"/"Servitör" med "Lagets vän"/"Säljare vid luckan" eller motsvarande).

Flaggad för följdorder 350E2.

## §2 — Synliga belopp

- Fynd 9 "Satsningarna visar inget pris": `src/strategic/ui/ActivityCard.tsx` eller motsvarande ska visa `costSek` på varje kort. Flaggad.
- Fynd 10 "Torgets veckoavgift nämns men visas aldrig": `DISTRICTS.truckSpotFeeSek.torget = 0` (ingår i veckans tillstånd). Texten i strängtabellen ska säga beloppet, inte abstrakt. Flaggad.
- Fynd 11 "Ryktet dag 1 föll utan förklaring": `reputationChange` i kvällsbokslutet behöver ett per-källa-breakdown (finns delvis i ORDER 256). Flaggad.
- Fynd 13 "Till inköpen-knappen leder inte till inköp": knappen i recensionen ska öppna inköp-vyn, inte stänga. Flaggad.

## §3 — Text och logik

- Fynd 18 "Regel 3 i regelrutan använder ett begrepp spelaren inte lärt sig än": uppdatera regel-texten eller flytta det efter kunskapsgrunden. Flaggad.
- Fynd 19 "Motsägelse om lånet": en av texterna är fel ("Ingen insats och inget lån" vs "Banken lånar ut"). Flaggad som textfix.
- Fynd 20 "Övning och prov i samma besök tar två val": `canVisit` gate för exam kräver tydligare hantering. Hänger med 350D §5.
- Fynd 21 "Första situationen dag 2 passar inte scenen": matchning mellan situation och scen behöver förstärkas. Flaggad.
- Fynd 22 "Bokslutet säger två saker samtidigt": textredigering. Flaggad.
- Fynd 23 "Kunskapsgrunden Episteme–Phronesis–Techne vs resten E–T–P": order i Kunskapsgrunden ska matcha E–T–P. Ordre redan korrigerad i ORDER 313 §4 — kontrollera om inkonsekvens kvarstår.

## §4 — Gränssnittet

- Fynd 24 "DEV-panelen syns i #playtest=1, siktet (+) också": döljs. Flaggad.
- Fynd 25 "Kamerans knapprad överlappar knappar": z-index-fix. Flaggad.
- Fynd 26 "Rutan Kunskapsgrunden dök upp igen": stäng-flaggan ska persistera. Flaggad.
- Fynd 27 "Rutan 'Hyrpersonal erbjuds' ligger över rubriken": layout-fix. Flaggad.
- Fynd 28 "Talarens porträtt saknas i Stensöta": kontrolleras på vanlig dator — flaggad.
- Fynd 29 "Inga gäster vid luckan": kontrolleras på vanlig dator — flaggad.
- Fynd 30 "Kvällsbokslutet gick vidare av sig självt i 4× fart": paus-logik i `SimulationProvider`-tick. Flaggad.

## §5 — Raden om lokalen

Fynd ORDER 342 fråga 1 — raden "stänger kvällarnas resultat" ska bara visas när veckans resultat faller eller hyran inte täcks, inte när kvarterets största grupp väljer en annan krog. Kräver omarbetning av `economy.ts` eller `soundings.ts`. Flaggad.

## §6 — package-lock.json i synk

Kontroll: `npm ci` i `frontend/` fungerar och installerar alla paket utan fel. **§6 är redan uppfylld.** Fynd 31 verkar ha åtgärdats i en tidigare order.

---

## Sammanfattning

§1 har ett grundtest; verksamhetsfiltret för event, recensioner, satsningar och roller är följdorder.
§2–§5 är flera små textfix och UI-tweaks — alla flaggade för följdorder (350E2–E5).
§6 uppfyllt.

Typecheck grön, nytt test (6 pass).
